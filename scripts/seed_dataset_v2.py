#!/usr/bin/env python3
"""
CodeReview Arena - Seeder for dataset_v2/ (50 real-world ground-truth challenges)
Upserts 20 Level 1, 20 Level 2, and 10 Level 3 Security CVE challenges into Supabase.
Run with: python scripts/seed_dataset_v2.py
(Pass --replace-old to deactivate the legacy 35 challenges while activating the 50 new ones.)
"""

import json
import sys
from pathlib import Path

from setup_database import (
    install_driver_if_needed,
    parse_env_file,
    get_connection_urls,
    connect_to_database,
    verify_database,
)

ROOT_DIR = Path(__file__).resolve().parent.parent
DATASET_V2_DIR = ROOT_DIR / "dataset_v2"

LEVEL_MAPPING = {
    "Level_1_Fundamentals_QuixBugs": 1,
    "Level_2_Real_Logic": 2,
    "Level_3_Engineering": 3,
    "Level_4_Security_CVEs": 4,
}


def seed_dataset_v2(conn, replace_old: bool = False):
    if replace_old:
        print("\n--> Deactivating legacy challenges (is_active = false)...")
        with conn.cursor() as cur:
            cur.execute("UPDATE public.challenges SET is_active = false;")

    upsert_sql = """
        INSERT INTO public.challenges (
            title, slug, level, language, context_prompt, buggy_code, fixed_code, golden_bugs, source_metadata, is_active
        ) VALUES (
            %s, %s, %s, %s, %s, %s, %s, %s, %s, true
        )
        ON CONFLICT (slug) DO UPDATE SET
            title = EXCLUDED.title,
            level = EXCLUDED.level,
            context_prompt = EXCLUDED.context_prompt,
            buggy_code = EXCLUDED.buggy_code,
            fixed_code = EXCLUDED.fixed_code,
            golden_bugs = EXCLUDED.golden_bugs,
            source_metadata = EXCLUDED.source_metadata,
            is_active = true,
            updated_at = now();
    """

    total = 0
    for level_dir_name, level_num in LEVEL_MAPPING.items():
        level_path = DATASET_V2_DIR / level_dir_name
        if not level_path.exists():
            print(f"[!] Missing directory: {level_path}")
            continue

        for ex_dir in sorted(level_path.iterdir()):
            if not ex_dir.is_dir():
                continue

            meta_file = ex_dir / "source_meta.json"
            readme_file = ex_dir / "README.md"
            buggy_file = ex_dir / "buggy.py"
            solution_file = ex_dir / "solution.py"
            golden_file = ex_dir / "golden_bug.json"

            if not all(f.exists() for f in [meta_file, readme_file, buggy_file, solution_file, golden_file]):
                continue

            meta = json.loads(meta_file.read_text(encoding="utf-8"))
            context_prompt = readme_file.read_text(encoding="utf-8")
            buggy_code = buggy_file.read_text(encoding="utf-8")
            fixed_code = solution_file.read_text(encoding="utf-8")
            golden_data = json.loads(golden_file.read_text(encoding="utf-8"))
            golden_bugs_list = golden_data if isinstance(golden_data, list) else [golden_data]

            with conn.cursor() as cur:
                cur.execute(
                    upsert_sql,
                    (
                        meta["title"][:150],
                        meta["slug"][:150],
                        level_num,
                        meta.get("language", "python"),
                        context_prompt,
                        buggy_code,
                        fixed_code,
                        json.dumps(golden_bugs_list, ensure_ascii=False),
                        json.dumps(meta, ensure_ascii=False),
                    ),
                )
            total += 1
            print(f"  [{total:02d}/50] Seeded L{level_num}: {meta['slug']}")

    print(f"\n[+] Seeded {total} real-world challenges from dataset_v2/!")


def main():
    replace_old = "--replace-old" in sys.argv
    install_driver_if_needed()
    config = parse_env_file()
    candidates = get_connection_urls(config)
    conn = connect_to_database(candidates)
    try:
        seed_dataset_v2(conn, replace_old=replace_old)
        verify_database(conn)
    finally:
        conn.close()


if __name__ == "__main__":
    main()
