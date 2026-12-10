#!/usr/bin/env python3
"""
Unit Tests for 4-Level Python Ground-Truth Dataset (dataset_v2):
  - Level 1: 20 QuixBugs Fundamentals (valid AST, 10-50 lines, 1-line bug)
  - Level 2: 15 Clean Real-World Logic (BugsInPy, zero CLI boilerplate)
  - Level 3: 15 Clean Software Engineering (BugsInPy, zero CLI boilerplate)
  - Level 4: 10 Production Security CVEs (GHSA, zero spoilers)
"""

import ast
import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATASET_V2 = ROOT / "dataset_v2"

EXPECTED_LEVELS = {
    "Level_1_Fundamentals_QuixBugs": (1, 20),
    "Level_2_Real_Logic": (2, 15),
    "Level_3_Engineering": (3, 15),
    "Level_4_Security_CVEs": (4, 10),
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
    def test_manifest_exists_and_has_60_items(self):
        manifest_path = DATASET_V2 / "manifest.json"
        self.assertTrue(manifest_path.exists(), "dataset_v2/manifest.json must exist")
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        self.assertEqual(len(manifest), 60, "Must have exactly 60 challenges (20/15/15/10)")
        slugs = [m["slug"] for m in manifest]
        self.assertEqual(len(slugs), len(set(slugs)), "All slugs must be unique")

    def test_level_counts_quality_and_no_spoilers(self):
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
                self.assertLess(buggy.count("@click.option"), 2, f"{cdir.name}: contains CLI boilerplate")

                buggy_lines = buggy.splitlines()
                self.assertGreaterEqual(len(buggy_lines), 4, f"{cdir.name}: buggy.py too short")
                self.assertLessEqual(len(buggy_lines), 100, f"{cdir.name}: buggy.py too long ({len(buggy_lines)})")

                if expected_level == 1:
                    # Every Level 1 QuixBugs challenge must be valid standalone Python
                    ast.parse(buggy)
                    ast.parse(solution)
                    self.assertLessEqual(len(buggy_lines), 50, f"{cdir.name}: L1 snippet should be compact")

                line_no = golden["line_number"]
                self.assertIsInstance(line_no, int)
                self.assertGreaterEqual(line_no, 1)
                self.assertLessEqual(line_no, len(buggy_lines))
                self.assertEqual(meta["level"], expected_level)

                if expected_level == 4:
                    low_readme = readme.lower()
                    for sp in SPOILER_PATTERNS:
                        self.assertNotIn(sp.lower(), low_readme, f"{cdir.name} README leaks spoiler '{sp}'")

        self.assertEqual(total, 60)


if __name__ == "__main__":
    unittest.main(verbosity=2)
