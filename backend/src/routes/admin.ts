// ============================================================================
// CodeReview Arena - Admin Analytics & Two-Layer Auth Routes
// Layer 1: Supabase GitHub OAuth JWT matching ADMIN_GITHUB_USERNAME
// Layer 2: PBKDF2-SHA256 password in admin_credentials -> HMAC Session Token
// ============================================================================

import { Hono } from "hono";
import { Bindings } from "../types";
import { getSupabase } from "../db/client";
import { getAuthenticatedUser } from "../middleware/auth";
import {
  isAllowedAdminGithub,
  verifyPbkdf2Password,
  signAdminSessionToken,
  verifyAdminSessionToken,
} from "../services/admin_auth";

const adminRouter = new Hono<{ Bindings: Bindings }>();
const analyticsRouter = new Hono<{ Bindings: Bindings }>();

const ALLOWED_EVENTS = new Set([
  "page_view",
  "challenge_open",
  "review_submit",
  "followup_submit",
  "api_error",
]);

/**
 * POST /api/analytics/event
 * Lightweight, privacy-friendly first-party event collector.
 */
analyticsRouter.post("/event", async (c) => {
  try {
    const body = await c.req.json().catch(() => ({}));
    const eventType = typeof body.event_type === "string" ? body.event_type.trim() : "";
    if (!ALLOWED_EVENTS.has(eventType)) {
      return c.json({ error: "Invalid event_type" }, 400);
    }

    const supabase = getSupabase(c.env);
    const authUser = await getAuthenticatedUser(c, supabase);

    const { error } = await supabase.from("analytics_events").insert({
      event_type: eventType,
      session_id: typeof body.session_id === "string" ? body.session_id.slice(0, 80) : null,
      user_id: authUser?.id || null,
      path: typeof body.path === "string" ? body.path.slice(0, 255) : null,
      challenge_slug: typeof body.challenge_slug === "string" ? body.challenge_slug.slice(0, 150) : null,
      referrer: typeof body.referrer === "string" ? body.referrer.slice(0, 500) : null,
      meta: typeof body.meta === "object" && body.meta !== null ? body.meta : {},
    });

    if (error) {
      return c.json({ success: false }, 202);
    }
    return c.json({ success: true });
  } catch {
    return c.json({ success: false }, 202);
  }
});

/**
 * GET /api/admin/me
 * Checks Layer 1 eligibility (is current GitHub OAuth user the configured admin?).
 */
adminRouter.get("/me", async (c) => {
  try {
    const supabase = getSupabase(c.env);
    const authUser = await getAuthenticatedUser(c, supabase);
    const eligible = isAllowedAdminGithub(authUser?.username, c.env.ADMIN_GITHUB_USERNAME);
    return c.json({
      is_admin_eligible: eligible,
      username: authUser?.username || null,
    });
  } catch {
    return c.json({ is_admin_eligible: false, username: null });
  }
});

/**
 * POST /api/admin/login
 * Layer 1 (GitHub OAuth JWT) + Layer 2 (PBKDF2 password check against DB) -> HMAC session token.
 */
adminRouter.post("/login", async (c) => {
  if (!c.env.ADMIN_SESSION_SECRET || !c.env.ADMIN_GITHUB_USERNAME) {
    return c.json({ error: "Admin secrets are not configured on Cloudflare Worker" }, 503);
  }

  try {
    const supabase = getSupabase(c.env);
    const authUser = await getAuthenticatedUser(c, supabase);

    if (!authUser || !isAllowedAdminGithub(authUser.username, c.env.ADMIN_GITHUB_USERNAME)) {
      return c.json({ error: "Forbidden: GitHub account is not authorized as admin" }, 403);
    }

    const body = await c.req.json().catch(() => ({}));
    const username = typeof body.username === "string" ? body.username.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!username || !password) {
      return c.json({ error: "Username and password are required" }, 400);
    }

    const { data: cred, error: credErr } = await supabase
      .from("admin_credentials")
      .select("github_username, admin_username, password_hash, salt, iterations")
      .eq("id", 1)
      .single();

    if (credErr || !cred) {
      return c.json({ error: "Admin credentials not initialized in database" }, 503);
    }

    const usernameMatch = username === cred.admin_username;
    const passwordOk = await verifyPbkdf2Password(
      password,
      cred.password_hash,
      cred.salt,
      cred.iterations || 100000
    );

    if (!usernameMatch || !passwordOk) {
      return c.json({ error: "Invalid admin credentials" }, 401);
    }

    const adminToken = await signAdminSessionToken(
      cred.admin_username,
      authUser.username || c.env.ADMIN_GITHUB_USERNAME,
      c.env.ADMIN_SESSION_SECRET,
      7200
    );

    return c.json({
      success: true,
      admin_token: adminToken,
      expires_in: 7200,
    });
  } catch (err: any) {
    return c.json({ error: `Admin login failed: ${err.message}` }, 500);
  }
});

/**
 * GET /api/admin/analytics
 * Protected by BOTH GitHub OAuth JWT AND valid HMAC X-Admin-Session token.
 */
