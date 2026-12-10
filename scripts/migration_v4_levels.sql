-- ============================================================================
-- CodeReview Arena v4.0 - Expand challenges.level to support 4 Levels (1..4)
-- Level 1: Fundamentals (QuixBugs) | Level 2: Real-World Logic
-- Level 3: Software Engineering    | Level 4: Production Security CVEs
-- ============================================================================

DO $$
DECLARE
    constraint_name text;
BEGIN
    SELECT con.conname INTO constraint_name
    FROM pg_constraint con
    JOIN pg_class rel ON rel.oid = con.conrelid
    JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
    WHERE nsp.nspname = 'public'
      AND rel.relname = 'challenges'
      AND con.contype = 'c'
      AND pg_get_constraintdef(con.oid) LIKE '%level%';

    IF constraint_name IS NOT NULL THEN
        EXECUTE format('ALTER TABLE public.challenges DROP CONSTRAINT %I', constraint_name);
    END IF;
END $$;

ALTER TABLE public.challenges
    ADD CONSTRAINT challenges_level_check CHECK (level IN (1, 2, 3, 4));
