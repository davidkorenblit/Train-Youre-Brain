#!/usr/bin/env python3
"""
Sprint 0 Unit Tests: Validates dataset_v2 integrity, 20/20/10 split,
line-number bounds, real non-empty diffs, and zero spoilers in L3 prompts.
"""

import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATASET_V2 = ROOT / "dataset_v2"

EXPECTED_LEVELS = {
    "Level_1_Real_Logic": (1, 20),
    "Level_2_Engineering": (2, 20),
    "Level_3_Security_CVEs": (3, 10),
}

SPOILER_PATTERNS = [
    "cwe-",
    "sql injection",
    "path traversal",
    "cross-site scripting",
    "redos",
    "GHSA-",
    "CVE-",
]


class TestDatasetV2(unittest.TestCase):
    def test_manifest_exists_and_has_50_items(self):
        manifest_path = DATASET_V2 / "manifest.json"
        self.assertTrue(manifest_path.exists(), "dataset_v2/manifest.json must exist")
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        self.assertEqual(len(manifest), 50, "Must have exactly 50 challenges")
        slugs = [m["slug"] for m in manifest]
        self.assertEqual(len(slugs), len(set(slugs)), "All slugs must be unique")

    def test_level_counts_and_challenge_files(self):
        total = 0
        for dir_name, (expected_level, expected_count) in EXPECTED_LEVELS.items():
            level_dir = DATASET_V2 / dir_name
            self.assertTrue(level_dir.exists(), f"Missing {dir_name}")
            challenges = [d for d in sorted(level_dir.iterdir()) if d.is_dir()]
            self.assertEqual(
                len(challenges),
                expected_count,
                f"{dir_name} should have {expected_count} challenges, found {len(challenges)}",
            )

            for cdir in challenges:
                total += 1
                for req in ["README.md", "buggy.py", "solution.py", "golden_bug.json", "source_meta.json"]:
                    self.assertTrue((cdir / req).exists(), f"{cdir.name} missing {req}")

                buggy = (cdir / "buggy.py").read_text(encoding="utf-8")
                solution = (cdir / "solution.py").read_text(encoding="utf-8")
                readme = (cdir / "README.md").read_text(encoding="utf-8")
                golden = json.loads((cdir / "golden_bug.json").read_text(encoding="utf-8"))
                meta = json.loads((cdir / "source_meta.json").read_text(encoding="utf-8"))

                self.assertNotEqual(buggy, solution, f"{cdir.name}: buggy.py and solution.py must differ")
                buggy_lines = buggy.splitlines()
                self.assertGreaterEqual(len(buggy_lines), 5, f"{cdir.name}: buggy.py too short")
                self.assertLessEqual(len(buggy_lines), 130, f"{cdir.name}: buggy.py too long ({len(buggy_lines)})")

                line_no = golden["line_number"]
                self.assertIsInstance(line_no, int)
                self.assertGreaterEqual(line_no, 1, f"{cdir.name}: line_number < 1")
                self.assertLessEqual(line_no, len(buggy_lines), f"{cdir.name}: line_number out of bounds")
                self.assertIn(golden["severity"], ["Critical", "High", "Medium", "Low"])
                self.assertTrue(len(golden["bug_description"]) > 10)
                self.assertTrue(len(golden["suggested_fix"]) > 10)
                self.assertEqual(meta["level"], expected_level)

                if expected_level == 3:
                    low_readme = readme.lower()
                    for sp in SPOILER_PATTERNS:
                        self.assertNotIn(
                            sp.lower(),
                            low_readme,
                            f"{cdir.name} README leaks spoiler '{sp}'",
                        )

        self.assertEqual(total, 50)


if __name__ == "__main__":
    unittest.main(verbosity=2)
