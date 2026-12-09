-- ============================================================================
-- CodeReview Arena v2.0 - Database Migration (Sprint 1 & Sprint 2)
-- Fully idempotent & backward-compatible with existing schema.sql
-- ============================================================================

-- 1. Extend challenges table for PR Diff, Multi-file PRs, Tags & Visibility
ALTER TABLE public.challenges
    ADD COLUMN IF NOT EXISTS base_code TEXT,
    ADD COLUMN IF NOT EXISTS pr_files JSONB DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}',
    ADD COLUMN IF NOT EXISTS visibility VARCHAR(25) NOT NULL DEFAULT 'public',
    ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES public.users(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_challenges_visibility ON public.challenges(visibility);

-- 2. Extend submissions table for 4-Metric Rubric, AI Follow-up, Lockdown Telemetry & Reports
ALTER TABLE public.submissions
    ADD COLUMN IF NOT EXISTS mode VARCHAR(20) NOT NULL DEFAULT 'practice',
    ADD COLUMN IF NOT EXISTS report_language VARCHAR(5) NOT NULL DEFAULT 'he',
    ADD COLUMN IF NOT EXISTS rubric_scores JSONB DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS followup_qa JSONB NOT NULL DEFAULT '[]'::jsonb,
    ADD COLUMN IF NOT EXISTS integrity_telemetry JSONB NOT NULL DEFAULT '{}'::jsonb,
    ADD COLUMN IF NOT EXISTS is_public_report BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_submissions_mode ON public.submissions(mode);
CREATE INDEX IF NOT EXISTS idx_submissions_public_report ON public.submissions(is_public_report);

-- 3. Structured Interview Tracks (B2C LeetCode 2.0)
CREATE TABLE IF NOT EXISTS public.tracks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(100) UNIQUE NOT NULL,
    title_he VARCHAR(150) NOT NULL,
    title_en VARCHAR(150) NOT NULL,
    description_he TEXT NOT NULL,
    category VARCHAR(40) NOT NULL DEFAULT 'backend',
    difficulty VARCHAR(30) NOT NULL DEFAULT 'Intermediate',
    estimated_minutes INT NOT NULL DEFAULT 45,
    order_index INT NOT NULL DEFAULT 1,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.track_challenges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    track_id UUID NOT NULL REFERENCES public.tracks(id) ON DELETE CASCADE,
    challenge_id UUID NOT NULL REFERENCES public.challenges(id) ON DELETE CASCADE,
    step_order INT NOT NULL DEFAULT 1,
    UNIQUE (track_id, challenge_id)
);

CREATE INDEX IF NOT EXISTS idx_track_challenges_track_id ON public.track_challenges(track_id);
