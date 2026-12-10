#!/usr/bin/env python3
"""Unit tests for Admin PBKDF2 hashing and migration_v3_admin.sql safety."""

import sys
import unittest
from pathlib import Path

SCRIPTS_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(SCRIPTS_DIR))

import seed_admin


class TestAdminScripts(unittest.TestCase):
    def test_pbkdf2_hash_and_verify(self):
        h1, s1 = seed_admin.hash_password("SuperSecret#2026")
        h2, s2 = seed_admin.hash_password("SuperSecret#2026")
        self.assertEqual(len(h1), 64)
        self.assertEqual(len(s1), 32)
        self.assertNotEqual(s1, s2, "Each hash call must use a fresh random salt")
        self.assertNotEqual(h1, h2)
        self.assertTrue(seed_admin.verify_password("SuperSecret#2026", h1, s1))
        self.assertFalse(seed_admin.verify_password("WrongPassword", h1, s1))

    def test_iterations_compatible_with_cloudflare_workers(self):
        self.assertLessEqual(seed_admin.PBKDF2_ITERATIONS, 100_000)

    def test_migration_sql_is_idempotent_and_enables_rls(self):
        sql = (SCRIPTS_DIR / "migration_v3_admin.sql").read_text(encoding="utf-8")
        self.assertIn("CREATE TABLE IF NOT EXISTS public.admin_credentials", sql)
        self.assertIn("CREATE TABLE IF NOT EXISTS public.analytics_events", sql)
        self.assertIn("CHECK (id = 1)", sql)
        self.assertIn("ALTER TABLE public.admin_credentials ENABLE ROW LEVEL SECURITY", sql)
        self.assertIn("ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY", sql)


if __name__ == "__main__":
    unittest.main(verbosity=2)