adminRouter.get("/analytics", async (c) => {
  if (!c.env.ADMIN_SESSION_SECRET || !c.env.ADMIN_GITHUB_USERNAME) {
    return c.json({ error: "Admin secrets are not configured" }, 503);
  }

  try {
    const supabase = getSupabase(c.env);
    const authUser = await getAuthenticatedUser(c, supabase);
    if (!authUser || !isAllowedAdminGithub(authUser.username, c.env.ADMIN_GITHUB_USERNAME)) {
      return c.json({ error: "Forbidden" }, 403);
    }

    const sessionToken = c.req.header("X-Admin-Session");
    const verifiedSession = await verifyAdminSessionToken(sessionToken, c.env.ADMIN_SESSION_SECRET);
    if (!verifiedSession || !isAllowedAdminGithub(verifiedSession.github, c.env.ADMIN_GITHUB_USERNAME)) {
      return c.json({ error: "Admin session expired or invalid" }, 401);
    }

    const since30d = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const since7dMs = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const since24hMs = Date.now() - 24 * 60 * 60 * 1000;

    const [eventsRes, submissionsRes, usersRes, challengesRes, tracksRes] = await Promise.all([
      supabase
        .from("analytics_events")
        .select("id, event_type, session_id, user_id, path, challenge_slug, referrer, created_at")
        .gte("created_at", since30d)
        .order("created_at", { ascending: false })
        .limit(1000),
      supabase
        .from("submissions")
        .select("id, challenge_id, user_id, total_score, mode, report_language, followup_qa, created_at, challenges(title, slug, level)")
        .order("created_at", { ascending: false })
        .limit(200),
      supabase.from("users").select("id, username, created_at").order("created_at", { ascending: false }).limit(100),
      supabase.from("challenges").select("id, level, is_active, visibility"),
      supabase.from("tracks").select("id, slug, is_active"),
    ]);

    const events = eventsRes.data || [];
    const submissions = submissionsRes.data || [];
    const users = usersRes.data || [];
    const challenges = challengesRes.data || [];
    const tracks = tracksRes.data || [];

    // Traffic metrics
    const sessions24h = new Set<string>();
    const sessions7d = new Set<string>();
    const sessions30d = new Set<string>();
    const challengeViews: Record<string, number> = {};
    const referrers: Record<string, number> = {};
    let pageViews = 0;
    let apiErrors = 0;

    for (const ev of events) {
      const ts = new Date(ev.created_at).getTime();
      if (ev.session_id) {
        sessions30d.add(ev.session_id);
        if (ts >= since7dMs) sessions7d.add(ev.session_id);
        if (ts >= since24hMs) sessions24h.add(ev.session_id);
      }
      if (ev.event_type === "page_view") pageViews++;
      if (ev.event_type === "api_error") apiErrors++;
      if (ev.event_type === "challenge_open" && ev.challenge_slug) {
        challengeViews[ev.challenge_slug] = (challengeViews[ev.challenge_slug] || 0) + 1;
      }
      if (ev.referrer) {
        referrers[ev.referrer] = (referrers[ev.referrer] || 0) + 1;
      }
    }

    // Submission & Rubric metrics
    const totalSubmissions = submissions.length;
    const avgScore =
      totalSubmissions > 0
        ? Math.round(submissions.reduce((s, r: any) => s + (r.total_score || 0), 0) / totalSubmissions)
        : 0;
    const interviewModeCount = submissions.filter((s: any) => s.mode === "interview").length;
    const followupCompletedCount = submissions.filter(
      (s: any) => Array.isArray(s.followup_qa) && s.followup_qa.length > 0
    ).length;

    const byLevel: Record<number, { count: number; totalScore: number }> = {
      1: { count: 0, totalScore: 0 },
      2: { count: 0, totalScore: 0 },
      3: { count: 0, totalScore: 0 },
      4: { count: 0, totalScore: 0 },
    };
    for (const sub of submissions as any[]) {
      const lvl = sub.challenges?.level;
      if (lvl && byLevel[lvl]) {
        byLevel[lvl].count++;
        byLevel[lvl].totalScore += sub.total_score || 0;
      }
    }

    const topChallenges = Object.entries(challengeViews)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([slug, views]) => ({ slug, views }));

    const topReferrers = Object.entries(referrers)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([referrer, count]) => ({ referrer, count }));

    return c.json({
      success: true,
      generated_at: new Date().toISOString(),
      traffic: {
        page_views_30d: pageViews,
        unique_sessions_24h: sessions24h.size,
        unique_sessions_7d: sessions7d.size,
        unique_sessions_30d: sessions30d.size,
        api_errors_30d: apiErrors,
        top_challenges: topChallenges,
        top_referrers: topReferrers,
        recent_events: events.slice(0, 25),
      },
      database: {
        total_users: users.length,
        active_challenges: challenges.filter((ch: any) => ch.is_active).length,
        active_tracks: tracks.filter((t: any) => t.is_active).length,
        total_submissions: totalSubmissions,
        avg_score: avgScore,
        interview_mode_submissions: interviewModeCount,
        followup_completed: followupCompletedCount,
        level_breakdown: [1, 2, 3, 4].map((lvl) => ({
          level: lvl,
          submissions: byLevel[lvl].count,
          avg_score: byLevel[lvl].count > 0 ? Math.round(byLevel[lvl].totalScore / byLevel[lvl].count) : 0,
        })),
        recent_submissions: submissions.slice(0, 15).map((s: any) => ({
          id: s.id,
          challenge_title: s.challenges?.title || s.challenge_id,
          challenge_slug: s.challenges?.slug || "",
          level: s.challenges?.level || 1,
          score: s.total_score,
          mode: s.mode || "practice",
          created_at: s.created_at,
        })),
      },
    });
  } catch (err: any) {
    return c.json({ error: `Failed to load analytics: ${err.message}` }, 500);
  }
});

export { adminRouter, analyticsRouter };
