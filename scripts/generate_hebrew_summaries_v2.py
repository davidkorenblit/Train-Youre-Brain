#!/usr/bin/env python3
"""
Generates frontend/src/data/challengeSummariesV2.ts with genuinely helpful,
context-rich, ZERO-HINT Hebrew summaries for all 60 challenges across Levels 1..4.
Explains what the function/module takes as input and what it should return — NO hints or spoilers.
"""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "dataset_v2" / "manifest.json"
OUT_TS = ROOT / "frontend" / "src" / "data" / "challengeSummariesV2.ts"

QUIXBUGS_HE = {
    "l1_quix_find_first_in_sorted": (
        "חיפוש בינארי — אינדקס ראשון במערך ממוין",
        "פונקציה המקבלת מערך ממוין של מספרים שלמים `arr` ומספר מטרה `x`, ומחזירה את האינדקס הנמוך ביותר שבו `x` מופיע (או `-1` אם אינו קיים).",
        "עבור `[3, 4, 5, 5, 5, 6]` ו-`x = 5` הפלט המצופה הוא `2`. עבור `x = 7` הפלט הוא `-1`.",
    ),
    "l1_quix_find_in_sorted": (
        "חיפוש בינארי במערך ממוין",
        "פונקציה רקורסיבית המחפשת מספר `x` בתוך מערך ממוין `arr` ומחזירה את האינדקס שלו, או `-1` אם אינו נמצא.",
        "עבור `[1, 2, 3, 4, 6, 7, 8]` ו-`x = 4` הפלט המצופה הוא `3`.",
    ),
    "l1_quix_quicksort": (
        "מימוש אלגוריתם Quicksort",
        "פונקציה הממיינת רשימת מספרים `arr` בסדר עולה בשיטת הפרד ומשול (Quicksort) ומחזירה רשימה ממוינת חדשה.",
        "עבור `[3, 1, 4, 1, 5, 9, 2]` הפלט המצופה הוא `[1, 1, 2, 3, 4, 5, 9]`.",
    ),
    "l1_quix_mergesort": (
        "מימוש אלגוריתם Merge Sort",
        "פונקציה הממיינת רשימת מספרים `arr` בסדר עולה באמצעות מיזוג רקורסיבי של תתי-רשימות ממוינות.",
        "עבור `[4, 2, 7, 1, 3]` הפלט המצופה הוא `[1, 2, 3, 4, 7]`.",
    ),
    "l1_quix_bucketsort": (
        "מיון דליים (Bucket Sort)",
        "פונקציה הממיינת רשימה `arr` של מספרים שלמים בטווח `[0, k - 1]` בסדר עולה באמצעות מערך ספירה בגודל `k`.",
        "עבור `arr = [3, 1, 2, 1, 0]` ו-`k = 4` הפלט המצופה הוא `[0, 1, 1, 2, 3]`.",
    ),
    "l1_quix_gcd": (
        "מחלק משותף מקסימלי (אוקלידס)",
        "פונקציה המחשבת ומחזירה את המחלק המשותף הגדול ביותר (GCD) של שני מספרים שלמים אי-שליליים `a` ו-`b`.",
        "עבור `(20, 100)` הפלט הוא `20`. עבור `(37, 600)` הפלט הוא `1`.",
    ),
    "l1_quix_bitcount": (
        "ספירת ביטים דולקים (Bitcount)",
        "פונקציה המקבלת מספר שלם אי-שלילי `n` ומחזירה כמה ספרות `1` יש בייצוג הבינארי שלו.",
        "עבור `127` (`1111111`) הפלט הוא `7`. עבור `128` (`10000000`) הפלט הוא `1`.",
    ),
    "l1_quix_flatten": (
        "שיטוח רשימות מקוננות (Flatten)",
        "גנרטור רקורסיבי המקבל רשימה מקוננת בעומק שרירותי ומניב את כל האיברים שאינם רשימה ברצף שטוח אחד.",
        "עבור `[[1, [], [2, 3]], [[4]], 5]` הפלט המצופה הוא `[1, 2, 3, 4, 5]`.",
    ),
    "l1_quix_pascal": (
        "בניית משולש פסקל",
        "פונקציה המקבלת מספר שורות `n` ומחזירה רשימה של `n` השורות הראשונות של משולש פסקל.",
        "עבור `n = 4` הפלט המצופה הוא `[[1], [1, 1], [1, 2, 1], [1, 3, 3, 1]]`.",
    ),
    "l1_quix_powerset": (
        "קבוצת החזקה (Power Set)",
        "פונקציה המקבלת רשימה `arr` של איברים ייחודיים ומחזירה רשימה של כל תתי-הקבוצות האפשריות שלה.",
        "עבור `[1, 2]` הפלט כולל 4 תתי-קבוצות: `[[], [2], [1], [1, 2]]`.",
    ),
    "l1_quix_subsequences": (
        "תתי-סדרות עולות באורך k",
        "פונקציה המחזירה את כל הרשימות העולות ממש באורך `k` שנבחרו מתוך השלמים בטווח `[a, b)`.",
        "עבור `(1, 5, 3)` הפלט הוא `[[1, 2, 3], [1, 2, 4], [1, 3, 4], [2, 3, 4]]`.",
    ),
    "l1_quix_sqrt": (
        "חישוב שורש ריבועי בשיטת ניוטון-רפסון",
        "פונקציה המחשבת קירוב לשורש הריבועי של מספר חיובי `x` עד לדיוק `epsilon` באמצעות איטרציות.",
        "עבור `sqrt(2, 0.01)` התוצאה צריכה להיות במרחק קטן מ-`0.01` מהערך `1.4142`.",
    ),
    "l1_quix_is_valid_parenthesization": (
        "בדיקת תקינות סוגריים",
        "פונקציה המקבלת מחרוזת של סוגריים `(` ו-`)` ומחזירה `True` אם הם מאוזנים ותקניים, אחרת `False`.",
        "עבור `'((()()))()'` מחזירה `True`. עבור `'(('` או `')('` מחזירה `False`.",
    ),
    "l1_quix_max_sublist_sum": (
        "סכום תת-מערך רציף מקסימלי (Kadane)",
        "פונקציה המקבלת רשימת מספרים שלמים (חיוביים ושליליים) ומחזירה את הסכום הגבוה ביותר של תת-רשימה רציפה.",
        "עבור `[4, -5, 2, 1, -1, 3]` הפלט המצופה הוא `5`.",
    ),
    "l1_quix_knapsack": (
        "בעיית תרמיל הגב 0/1 (Knapsack)",
        "פונקציה המקבלת קיבולת משקל `capacity` ורשימת פריטים `(weight, value)` ומחזירה את הערך המקסימלי שניתן לארוז בלי לחרוג מהקיבולת.",
        "עבור קיבולת `100` ופריטים `[[60, 10], [50, 8], [20, 4], [20, 4], [8, 3], [3, 2]]` הפלט הוא `19`.",
    ),
    "l1_quix_levenshtein": (
        "מרחק עריכה (Levenshtein Distance)",
        "פונקציה המחשבת את המספר המינימלי של פעולות עריכה (הוספה, מחיקה או החלפת תו) כדי להפוך את `source` ל-`target`.",
        "עבור `'electron'` ו-`'neutron'` הפלט המצופה הוא `3`.",
    ),
    "l1_quix_lis": (
        "אורך תת-סדרה עולה ארוכה ביותר (LIS)",
        "פונקציה המקבלת רשימת מספרים ייחודיים `arr` ומחזירה את האורך של תת-הסדרה העולה ממש הארוכה ביותר.",
        "עבור `[4, 1, 5, 3, 7, 6, 2]` הפלט המצופה הוא `3`.",
    ),
    "l1_quix_lcs_length": (
        "אורך תת-מחרוזת משותפת רציפה (LCS)",
        "פונקציה המקבלת שתי מחרוזות `s` ו-`t` ומחזירה את אורך תת-המחרוזת הרציפה הארוכה ביותר המשותפת לשתיהן.",
        "עבור `'meow'` ו-`'homeowner'` הפלט המצופה הוא `4` (`'meow'`).",
    ),
    "l1_quix_rpn_eval": (
        "מחשבון סימון פולני הפוך (RPN)",
        "פונקציה המקבלת רשימת טוקנים (מספרים ואופרטורים `+`, `-`, `*`, `/`) בסימון פולני הפוך ומחזירה את תוצאת הביטוי.",
        "עבור `[5.0, 1.0, '-']` הפלט המצופה הוא `4.0`.",
    ),
    "l1_quix_sieve": (
        "נפת ארטוסתנס — מציאת ראשוניים",
        "פונקציה המקבלת שלם `max` ומחזירה רשימה של כל המספרים הראשוניים הקטנים או שווים ל-`max`.",
        "עבור `max = 10` הפלט המצופה הוא `[2, 3, 5, 7]`.",
    ),
}

