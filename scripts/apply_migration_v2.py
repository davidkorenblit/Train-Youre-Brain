#!/usr/bin/env python3
"""Applies scripts/migration_v2.sql to Supabase and verifies columns/tables."""

from pathlib import Path
from setup_database import (
    install_driver_if_needed,
    parse_env_file,
    get_connection_urls,
    connect_to_database,
)

SCRIPTS_DIR = Path(__file__).resolve().parent


def main():
    install_driver_if_needed()
    config = parse_env_file()
    conn = connect_to_database(get_connection_urls(config))
    try:
        sql = (SCRIPTS_DIR / "migration_v2.sql").read_text(encoding="utf-8")
        with conn.cursor() as cur:
            cur.execute(sql)
            cur.execute("""
                SELECT table_name, column_name
                FROM information_schema.columns
                WHERE table_schema = 'public'
                  AND table_name IN ('challenges', 'submissions', 'tracks', 'track_challenges')
                  AND column_name IN ('pr_files', 'visibility', 'rubric_scores', 'followup_qa', 'integrity_telemetry', 'slug', 'step_order')
                ORDER BY table_name, column_name;
            """)
            rows = cur.fetchall()
            print("[+] Verified v2 schema columns:", rows)
    finally:
        conn.close()


if __name__ == "__main__":
    main()
