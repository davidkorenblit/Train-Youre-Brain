#!/usr/bin/env python3
"""
Seeds 4 structured B2C Interview Tracks into Supabase (`tracks` & `track_challenges`)
mapped to our 60 clean 4-level Python challenges from dataset_v2/.
"""

from setup_database import (
    install_driver_if_needed,
    parse_env_file,
    get_connection_urls,
    connect_to_database,
)

TRACKS = [
    {
        "slug": "fundamentals-quixbugs",
        "title_he": "מסלול יסודות ואלגוריתמים (QuixBugs)",
        "title_en": "Fundamentals & Algorithms Track",
        "description_he": "6 אלגוריתמי Python קלאסיים קצרים (חיפוש בינארי, מיון, סוגריים, Kadane ו-GCD) עם באג חד של שורה אחת בכל פונקציה.",
        "category": "fundamentals",
        "difficulty": "Level 1 • Easy",
        "estimated_minutes": 25,
        "order_index": 1,
        "slugs": [
            "l1_quix_find_first_in_sorted",
            "l1_quix_is_valid_parenthesization",
            "l1_quix_max_sublist_sum",
            "l1_quix_gcd",
            "l1_quix_quicksort",
            "l1_quix_pascal",
        ],
    },
    {
        "slug": "backend-production",
        "title_he": "מסלול Backend & API Production",
        "title_en": "Backend & API Production Track",
        "description_he": "6 PRs אמיתיים מ-FastAPI, Sanic, Tornado ו-HTTPie: WebSockets, Headers, ניתוב, OpenAPI ו-Redirects.",
        "category": "backend",
        "difficulty": "Level 2–3 • Mid / Senior",
        "estimated_minutes": 45,
        "order_index": 2,
        "slugs": [
            "l2_fastapi_bug_4",
            "l2_httpie_bug_4",
            "l2_sanic_bug_1",
            "l2_tornado_bug_2",
            "l3_fastapi_bug_2",
            "l3_sanic_bug_3",
        ],
    },
    {
        "slug": "security-appsec-cves",
        "title_he": "מסלול AppSec ופרצות אבטחה אמיתיות",
        "title_en": "AppSec & Production CVEs Track",
        "description_he": "6 פרצות אבטחה אמיתיות מפרודקשן (GitHub Security Advisories) מתוך Agenta, pygeoapi, EverOS, django CMS ו-PDM.",
        "category": "security",
        "difficulty": "Level 4 • Senior",
        "estimated_minutes": 60,
        "order_index": 3,
        "slugs": [
            "l4_agenta_ghsa_96p7_33vc_xgf2",
            "l4_pygeoapi_ghsa_6x95_wq6m_qwpf",
            "l4_everos_ghsa_grm3_hcqf_hm28",
            "l4_django_cms_ghsa_vwcw_r26r_22cc",
            "l4_nextcloud_mcp_server_ghsa_x88r_fhx7_52h6",
            "l4_pdm_ghsa_fv38_chg5_6pg2",
        ],
    },
    {
        "slug": "core-engineering-logic",
        "title_he": "מסלול הנדסת תוכנה ולוגיקה מורכבת",
        "title_en": "Core Software Engineering Track",
        "description_he": "6 באגים אמיתיים מתוך Ansible, Scrapy, Luigi ו-Cookiecutter: השוואת גרסאות, קאשינג, parsing ו-Hooks.",
        "category": "engineering",
        "difficulty": "Level 2–3 • Mid",
        "estimated_minutes": 40,
        "order_index": 4,
        "slugs": [
            "l2_scrapy_bug_2",
            "l2_cookiecutter_bug_1",
            "l2_luigi_bug_3",
            "l3_ansible_bug_2",
            "l3_scrapy_bug_1",
            "l3_cookiecutter_bug_2",
        ],
    },
]


def main():
    install_driver_if_needed()
    config = parse_env_file()
    conn = connect_to_database(get_connection_urls(config))
    try:
        with conn.cursor() as cur:
            for tr in TRACKS:
                cur.execute(
                    """
                    INSERT INTO public.tracks (slug, title_he, title_en, description_he, category, difficulty, estimated_minutes, order_index, is_active)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, true)
                    ON CONFLICT (slug) DO UPDATE SET
                        title_he = EXCLUDED.title_he,
                        title_en = EXCLUDED.title_en,
                        description_he = EXCLUDED.description_he,
                        category = EXCLUDED.category,
                        difficulty = EXCLUDED.difficulty,
                        estimated_minutes = EXCLUDED.estimated_minutes,
                        order_index = EXCLUDED.order_index,
                        is_active = true
                    RETURNING id;
                    """,
                    (
                        tr["slug"],
                        tr["title_he"],
                        tr["title_en"],
                        tr["description_he"],
                        tr["category"],
                        tr["difficulty"],
                        tr["estimated_minutes"],
                        tr["order_index"],
                    ),
                )
                track_id = cur.fetchone()[0]
                cur.execute("DELETE FROM public.track_challenges WHERE track_id = %s;", (track_id,))

                linked = 0
                for step_idx, cslug in enumerate(tr["slugs"], start=1):
                    cur.execute("SELECT id FROM public.challenges WHERE slug = %s;", (cslug,))
                    row = cur.fetchone()
                    if not row:
                        print(f"[!] Challenge slug not found: {cslug}")
                        continue
                    cur.execute(
                        """
                        INSERT INTO public.track_challenges (track_id, challenge_id, step_order)
                        VALUES (%s, %s, %s)
                        ON CONFLICT (track_id, challenge_id) DO UPDATE SET step_order = EXCLUDED.step_order;
                        """,
                        (track_id, row[0], step_idx),
                    )
                    linked += 1
                print(f"[+] Track '{tr['slug']}' seeded with {linked} challenges.")
    finally:
        conn.close()


if __name__ == "__main__":
    main()