PROJECT_HE = {
    "ansible": "אוטומציית תשתיות (Ansible)",
    "cookiecutter": "מחולל תבניות פרויקטים (Cookiecutter)",
    "fastapi": "שרת API אסינכרוני (FastAPI)",
    "httpie": "לקוח HTTP ב-CLI (HTTPie)",
    "luigi": "מנוע Data Pipelines (Luigi)",
    "pysnooper": "כלי Tracing ודיבוג (PySnooper)",
    "sanic": "שרת Web אסינכרוני (Sanic)",
    "scrapy": "מנוע Web Crawling (Scrapy)",
    "thefuck": "כלי תיקון פקודות CLI (TheFuck)",
    "tornado": "שרת אסינכרוני ו-WebSockets (Tornado)",
    "tqdm": "מד התקדמות (tqdm)",
    "agenta": "פלטפורמת LLMOps (Agenta)",
    "django-cms": "מערכת ניהול תוכן (django CMS)",
    "everos": "מערכת ניהול ידע AI (EverOS)",
    "fickling": "כלי אבטחת Pickle (Fickling)",
    "morgan": "שרת חבילות Python (Morgan)",
    "nextcloud-mcp-server": "שרת MCP לאינטגרציה (Nextcloud MCP)",
    "pdm": "מנהל חבילות Python (PDM)",
    "pygeoapi": "שרת API גיאוגרפי (pygeoapi)",
}


