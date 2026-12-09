// ============================================================================
// CodeReview Arena - Challenges Routes (v2.0)
// Handles listing exercises, loading challenge details, and evaluating reviews
// ============================================================================

import { Hono } from "hono";
import { Bindings, PRFile, SubmitReviewPayload } from "../types";
import { getSupabase, findChallengeByIdOrSlug, isValidUuid } from "../db/client";
import { getAuthenticatedUser } from "../middleware/auth";
import {
  evaluateCodeReview,
  EvaluationValidationError,
} from "../services/ai_judge";

const challengesRouter = new Hono<{ Bindings: Bindings }>();

/**
 * 1. GET /api/challenges
 * Retrieves all active PUBLIC exercises (no solution leakage, no private company PRs).
 */
challengesRouter.get("/", async (c) => {
  try {
    const supabase = getSupabase(c.env);

    const { data, error } = await supabase
      .from("challenges")
      .select("id, title, slug, level, language, context_prompt, tags, is_active, created_at")
      .eq("is_active", true)
      .eq("visibility", "public")
      .order("level", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) {
      return c.json({ error: `Failed to fetch challenges from database: ${error.message}` }, 500);
    }

    return c.json({
      success: true,
      total: data ? data.length : 0,
      challenges: data || [],
    });
  } catch (err: any) {
    return c.json({ error: `Internal server error: ${err.message}` }, 500);
  }
});

/**
 * 2. GET /api/challenges/:id
 * Retrieves a single public exercise by UUID or slug (supports PR Diff & multi-file pr_files).
 */
challengesRouter.get("/:id", async (c) => {
  const identifier = c.req.param("id");

  if (!identifier) {
    return c.json({ error: "Challenge identifier is required" }, 400);
  }

  try {
    const supabase = getSupabase(c.env);
    const { challenge, error } = await findChallengeByIdOrSlug(
      supabase,
      identifier,
      "id, title, slug, level, language, context_prompt, base_code, buggy_code, pr_files, tags, visibility, is_active, created_at"
    );

    if (error || !challenge || challenge.visibility !== "public") {
      return c.json({ error: `Challenge "${identifier}" not found` }, 404);
    }

    // Never leak fixed_code inside pr_files before submission
    const safePrFiles = Array.isArray(challenge.pr_files)
      ? challenge.pr_files.map((f: PRFile) => ({
          path: f.path,
          language: f.language,
          base_code: f.base_code,
          buggy_code: f.buggy_code,
        }))
      : null;

    return c.json({
      success: true,
      challenge: {
        ...challenge,
        pr_files: safePrFiles,
      },
    });
  } catch (err: any) {
    return c.json({ error: `Failed to fetch challenge: ${err.message}` }, 500);
  }
});

/**
 * 3. POST /api/challenges/:id/submit
 * Receives code review comments, evaluates with 4-metric Rubric + follow-up questions,
 * persists submission BEFORE follow-up, and returns evaluation + solution diff.
 */
challengesRouter.post("/:id/submit", async (c) => {
  const identifier = c.req.param("id");
  const geminiKey = c.env.GEMINI_API_KEY;

  if (!geminiKey) {
    return c.json({ error: "GEMINI_API_KEY is not configured in Cloudflare environment" }, 500);
  }

  let payload: SubmitReviewPayload;
  try {
    payload = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON request body" }, 400);
  }

  try {
    const supabase = getSupabase(c.env);

    const { challenge, error: challengeError } = await findChallengeByIdOrSlug(
      supabase,
      identifier,
      "id, title, slug, context_prompt, buggy_code, fixed_code, pr_files, golden_bugs"
    );

    if (challengeError || !challenge) {
      return c.json({ error: `Challenge "${identifier}" not found` }, 404);
    }

    // Build file line counts map for multi-file PRs
    let fileLineCounts: Record<string, number> | undefined;
    let combinedBuggyCode = challenge.buggy_code || "";
    if (Array.isArray(challenge.pr_files) && challenge.pr_files.length > 0) {
      fileLineCounts = {};
      combinedBuggyCode = challenge.pr_files
        .map((f: PRFile) => {
          fileLineCounts![f.path] = (f.buggy_code || "").split("\n").length;
          return `// FILE: ${f.path}\n${f.buggy_code}`;
        })
        .join("\n\n");
    }

    const reportLanguage = payload?.report_language === "en" ? "en" : "he";
    const mode =
      payload?.mode === "interview" || payload?.mode === "assessment"
        ? payload.mode
        : "practice";

    const { evaluation, sanitizedComments } = await evaluateCodeReview({
      apiKey: geminiKey,
      model: c.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
      challengeTitle: challenge.title,
      contextPrompt: challenge.context_prompt,
      buggyCode: combinedBuggyCode,
      rawGoldenBugs: challenge.golden_bugs,
      userComments: payload?.comments || [],
      reportLanguage,
      fileLineCounts,
    });

    const authUser = await getAuthenticatedUser(c, supabase);
    const resolvedUserId = authUser?.id || (isValidUuid(payload?.user_id) ? payload.user_id : null);

    // Persist submission immediately so initial evaluation is never lost if follow-up fails
    const { data: submissionRow, error: insertError } = await supabase
      .from("submissions")
      .insert({
        challenge_id: challenge.id,
        user_id: resolvedUserId,
        user_claims: sanitizedComments,
        ai_evaluation: evaluation,
        rubric_scores: evaluation.rubric,
        total_score: evaluation.score,
        mode,
        report_language: reportLanguage,
        integrity_telemetry: payload?.integrity_telemetry || {},
      })
      .select("id, created_at")
      .single();

    if (insertError) {
      console.warn("Warning: Failed to persist submission to database:", insertError.message);
    }

    return c.json({
      success: true,
      submission_id: submissionRow?.id || null,
      challenge_id: challenge.id,
      evaluation,
      solution_code: challenge.fixed_code,
      created_at: submissionRow?.created_at || new Date().toISOString(),
    });
  } catch (err: any) {
    if (err instanceof EvaluationValidationError) {
      return c.json({ error: err.message }, 400);
    }
    return c.json({ error: `Failed to evaluate review: ${err.message}` }, 500);
  }
});

export default challengesRouter;
