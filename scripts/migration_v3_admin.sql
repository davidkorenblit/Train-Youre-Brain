-- ============================================================================
-- CodeReview Arena v3.0 - Admin Credentials & Analytics Schema
-- Idempotent migration with Row Level Security (RLS) blocking direct anon access
-- ============================================================================

-- 1. Single-row Admin Credentials (PBKDF2-HMAC-SHA256 hashed password + GitHub allowlist)
CREATE TABLE IF NOT EXISTS public.admin_credentials (
    id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    github_username VARCHAR(100) NOT NULL DEFAULT 'davidkorenblit',
    admin_username VARCHAR(100) NOT NULL,
    password_hash VARCHAR(128) NOT NULL,
    salt VARCHAR(64) NOT NULL,
    iterations INT NOT NULL DEFAULT 100000,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Lightweight First-Party Analytics Events (Traffic, Challenge opens, API errors)
CREATE TABLE IF NOT EXISTS public.analytics_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type VARCHAR(40) NOT NULL,
    session_id VARCHAR(80),
    user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    path VARCHAR(255),
    challenge_slug VARCHAR(150),
    referrer VARCHAR(500),
    meta JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_analytics_events_created_at ON public.analytics_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_events_type ON public.analytics_events(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_events_session ON public.analytics_events(session_id);

-- 3. Lock down both tables with RLS (no anon policies -> only Worker service_role can access)
ALTER TABLE public.admin_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