def main():
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    entries = {}

    for item in manifest:
        slug = item["slug"]
        level = item["level"]
        fpath = item["file_path"]
        symbols = item.get("symbols") or []
        sym_text = ", ".join(symbols) if symbols else Path(fpath).name

        if slug in QUIXBUGS_HE:
            h_title, summary, expected = QUIXBUGS_HE[slug]
            entries[slug] = {
                "hebrewTitle": h_title,
                "category": "Fundamentals • אלגוריתמים ולוגיקה",
                "summary": summary,
                "expectedBehavior": expected,
                "reviewTips": [],
            }
            continue

        proj = item["repo"].split("/")[-1].lower()
        proj_label = PROJECT_HE.get(proj, proj)
        fname = Path(fpath).name

        if level == 4:
            entries[slug] = {
                "hebrewTitle": f"אבטחת פרודקשן — {proj} ({fname})",
                "category": f"Security CVE • {proj_label}",
                "summary": f"קטע קוד פרודקשן מתוך {proj_label} בקובץ `{fpath}` (רכיב: `{sym_text}`), המעבד קלטים חיצוניים או בודק הרשאות גישה.",
                "expectedBehavior": "הרכיב נדרש לטפל בבקשות לגיטימיות תוך שמירה מלאה על גבולות אבטחה והרשאות מול קלט לא מהימן.",
                "reviewTips": [],
            }
        elif level == 3:
            entries[slug] = {
                "hebrewTitle": f"הנדסת תוכנה — {proj} ({sym_text})",
                "category": f"Engineering • {proj_label}",
                "summary": f"מימוש רכיב `{sym_text}` מתוך {proj_label} (`{fpath}`), האחראי על לוגיקה תשתיתית/מערכתית בפרויקט.",
                "expectedBehavior": "הפונקציות במודול צריכות לשמור על התנהגות עקבית גם במקרי קצה, קונפיגורציות שונות וחוזה API תקין.",
                "reviewTips": [],
            }
        else:
            entries[slug] = {
                "hebrewTitle": f"לוגיקה בקוד אמיתי — {proj} ({sym_text})",
                "category": f"Real-World Logic • {proj_label}",
                "summary": f"פונקציה/מחלקה `{sym_text}` מתוך {proj_label} (`{fpath}`), המבצעת עיבוד לוגי כחלק מפרויקט קוד פתוח אמיתי.",
                "expectedBehavior": "המימוש צריך להחזיר תוצאה מדויקת ועקבית לכל הקלטים החוקיים במערכת.",
                "reviewTips": [],
            }

    ts_code = (
        "// ============================================================================\n"
        "// CodeReview Arena - Context-Rich, Zero-Hint Hebrew Summaries (60 Challenges)\n"
        "// Auto-generated from dataset_v2/manifest.json (Levels 1..4)\n"
        "// ============================================================================\n\n"
        'import type { ChallengeHebrewSummary } from "./challengeSummaries";\n\n'
        "export const CHALLENGE_SUMMARIES_V2: Record<string, ChallengeHebrewSummary> = "
        + json.dumps(entries, indent=2, ensure_ascii=False)
        + ";\n"
    )
    OUT_TS.write_text(ts_code, encoding="utf-8")
    print(f"[+] Generated {OUT_TS} with {len(entries)} zero-hint Hebrew summaries.")


if __name__ == "__main__":
    main()
