#!/usr/bin/env python3
"""
Generates frontend/src/data/challengeSummariesV2.ts with tailored, spoiler-free
Hebrew summaries for all 50 real-world challenges in dataset_v2/manifest.json.
"""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "dataset_v2" / "manifest.json"
OUT_TS = ROOT / "frontend" / "src" / "data" / "challengeSummariesV2.ts"

PROJECT_CONTEXT_HE = {
    "ansible": ("אוטומציית תשתיות (Ansible)", "מודול תשתיות וניהול קונפיגורציה מתוך פרויקט Ansible."),
    "black": ("מעצב קוד Python (Black)", "לוגיקת פורמט, קליטת פרמטרים ו-AST מתוך פרויקט Black."),
    "cookiecutter": ("מחולל תבניות פרויקטים (Cookiecutter)", "מנגנון יצירת תבניות, קידוד קבצים ו-Hooks מתוך Cookiecutter."),
    "fastapi": ("שרת API אסינכרוני (FastAPI)", "מודול Backend, ניתוב, OpenAPI ו-Dependencies מתוך FastAPI."),
    "httpie": ("לקוח HTTP ב-CLI (HTTPie)", "עיבוד בקשות HTTP, כותרות (Headers) ופרמטרי CLI מתוך HTTPie."),
    "luigi": ("מנוע Pipeline לנתונים (Luigi)", "ניהול משימות, שרת ופרמטרים מתוך מנוע ה-Data Pipelines של Spotify (Luigi)."),
    "pysnooper": ("כלי דיבוג ו-Tracing (PySnooper)", "מנגנון מעקב והדפסת משתנים בזמן ריצה מתוך PySnooper."),
    "sanic": ("שרת Web אסינכרוני (Sanic)", "מודול Middleware, בקשות HTTP, ניתוב ולוגים מתוך Sanic."),
    "scrapy": ("מנוע Web Crawling (Scrapy)", "מבני נתונים, Middleware והפניות (Redirects) מתוך Scrapy."),
    "thefuck": ("כלי תיקון פקודות CLI (TheFuck)", "כללי זיהוי שגיאות ועיבוד פלט מעטפת (Shell) מתוך TheFuck."),
    "tornado": ("שרת אסינכרוני ו-WebSockets (Tornado)", "חיבורי HTTP/1, WebSockets ולקוח HTTP מתוך Tornado."),
    "tqdm": ("מד התקדמות (tqdm)", "עטיפת איטרטורים ומדדי התקדמות מתוך ספריית tqdm."),
    "agenta": ("פלטפורמת LLMOps (Agenta)", "שכבת שאילתות וחיפוש Traces במסד נתונים מתוך Agenta."),
    "django-cms": ("מערכת ניהול תוכן (django CMS)", "שכבת הרשאות וניהול תוכן מנהלים מתוך django CMS."),
    "everos": ("מערכת ניהול ידע AI (EverOS)", "רכיב טעינה ועיבוד מסמכים מתוך EverOS."),
    "fickling": ("כלי אבטחת Pickle (Fickling)", "מנוע בדיקת בטיחות וניתוח סטטי של קבצי Pickle מתוך Trail of Bits (Fickling)."),
    "morgan": ("שרת חבילות Python (Morgan)", "מודול הורדה ושמירת חבילות מאינדקס חיצוני מתוך Morgan."),
    "nextcloud-mcp-server": ("שרת MCP לאינטגרציה (Nextcloud MCP)", "שכבת API לניהול גישה והרשאות משתמשים מתוך Nextcloud MCP Server."),
    "pdm": ("מנהל חבילות Python (PDM)", "טעינת קונפיגורציית פרויקט וניהול תוספים/Cache מתוך PDM."),
    "pygeoapi": ("שרת API גיאוגרפי (pygeoapi)", "שכבת ספק נתונים וסינון שאילתות מתוך pygeoapi."),
}


