// ============================================================================
// CodeReview Arena - Interview Tracks Routes (v2.0 - Sprint 2)
// Serves structured B2C Interview Prep Tracks with ordered challenges
// ============================================================================

import { Hono } from "hono";
import { Bindings } from "../types";
import { getSupabase } from "../db/client";

const tracksRouter = new Hono<{ Bindings: Bindings }>();

export interface RawTrackChallenge {
  step_order: number;
  challenges: any;
}

/**
 * Pure helper: sorts track_challenges by step_order and filters out missing/private challenges.
 */
export function normalizeTrackChallenges(rows: RawTrackChallenge[] = []) {
  return rows
    .filter((r) => r && r.challenges && r.challenges.is_active !== false)
    .sort((a, b) => (a.step_order || 0) - (b.step_order || 0))
    .map((r) => ({
      step_order: r.step_order,
      challenge: r.challenges,
    }));
}

/**
 * GET /api/tracks
 * Lists all active structured interview tracks with their ordered challenges.
 */
tracksRouter.get("/", async (c) => {
  try {
    const supabase = getSupabase(c.env);
    const { data, error } = await supabase
      .from("tracks")
      .select(`
        id,
        slug,
        title_he,
        title_en,
        description_he,
        category,
        difficulty,
        estimated_minutes,
        order_index,
        track_challenges (
          step_order,
          challenges (
            id,
            title,
            slug,
            level,
            language,
            context_prompt,
            tags,
            is_active,
            created_at
          )
        )
      `)
      .eq("is_active", true)
      .order("order_index", { ascending: true });

    if (error) {
      return c.json({ error: `Failed to fetch tracks: ${error.message}` }, 500);
    }

    const tracks = (data || []).map((t: any) => ({
      id: t.id,
      slug: t.slug,
      title_he: t.title_he,
      title_en: t.title_en,
      description_he: t.description_he,
      category: t.category,
      difficulty: t.difficulty,
      estimated_minutes: t.estimated_minutes,
      order_index: t.order_index,
      challenges: normalizeTrackChallenges(t.track_challenges),
    }));

    return c.json({ success: true, total: tracks.length, tracks });
  } catch (err: any) {
    return c.json({ error: `Internal server error: ${err.message}` }, 500);
  }
});

/**
 * GET /api/tracks/:slug
 * Retrieves a single interview track by slug.
 */
tracksRouter.get("/:slug", async (c) => {
  const slug = c.req.param("slug");
  try {
    const supabase = getSupabase(c.env);
    const { data, error } = await supabase
      .from("tracks")
      .select(`
        id, slug, title_he, title_en, description_he, category, difficulty, estimated_minutes, order_index,
        track_challenges (
          step_order,
          challenges ( id, title, slug, level, language, context_prompt, tags, is_active, created_at )
        )
      `)
      .eq("slug", slug)
      .eq("is_active", true)
      .single();

    if (error || !data) {
      return c.json({ error: `Track "${slug}" not found` }, 404);
    }

    return c.json({
      success: true,
      track: {
        ...data,
        challenges: normalizeTrackChallenges((data as any).track_challenges),
      },
    });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

export default tracksRouter;
