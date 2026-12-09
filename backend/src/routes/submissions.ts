// ============================================================================
// CodeReview Arena - Submissions & Follow-up Routes (v2.0)
// Handles submission history, AI follow-up Q&A evaluation, and report sharing
// ============================================================================

import { Hono } from "hono";
import { Bindings, SubmitFollowUpPayload } from "../types";
import { getSupabase, isValidUuid } from "../db/client";
import { getAuthenticatedUser } from "../middleware/auth";
import { EvaluationValidationError } from "../services/ai_judge";
import { evaluateFollowUpAnswers } from "../services/ai_followup";

const submissionsRouter = new Hono<{ Bindings: Bindings }>();

/**
 * GET /api/submissions/user/me
 * Retrieves user profile & history for the currently authenticated developer.
 */
submissionsRouter.get("/user/me", async (c) => {
  try {
    const supabase = getSupabase(c.env);
    const authUser = await getAuthenticatedUser(c, supabase);

    if (!authUser) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const { data: history, error } = await supabase
      .from("submissions")
      .select("id, challenge_id, total_score, mode, rubric_scores, created_at, challenges(title, slug, level)")
      .eq("user_id", authUser.id)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      return c.json({ error: error.message }, 500);
    }

    return c.json({
      success: true,
      user: authUser,
      submissions: history || [],
    });
  } catch (err: any) {
    return c.json({ error: `Failed to fetch user history: ${err.message}` }, 500);
  }
});

/**
 * POST /api/submissions/:id/followup
 * Evaluates candidate's answers to AI interview follow-up questions and updates Scorecard.
 */
submissionsRouter.post("/:id/followup", async (c) => {
  const submissionId = c.req.param("id");
  const geminiKey = c.env.GEMINI_API_KEY;

  if (!isValidUuid(submissionId)) {
    return c.json({ error: "A valid submission UUID must be provided" }, 400);
  }
  if (!geminiKey) {
    return c.json({ error: "GEMINI_API_KEY is not configured" }, 500);
  }

  let payload: SubmitFollowUpPayload;
  try {
    payload = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON request body" }, 400);
  }

  try {
    const supabase = getSupabase(c.env);
    const { data: sub, error } = await supabase
      .from("submissions")
      .select("id, ai_evaluation, report_language, challenges(title)")
      .eq("id", submissionId)
      .single();

    if (error || !sub || !sub.ai_evaluation) {
      return c.json({ error: `Submission "${submissionId}" was not found` }, 404);
    }

    const challengeTitle = (sub as any).challenges?.title || "Code Review Challenge";
    const lang = payload.report_language === "en" || sub.report_language === "en" ? "en" : "he";

    const { followup_qa, updatedEvaluation, fallbackUsed } = await evaluateFollowUpAnswers({
      apiKey: geminiKey,
      model: c.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
      challengeTitle,
      initialEvaluation: sub.ai_evaluation,
      answers: payload.answers || [],
      reportLanguage: lang,
    });

    const { error: updateErr } = await supabase
      .from("submissions")
      .update({
        followup_qa,
        ai_evaluation: updatedEvaluation,
        rubric_scores: updatedEvaluation.rubric,
        total_score: updatedEvaluation.score,
      })
      .eq("id", submissionId);

    if (updateErr) {
      console.warn("Warning: Failed to update submission with follow-up:", updateErr.message);
    }

    return c.json({
      success: true,
      submission_id: submissionId,
      followup_qa,
      evaluation: updatedEvaluation,
      fallback_used: fallbackUsed,
    });
  } catch (err: any) {
    if (err instanceof EvaluationValidationError) {
      return c.json({ error: err.message }, 400);
    }
    return c.json({ error: `Failed to evaluate follow-up answers: ${err.message}` }, 500);
  }
});

/**
 * PATCH /api/submissions/:id/visibility
 * Toggles public shareability of a Candidate Scorecard (#/report/:id).
 */
submissionsRouter.patch("/:id/visibility", async (c) => {
  const submissionId = c.req.param("id");
  if (!isValidUuid(submissionId)) {
    return c.json({ error: "A valid submission UUID must be provided" }, 400);
  }

  try {
    const body = await c.req.json().catch(() => ({}));
    const isPublic = Boolean(body.is_public_report);
    const supabase = getSupabase(c.env);

    const { data, error } = await supabase
      .from("submissions")
      .update({ is_public_report: isPublic })
      .eq("id", submissionId)
      .select("id, is_public_report")
      .single();

    if (error || !data) {
      return c.json({ error: "Submission not found or update failed" }, 404);
    }

    return c.json({ success: true, ...data });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

/**
 * GET /api/submissions/:id
 * Retrieves a past submission by its UUID for Scorecard display (#/report/:id).
 */
submissionsRouter.get("/:id", async (c) => {
  const submissionId = c.req.param("id");

  if (!isValidUuid(submissionId)) {
    return c.json({ error: "A valid submission UUID must be provided" }, 400);
  }

  try {
    const supabase = getSupabase(c.env);

    const { data: submission, error } = await supabase
      .from("submissions")
      .select(`
        id,
        user_id,
        challenge_id,
        user_claims,
        ai_evaluation,
        rubric_scores,
        followup_qa,
        integrity_telemetry,
        mode,
        report_language,
        is_public_report,
        total_score,
        tokens_used,
        created_at,
        challenges (
          id,
          title,
          slug,
          level,
          language,
          buggy_code,
          fixed_code
        )
      `)
      .eq("id", submissionId)
      .single();

    if (error || !submission) {
      return c.json({ error: `Submission "${submissionId}" was not found` }, 404);
    }

    return c.json({
      success: true,
      submission,
    });
  } catch (err: any) {
    return c.json({ error: `Failed to retrieve submission: ${err.message}` }, 500);
  }
});

export default submissionsRouter;
