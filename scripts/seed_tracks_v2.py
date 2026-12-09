#!/usr/bin/env python3
"""
Seeds 3 structured B2C Interview Tracks into Supabase (`tracks` & `track_challenges`)
mapped to our real-world ground-truth challenges from dataset_v2/.
"""

from setup_database import (
    install_driver_if_needed,
    parse_env_file,
    get_connection_urls,
    connect_to_database,
)

TRACKS = [
    {
        "slug": "backend-production",
        "title_he": "מסלול Backend & API Production",
        "title_en": "Backend & API Production Track",
        "description_he": "6 PRs אמיתיים מ-FastAPI, Sanic, Tornado ו-HTTPie: WebSockets, Headers, ניתוב, OpenAPI ו-Redirects.",
        "category": "backend",
        "difficulty": "Intermediate / Senior",
        "estimated_minutes": 45,
        "order_index": 1,
        "slugs": [
            "l1_fastapi_bug_4",
            "l1_httpie_bug_4",
            "l1_sanic_bug_1",
            "l1_tornado_bug_2",
            "l2_fastapi_bug_2",
            "l2_sanic_bug_3",
        ],
    },
    {
        "slug": "security-appsec-cves",
        "title_he": "מסלול AppSec ופרצות אבטחה אמיתיות",
        "title_en": "AppSec & Production CVEs Track",
        "description_he": "6 פרצות אבטחה אמיתיות מפרודקשן (GitHub Security Advisories): SQLi, Path Traversal, Auth Bypass ו-IDOR.",
        "category": "security",
        "difficulty": "Senior",
        "estimated_minutes": 60,
        "order_index": 2,
        "slugs": [
            "l3_agenta_ghsa_96p7_33vc_xgf2",
            "l3_pygeoapi_ghsa_6x95_wq6m_qwpf",
            "l3_everos_ghsa_grm3_hcqf_hm28",
            "l3_django_cms_ghsa_vwcw_r26r_22cc",
            "l3_nextcloud_mcp_server_ghsa_x88r_fhx7_52h6",
            "l3_pdm_ghsa_fv38_chg5_6pg2",
        ],
    },
    {
        "slug": "core-engineering-logic",
        "title_he": "מסלול הנדסת תוכנה ולוגיקה מורכבת",
        "title_en": "Core Software Engineering Track",
        "description_he": "6 באגים אמיתיים מתוך Ansible, Scrapy, Black, Luigi ו-Cookiecutter: גרסאות, קאשינג, parsing ו-CLI.",
        "category": "engineering",
        "difficulty": "Junior / Mid-Level",
        "estimated_minutes": 40,
        "order_index": 3,
        "slugs": [
            "l1_scrapy_bug_2",
            "l1_cookiecutter_bug_1",
            "l1_luigi_bug_3",
            "l2_ansible_bug_2",
            "l2_scrapy_bug_1",
            "l2_black_bug_1",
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