def build_entry(item: dict) -> dict:
    slug = item["slug"]
    level = item["level"]
    repo = item["repo"]
    project_key = repo.split("/")[-1].lower()
    fpath = item["file_path"]
    fname = Path(fpath).name

    cat_he, proj_desc = PROJECT_CONTEXT_HE.get(
        project_key,
        (f"קוד פרודקשן ({project_key})", f"קטע קוד פרודקשן אמיתי מתוך הפרויקט {repo}."),
    )

    if level == 3:
        return {
            "hebrewTitle": f"ביקורת אבטחה בפרודקשן — {project_key} ({fname})",
            "category": f"🔴 אבטחת מידע (AppSec) • {cat_he}",
            "summary": f"{proj_desc} בקובץ `{fpath}` התגלתה פרצת אבטחה אמיתית בסביבת פרודקשן. תפקידך לאתר את שורת הכשל ולהציע תיקון בטוח.",
            "expectedBehavior": "הקוד חייב לאכוף בדיקות אבטחה, ולידציה והרשאות מלאות מול קלט חיצוני או לא מהימן — מבלי לפגוע בפונקציונליות הלגיטימית.",
            "reviewTips": [
                "עקוב אחרי כל קלט חיצוני (פרמטרים, נתיבים, מזהים או קבצי קונפיגורציה) עד לנקודת השימוש בו.",
                "בדוק האם חסרה בדיקת הרשאה, סניטציה, קשירת פרמטרים (Parameter Binding) או הגבלת גישה.",
                "הימנע מהערות סרק על קוד תקין — התמקד בפרצה הממשית ובתיקון הנקי שלה.",
            ],
        }
    elif level == 2:
        return {
            "hebrewTitle": f"ביקורת הנדסית — {project_key} ({fname})",
            "category": f"🟡 הנדסת תוכנה • {cat_he}",
            "summary": f"{proj_desc} קטע זה נשלף מהקובץ `{fpath}` לפני קומיט תיקון אמיתי שפתר באג הנדסי מורכב.",
            "expectedBehavior": "המודול צריך לטפל נכון במקרי קצה, מצבי אובייקט (State), תאימות API, ניתוב/כותרות וטיפול בשגיאות.",
            "reviewTips": [
                "שים לב לאינטראקציה בין שדות, תנאי קצה וערכי ברירת מחדל (None, מחרוזות ריקות, או קלט לא צפוי).",
                "בדוק האם הקוד מפר חוזה ממשק (Contract), מאבד מצב, או מטפל לא נכון בתלויות וב-Overrides.",
                "נסח הערת Review ברורה המציעה תיקון מדויק וממוקד.",
            ],
        }
    else:
        return {
            "hebrewTitle": f"ביקורת לוגיקה אמיתית — {project_key} ({fname})",
            "category": f"🟢 לוגיקה וקצה • {cat_he}",
            "summary": f"{proj_desc} קטע קוד אמיתי מהקובץ `{fpath}` המכיל באג לוגי ממוקד שתוקן בפרויקט המקורי.",
            "expectedBehavior": "הפונקציה צריכה להחזיר תוצאה עקבית ומדויקת לכל הקלטים החוקיים, כולל מקרי קצה וסביבות הרצה שונות.",
            "reviewTips": [
                "עבור שורה-שורה על תנאים, סדר ביצוע, המרות טיפוסים, קידוד או מניפולציות מחרוזת.",
                "חפש את השורה שבה ההנחה של המתכנת נשברת במקרה קצה אמיתי.",
            ],
        }


def main():
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    entries = {item["slug"]: build_entry(item) for item in manifest}

    ts_code = (
        "// ============================================================================\n"
        "// CodeReview Arena - Hebrew Summaries for 50 Real-World Challenges (dataset_v2)\n"
        "// Auto-generated from dataset_v2/manifest.json (spoiler-free)\n"
        "// ============================================================================\n\n"
        'import type { ChallengeHebrewSummary } from "./challengeSummaries";\n\n'
        "export const CHALLENGE_SUMMARIES_V2: Record<string, ChallengeHebrewSummary> = "
        + json.dumps(entries, indent=2, ensure_ascii=False)
        + ";\n"
    )
    OUT_TS.write_text(ts_code, encoding="utf-8")
    print(f"[+] Generated {OUT_TS} with {len(entries)} Hebrew summaries.")


if __name__ == "__main__":
    main()
