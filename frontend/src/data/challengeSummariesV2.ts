// ============================================================================
// CodeReview Arena - Context-Rich, Zero-Hint Hebrew Summaries (60 Challenges)
// Auto-generated from dataset_v2/manifest.json (Levels 1..4)
// ============================================================================

import type { ChallengeHebrewSummary } from "./challengeSummaries";

export const CHALLENGE_SUMMARIES_V2: Record<string, ChallengeHebrewSummary> = {
  "l1_quix_find_first_in_sorted": {
    "hebrewTitle": "חיפוש בינארי — אינדקס ראשון במערך ממוין",
    "category": "Fundamentals • אלגוריתמים ולוגיקה",
    "summary": "פונקציה המקבלת מערך ממוין של מספרים שלמים `arr` ומספר מטרה `x`, ומחזירה את האינדקס הנמוך ביותר שבו `x` מופיע (או `-1` אם אינו קיים).",
    "expectedBehavior": "עבור `[3, 4, 5, 5, 5, 6]` ו-`x = 5` הפלט המצופה הוא `2`. עבור `x = 7` הפלט הוא `-1`.",
    "reviewTips": []
  },
  "l1_quix_find_in_sorted": {
    "hebrewTitle": "חיפוש בינארי במערך ממוין",
    "category": "Fundamentals • אלגוריתמים ולוגיקה",
    "summary": "פונקציה רקורסיבית המחפשת מספר `x` בתוך מערך ממוין `arr` ומחזירה את האינדקס שלו, או `-1` אם אינו נמצא.",
    "expectedBehavior": "עבור `[1, 2, 3, 4, 6, 7, 8]` ו-`x = 4` הפלט המצופה הוא `3`.",
    "reviewTips": []
  },
  "l1_quix_quicksort": {
    "hebrewTitle": "מימוש אלגוריתם Quicksort",
    "category": "Fundamentals • אלגוריתמים ולוגיקה",
    "summary": "פונקציה הממיינת רשימת מספרים `arr` בסדר עולה בשיטת הפרד ומשול (Quicksort) ומחזירה רשימה ממוינת חדשה.",
    "expectedBehavior": "עבור `[3, 1, 4, 1, 5, 9, 2]` הפלט המצופה הוא `[1, 1, 2, 3, 4, 5, 9]`.",
    "reviewTips": []
  },
  "l1_quix_mergesort": {
    "hebrewTitle": "מימוש אלגוריתם Merge Sort",
    "category": "Fundamentals • אלגוריתמים ולוגיקה",
    "summary": "פונקציה הממיינת רשימת מספרים `arr` בסדר עולה באמצעות מיזוג רקורסיבי של תתי-רשימות ממוינות.",
    "expectedBehavior": "עבור `[4, 2, 7, 1, 3]` הפלט המצופה הוא `[1, 2, 3, 4, 7]`.",
    "reviewTips": []
  },
  "l1_quix_bucketsort": {
    "hebrewTitle": "מיון דליים (Bucket Sort)",
    "category": "Fundamentals • אלגוריתמים ולוגיקה",
    "summary": "פונקציה הממיינת רשימה `arr` של מספרים שלמים בטווח `[0, k - 1]` בסדר עולה באמצעות מערך ספירה בגודל `k`.",
    "expectedBehavior": "עבור `arr = [3, 1, 2, 1, 0]` ו-`k = 4` הפלט המצופה הוא `[0, 1, 1, 2, 3]`.",
    "reviewTips": []
  },
  "l1_quix_gcd": {
    "hebrewTitle": "מחלק משותף מקסימלי (אוקלידס)",
    "category": "Fundamentals • אלגוריתמים ולוגיקה",
    "summary": "פונקציה המחשבת ומחזירה את המחלק המשותף הגדול ביותר (GCD) של שני מספרים שלמים אי-שליליים `a` ו-`b`.",
    "expectedBehavior": "עבור `(20, 100)` הפלט הוא `20`. עבור `(37, 600)` הפלט הוא `1`.",
    "reviewTips": []
  },
  "l1_quix_bitcount": {
    "hebrewTitle": "ספירת ביטים דולקים (Bitcount)",
    "category": "Fundamentals • אלגוריתמים ולוגיקה",
    "summary": "פונקציה המקבלת מספר שלם אי-שלילי `n` ומחזירה כמה ספרות `1` יש בייצוג הבינארי שלו.",
    "expectedBehavior": "עבור `127` (`1111111`) הפלט הוא `7`. עבור `128` (`10000000`) הפלט הוא `1`.",
    "reviewTips": []
  },
  "l1_quix_flatten": {
    "hebrewTitle": "שיטוח רשימות מקוננות (Flatten)",
    "category": "Fundamentals • אלגוריתמים ולוגיקה",
    "summary": "גנרטור רקורסיבי המקבל רשימה מקוננת בעומק שרירותי ומניב את כל האיברים שאינם רשימה ברצף שטוח אחד.",
    "expectedBehavior": "עבור `[[1, [], [2, 3]], [[4]], 5]` הפלט המצופה הוא `[1, 2, 3, 4, 5]`.",
    "reviewTips": []
  },
  "l1_quix_pascal": {
    "hebrewTitle": "בניית משולש פסקל",
    "category": "Fundamentals • אלגוריתמים ולוגיקה",
    "summary": "פונקציה המקבלת מספר שורות `n` ומחזירה רשימה של `n` השורות הראשונות של משולש פסקל.",
    "expectedBehavior": "עבור `n = 4` הפלט המצופה הוא `[[1], [1, 1], [1, 2, 1], [1, 3, 3, 1]]`.",
    "reviewTips": []
  },
  "l1_quix_powerset": {
    "hebrewTitle": "קבוצת החזקה (Power Set)",
    "category": "Fundamentals • אלגוריתמים ולוגיקה",
    "summary": "פונקציה המקבלת רשימה `arr` של איברים ייחודיים ומחזירה רשימה של כל תתי-הקבוצות האפשריות שלה.",
    "expectedBehavior": "עבור `[1, 2]` הפלט כולל 4 תתי-קבוצות: `[[], [2], [1], [1, 2]]`.",
    "reviewTips": []
  },
  "l1_quix_subsequences": {
    "hebrewTitle": "תתי-סדרות עולות באורך k",
    "category": "Fundamentals • אלגוריתמים ולוגיקה",
    "summary": "פונקציה המחזירה את כל הרשימות העולות ממש באורך `k` שנבחרו מתוך השלמים בטווח `[a, b)`.",
    "expectedBehavior": "עבור `(1, 5, 3)` הפלט הוא `[[1, 2, 3], [1, 2, 4], [1, 3, 4], [2, 3, 4]]`.",
    "reviewTips": []
  },
  "l1_quix_sqrt": {
    "hebrewTitle": "חישוב שורש ריבועי בשיטת ניוטון-רפסון",
    "category": "Fundamentals • אלגוריתמים ולוגיקה",
    "summary": "פונקציה המחשבת קירוב לשורש הריבועי של מספר חיובי `x` עד לדיוק `epsilon` באמצעות איטרציות.",
    "expectedBehavior": "עבור `sqrt(2, 0.01)` התוצאה צריכה להיות במרחק קטן מ-`0.01` מהערך `1.4142`.",
    "reviewTips": []
  },
  "l1_quix_is_valid_parenthesization": {
    "hebrewTitle": "בדיקת תקינות סוגריים",
    "category": "Fundamentals • אלגוריתמים ולוגיקה",
    "summary": "פונקציה המקבלת מחרוזת של סוגריים `(` ו-`)` ומחזירה `True` אם הם מאוזנים ותקניים, אחרת `False`.",
    "expectedBehavior": "עבור `'((()()))()'` מחזירה `True`. עבור `'(('` או `')('` מחזירה `False`.",
    "reviewTips": []
  },
  "l1_quix_max_sublist_sum": {
    "hebrewTitle": "סכום תת-מערך רציף מקסימלי (Kadane)",
    "category": "Fundamentals • אלגוריתמים ולוגיקה",
    "summary": "פונקציה המקבלת רשימת מספרים שלמים (חיוביים ושליליים) ומחזירה את הסכום הגבוה ביותר של תת-רשימה רציפה.",
    "expectedBehavior": "עבור `[4, -5, 2, 1, -1, 3]` הפלט המצופה הוא `5`.",
    "reviewTips": []
  },
  "l1_quix_knapsack": {
    "hebrewTitle": "בעיית תרמיל הגב 0/1 (Knapsack)",
    "category": "Fundamentals • אלגוריתמים ולוגיקה",
    "summary": "פונקציה המקבלת קיבולת משקל `capacity` ורשימת פריטים `(weight, value)` ומחזירה את הערך המקסימלי שניתן לארוז בלי לחרוג מהקיבולת.",
    "expectedBehavior": "עבור קיבולת `100` ופריטים `[[60, 10], [50, 8], [20, 4], [20, 4], [8, 3], [3, 2]]` הפלט הוא `19`.",
    "reviewTips": []
  },
  "l1_quix_levenshtein": {
    "hebrewTitle": "מרחק עריכה (Levenshtein Distance)",
    "category": "Fundamentals • אלגוריתמים ולוגיקה",
    "summary": "פונקציה המחשבת את המספר המינימלי של פעולות עריכה (הוספה, מחיקה או החלפת תו) כדי להפוך את `source` ל-`target`.",
    "expectedBehavior": "עבור `'electron'` ו-`'neutron'` הפלט המצופה הוא `3`.",
    "reviewTips": []
  },
  "l1_quix_lis": {
    "hebrewTitle": "אורך תת-סדרה עולה ארוכה ביותר (LIS)",
    "category": "Fundamentals • אלגוריתמים ולוגיקה",
    "summary": "פונקציה המקבלת רשימת מספרים ייחודיים `arr` ומחזירה את האורך של תת-הסדרה העולה ממש הארוכה ביותר.",
    "expectedBehavior": "עבור `[4, 1, 5, 3, 7, 6, 2]` הפלט המצופה הוא `3`.",
    "reviewTips": []
  },
  "l1_quix_lcs_length": {
    "hebrewTitle": "אורך תת-מחרוזת משותפת רציפה (LCS)",
    "category": "Fundamentals • אלגוריתמים ולוגיקה",
    "summary": "פונקציה המקבלת שתי מחרוזות `s` ו-`t` ומחזירה את אורך תת-המחרוזת הרציפה הארוכה ביותר המשותפת לשתיהן.",
    "expectedBehavior": "עבור `'meow'` ו-`'homeowner'` הפלט המצופה הוא `4` (`'meow'`).",
    "reviewTips": []
  },
  "l1_quix_rpn_eval": {
    "hebrewTitle": "מחשבון סימון פולני הפוך (RPN)",
    "category": "Fundamentals • אלגוריתמים ולוגיקה",
    "summary": "פונקציה המקבלת רשימת טוקנים (מספרים ואופרטורים `+`, `-`, `*`, `/`) בסימון פולני הפוך ומחזירה את תוצאת הביטוי.",
    "expectedBehavior": "עבור `[5.0, 1.0, '-']` הפלט המצופה הוא `4.0`.",
    "reviewTips": []
  },
  "l1_quix_sieve": {
    "hebrewTitle": "נפת ארטוסתנס — מציאת ראשוניים",
    "category": "Fundamentals • אלגוריתמים ולוגיקה",
    "summary": "פונקציה המקבלת שלם `max` ומחזירה רשימה של כל המספרים הראשוניים הקטנים או שווים ל-`max`.",
    "expectedBehavior": "עבור `max = 10` הפלט המצופה הוא `[2, 3, 5, 7]`.",
    "reviewTips": []
  },
  "l2_ansible_bug_3": {
    "hebrewTitle": "לוגיקה בקוד אמיתי — ansible (parse_distribution_file_Debian)",
    "category": "Real-World Logic • אוטומציית תשתיות (Ansible)",
    "summary": "פונקציה/מחלקה `parse_distribution_file_Debian` מתוך אוטומציית תשתיות (Ansible) (`lib/ansible/module_utils/facts/system/distribution.py`), המבצעת עיבוד לוגי כחלק מפרויקט קוד פתוח אמיתי.",
    "expectedBehavior": "המימוש צריך להחזיר תוצאה מדויקת ועקבית לכל הקלטים החוקיים במערכת.",
    "reviewTips": []
  },
  "l2_cookiecutter_bug_1": {
    "hebrewTitle": "לוגיקה בקוד אמיתי — cookiecutter (generate_context)",
    "category": "Real-World Logic • מחולל תבניות פרויקטים (Cookiecutter)",
    "summary": "פונקציה/מחלקה `generate_context` מתוך מחולל תבניות פרויקטים (Cookiecutter) (`cookiecutter/generate.py`), המבצעת עיבוד לוגי כחלק מפרויקט קוד פתוח אמיתי.",
    "expectedBehavior": "המימוש צריך להחזיר תוצאה מדויקת ועקבית לכל הקלטים החוקיים במערכת.",
    "reviewTips": []
  },
  "l2_fastapi_bug_4": {
    "hebrewTitle": "לוגיקה בקוד אמיתי — fastapi (generate_operation_summary, get_openapi_operation_metadata, get_openapi_path)",
    "category": "Real-World Logic • שרת API אסינכרוני (FastAPI)",
    "summary": "פונקציה/מחלקה `generate_operation_summary, get_openapi_operation_metadata, get_openapi_path` מתוך שרת API אסינכרוני (FastAPI) (`fastapi/openapi/utils.py`), המבצעת עיבוד לוגי כחלק מפרויקט קוד פתוח אמיתי.",
    "expectedBehavior": "המימוש צריך להחזיר תוצאה מדויקת ועקבית לכל הקלטים החוקיים במערכת.",
    "reviewTips": []
  },
  "l2_httpie_bug_4": {
    "hebrewTitle": "לוגיקה בקוד אמיתי — httpie (HTTPRequest, iter_body, iter_lines, headers)",
    "category": "Real-World Logic • לקוח HTTP ב-CLI (HTTPie)",
    "summary": "פונקציה/מחלקה `HTTPRequest, iter_body, iter_lines, headers` מתוך לקוח HTTP ב-CLI (HTTPie) (`httpie/models.py`), המבצעת עיבוד לוגי כחלק מפרויקט קוד פתוח אמיתי.",
    "expectedBehavior": "המימוש צריך להחזיר תוצאה מדויקת ועקבית לכל הקלטים החוקיים במערכת.",
    "reviewTips": []
  },
  "l2_luigi_bug_1": {
    "hebrewTitle": "לוגיקה בקוד אמיתי — luigi (MetricsHandler, initialize, get)",
    "category": "Real-World Logic • מנוע Data Pipelines (Luigi)",
    "summary": "פונקציה/מחלקה `MetricsHandler, initialize, get` מתוך מנוע Data Pipelines (Luigi) (`luigi/server.py`), המבצעת עיבוד לוגי כחלק מפרויקט קוד פתוח אמיתי.",
    "expectedBehavior": "המימוש צריך להחזיר תוצאה מדויקת ועקבית לכל הקלטים החוקיים במערכת.",
    "reviewTips": []
  },
  "l2_pysnooper_bug_3": {
    "hebrewTitle": "לוגיקה בקוד אמיתי — pysnooper (get_write_function, snoop, decorate, write)",
    "category": "Real-World Logic • כלי Tracing ודיבוג (PySnooper)",
    "summary": "פונקציה/מחלקה `get_write_function, snoop, decorate, write` מתוך כלי Tracing ודיבוג (PySnooper) (`pysnooper/pysnooper.py`), המבצעת עיבוד לוגי כחלק מפרויקט קוד פתוח אמיתי.",
    "expectedBehavior": "המימוש צריך להחזיר תוצאה מדויקת ועקבית לכל הקלטים החוקיים במערכת.",
    "reviewTips": []
  },
  "l2_sanic_bug_1": {
    "hebrewTitle": "לוגיקה בקוד אמיתי — sanic (register_named_middleware)",
    "category": "Real-World Logic • שרת Web אסינכרוני (Sanic)",
    "summary": "פונקציה/מחלקה `register_named_middleware` מתוך שרת Web אסינכרוני (Sanic) (`sanic/app.py`), המבצעת עיבוד לוגי כחלק מפרויקט קוד פתוח אמיתי.",
    "expectedBehavior": "המימוש צריך להחזיר תוצאה מדויקת ועקבית לכל הקלטים החוקיים במערכת.",
    "reviewTips": []
  },
  "l2_scrapy_bug_2": {
    "hebrewTitle": "לוגיקה בקוד אמיתי — scrapy (LocalCache, __init__, __setitem__)",
    "category": "Real-World Logic • מנוע Web Crawling (Scrapy)",
    "summary": "פונקציה/מחלקה `LocalCache, __init__, __setitem__` מתוך מנוע Web Crawling (Scrapy) (`scrapy/utils/datatypes.py`), המבצעת עיבוד לוגי כחלק מפרויקט קוד פתוח אמיתי.",
    "expectedBehavior": "המימוש צריך להחזיר תוצאה מדויקת ועקבית לכל הקלטים החוקיים במערכת.",
    "reviewTips": []
  },
  "l2_thefuck_bug_1": {
    "hebrewTitle": "לוגיקה בקוד אמיתי — thefuck (match, get_new_command)",
    "category": "Real-World Logic • כלי תיקון פקודות CLI (TheFuck)",
    "summary": "פונקציה/מחלקה `match, get_new_command` מתוך כלי תיקון פקודות CLI (TheFuck) (`thefuck/rules/pip_unknown_command.py`), המבצעת עיבוד לוגי כחלק מפרויקט קוד פתוח אמיתי.",
    "expectedBehavior": "המימוש צריך להחזיר תוצאה מדויקת ועקבית לכל הקלטים החוקיים במערכת.",
    "reviewTips": []
  },
  "l2_tornado_bug_2": {
    "hebrewTitle": "לוגיקה בקוד אמיתי — tornado (write_headers)",
    "category": "Real-World Logic • שרת אסינכרוני ו-WebSockets (Tornado)",
    "summary": "פונקציה/מחלקה `write_headers` מתוך שרת אסינכרוני ו-WebSockets (Tornado) (`tornado/http1connection.py`), המבצעת עיבוד לוגי כחלק מפרויקט קוד פתוח אמיתי.",
    "expectedBehavior": "המימוש צריך להחזיר תוצאה מדויקת ועקבית לכל הקלטים החוקיים במערכת.",
    "reviewTips": []
  },
  "l2_tqdm_bug_1": {
    "hebrewTitle": "לוגיקה בקוד אמיתי — tqdm (DummyTqdmFile, tenumerate, _tzip, _tmap)",
    "category": "Real-World Logic • מד התקדמות (tqdm)",
    "summary": "פונקציה/מחלקה `DummyTqdmFile, tenumerate, _tzip, _tmap` מתוך מד התקדמות (tqdm) (`tqdm/contrib/__init__.py`), המבצעת עיבוד לוגי כחלק מפרויקט קוד פתוח אמיתי.",
    "expectedBehavior": "המימוש צריך להחזיר תוצאה מדויקת ועקבית לכל הקלטים החוקיים במערכת.",
    "reviewTips": []
  },
  "l2_ansible_bug_5": {
    "hebrewTitle": "לוגיקה בקוד אמיתי — ansible (check_required_arguments)",
    "category": "Real-World Logic • אוטומציית תשתיות (Ansible)",
    "summary": "פונקציה/מחלקה `check_required_arguments` מתוך אוטומציית תשתיות (Ansible) (`lib/ansible/module_utils/common/validation.py`), המבצעת עיבוד לוגי כחלק מפרויקט קוד פתוח אמיתי.",
    "expectedBehavior": "המימוש צריך להחזיר תוצאה מדויקת ועקבית לכל הקלטים החוקיים במערכת.",
    "reviewTips": []
  },
  "l2_fastapi_bug_5": {
    "hebrewTitle": "לוגיקה בקוד אמיתי — fastapi (create_cloned_field)",
    "category": "Real-World Logic • שרת API אסינכרוני (FastAPI)",
    "summary": "פונקציה/מחלקה `create_cloned_field` מתוך שרת API אסינכרוני (FastAPI) (`fastapi/utils.py`), המבצעת עיבוד לוגי כחלק מפרויקט קוד פתוח אמיתי.",
    "expectedBehavior": "המימוש צריך להחזיר תוצאה מדויקת ועקבית לכל הקלטים החוקיים במערכת.",
    "reviewTips": []
  },
  "l2_luigi_bug_3": {
    "hebrewTitle": "לוגיקה בקוד אמיתי — luigi (TupleParameter, parse)",
    "category": "Real-World Logic • מנוע Data Pipelines (Luigi)",
    "summary": "פונקציה/מחלקה `TupleParameter, parse` מתוך מנוע Data Pipelines (Luigi) (`luigi/parameter.py`), המבצעת עיבוד לוגי כחלק מפרויקט קוד פתוח אמיתי.",
    "expectedBehavior": "המימוש צריך להחזיר תוצאה מדויקת ועקבית לכל הקלטים החוקיים במערכת.",
    "reviewTips": []
  },
  "l2_sanic_bug_5": {
    "hebrewTitle": "לוגיקה בקוד אמיתי — sanic (log.py)",
    "category": "Real-World Logic • שרת Web אסינכרוני (Sanic)",
    "summary": "פונקציה/מחלקה `log.py` מתוך שרת Web אסינכרוני (Sanic) (`sanic/log.py`), המבצעת עיבוד לוגי כחלק מפרויקט קוד פתוח אמיתי.",
    "expectedBehavior": "המימוש צריך להחזיר תוצאה מדויקת ועקבית לכל הקלטים החוקיים במערכת.",
    "reviewTips": []
  },
  "l3_ansible_bug_2": {
    "hebrewTitle": "הנדסת תוכנה — ansible (__eq__, __ne__, __lt__, __gt__)",
    "category": "Engineering • אוטומציית תשתיות (Ansible)",
    "summary": "מימוש רכיב `__eq__, __ne__, __lt__, __gt__` מתוך אוטומציית תשתיות (Ansible) (`lib/ansible/utils/version.py`), האחראי על לוגיקה תשתיתית/מערכתית בפרויקט.",
    "expectedBehavior": "הפונקציות במודול צריכות לשמור על התנהגות עקבית גם במקרי קצה, קונפיגורציות שונות וחוזה API תקין.",
    "reviewTips": []
  },
  "l3_cookiecutter_bug_2": {
    "hebrewTitle": "הנדסת תוכנה — cookiecutter (find_hook, run_script, run_script_with_context, run_hook)",
    "category": "Engineering • מחולל תבניות פרויקטים (Cookiecutter)",
    "summary": "מימוש רכיב `find_hook, run_script, run_script_with_context, run_hook` מתוך מחולל תבניות פרויקטים (Cookiecutter) (`cookiecutter/hooks.py`), האחראי על לוגיקה תשתיתית/מערכתית בפרויקט.",
    "expectedBehavior": "הפונקציות במודול צריכות לשמור על התנהגות עקבית גם במקרי קצה, קונפיגורציות שונות וחוזה API תקין.",
    "reviewTips": []
  },
  "l3_fastapi_bug_2": {
    "hebrewTitle": "הנדסת תוכנה — fastapi (add_api_websocket_route)",
    "category": "Engineering • שרת API אסינכרוני (FastAPI)",
    "summary": "מימוש רכיב `add_api_websocket_route` מתוך שרת API אסינכרוני (FastAPI) (`fastapi/routing.py`), האחראי על לוגיקה תשתיתית/מערכתית בפרויקט.",
    "expectedBehavior": "הפונקציות במודול צריכות לשמור על התנהגות עקבית גם במקרי קצה, קונפיגורציות שונות וחוזה API תקין.",
    "reviewTips": []
  },
  "l3_httpie_bug_5": {
    "hebrewTitle": "הנדסת תוכנה — httpie (KeyValueType, __init__, __call__)",
    "category": "Engineering • לקוח HTTP ב-CLI (HTTPie)",
    "summary": "מימוש רכיב `KeyValueType, __init__, __call__` מתוך לקוח HTTP ב-CLI (HTTPie) (`httpie/cli.py`), האחראי על לוגיקה תשתיתית/מערכתית בפרויקט.",
    "expectedBehavior": "הפונקציות במודול צריכות לשמור על התנהגות עקבית גם במקרי קצה, קונפיגורציות שונות וחוזה API תקין.",
    "reviewTips": []
  },
  "l3_luigi_bug_2": {
    "hebrewTitle": "הנדסת תוכנה — luigi (__init__, dataflow_executable, args, before_run)",
    "category": "Engineering • מנוע Data Pipelines (Luigi)",
    "summary": "מימוש רכיב `__init__, dataflow_executable, args, before_run` מתוך מנוע Data Pipelines (Luigi) (`luigi/contrib/beam_dataflow.py`), האחראי על לוגיקה תשתיתית/מערכתית בפרויקט.",
    "expectedBehavior": "הפונקציות במודול צריכות לשמור על התנהגות עקבית גם במקרי קצה, קונפיגורציות שונות וחוזה API תקין.",
    "reviewTips": []
  },
  "l3_sanic_bug_3": {
    "hebrewTitle": "הנדסת תוכנה — sanic (app.py)",
    "category": "Engineering • שרת Web אסינכרוני (Sanic)",
    "summary": "מימוש רכיב `app.py` מתוך שרת Web אסינכרוני (Sanic) (`sanic/app.py`), האחראי על לוגיקה תשתיתית/מערכתית בפרויקט.",
    "expectedBehavior": "הפונקציות במודול צריכות לשמור על התנהגות עקבית גם במקרי קצה, קונפיגורציות שונות וחוזה API תקין.",
    "reviewTips": []
  },
  "l3_scrapy_bug_1": {
    "hebrewTitle": "הנדסת תוכנה — scrapy (OffsiteMiddleware, URLWarning, __init__, from_crawler)",
    "category": "Engineering • מנוע Web Crawling (Scrapy)",
    "summary": "מימוש רכיב `OffsiteMiddleware, URLWarning, __init__, from_crawler` מתוך מנוע Web Crawling (Scrapy) (`scrapy/spidermiddlewares/offsite.py`), האחראי על לוגיקה תשתיתית/מערכתית בפרויקט.",
    "expectedBehavior": "הפונקציות במודול צריכות לשמור על התנהגות עקבית גם במקרי קצה, קונפיגורציות שונות וחוזה API תקין.",
    "reviewTips": []
  },
  "l3_thefuck_bug_4": {
    "hebrewTitle": "הנדסת תוכנה — thefuck (_get_aliases)",
    "category": "Engineering • כלי תיקון פקודות CLI (TheFuck)",
    "summary": "מימוש רכיב `_get_aliases` מתוך כלי תיקון פקודות CLI (TheFuck) (`thefuck/shells/fish.py`), האחראי על לוגיקה תשתיתית/מערכתית בפרויקט.",
    "expectedBehavior": "הפונקציות במודול צריכות לשמור על התנהגות עקבית גם במקרי קצה, קונפיגורציות שונות וחוזה API תקין.",
    "reviewTips": []
  },
  "l3_tornado_bug_1": {
    "hebrewTitle": "הנדסת תוכנה — tornado (set_nodelay)",
    "category": "Engineering • שרת אסינכרוני ו-WebSockets (Tornado)",
    "summary": "מימוש רכיב `set_nodelay` מתוך שרת אסינכרוני ו-WebSockets (Tornado) (`tornado/websocket.py`), האחראי על לוגיקה תשתיתית/מערכתית בפרויקט.",
    "expectedBehavior": "הפונקציות במודול צריכות לשמור על התנהגות עקבית גם במקרי קצה, קונפיגורציות שונות וחוזה API תקין.",
    "reviewTips": []
  },
  "l3_tqdm_bug_5": {
    "hebrewTitle": "הנדסת תוכנה — tqdm (_tqdm.py)",
    "category": "Engineering • מד התקדמות (tqdm)",
    "summary": "מימוש רכיב `_tqdm.py` מתוך מד התקדמות (tqdm) (`tqdm/_tqdm.py`), האחראי על לוגיקה תשתיתית/מערכתית בפרויקט.",
    "expectedBehavior": "הפונקציות במודול צריכות לשמור על התנהגות עקבית גם במקרי קצה, קונפיגורציות שונות וחוזה API תקין.",
    "reviewTips": []
  },
  "l3_ansible_bug_4": {
    "hebrewTitle": "הנדסת תוכנה — ansible (_ensure_default_collection, CollectionSearch, _load_collections)",
    "category": "Engineering • אוטומציית תשתיות (Ansible)",
    "summary": "מימוש רכיב `_ensure_default_collection, CollectionSearch, _load_collections` מתוך אוטומציית תשתיות (Ansible) (`lib/ansible/playbook/collectionsearch.py`), האחראי על לוגיקה תשתיתית/מערכתית בפרויקט.",
    "expectedBehavior": "הפונקציות במודול צריכות לשמור על התנהגות עקבית גם במקרי קצה, קונפיגורציות שונות וחוזה API תקין.",
    "reviewTips": []
  },
  "l3_fastapi_bug_9": {
    "hebrewTitle": "הנדסת תוכנה — fastapi (get_body_field)",
    "category": "Engineering • שרת API אסינכרוני (FastAPI)",
    "summary": "מימוש רכיב `get_body_field` מתוך שרת API אסינכרוני (FastAPI) (`fastapi/dependencies/utils.py`), האחראי על לוגיקה תשתיתית/מערכתית בפרויקט.",
    "expectedBehavior": "הפונקציות במודול צריכות לשמור על התנהגות עקבית גם במקרי קצה, קונפיגורציות שונות וחוזה API תקין.",
    "reviewTips": []
  },
  "l3_sanic_bug_4": {
    "hebrewTitle": "הנדסת תוכנה — sanic (url_for)",
    "category": "Engineering • שרת Web אסינכרוני (Sanic)",
    "summary": "מימוש רכיב `url_for` מתוך שרת Web אסינכרוני (Sanic) (`sanic/request.py`), האחראי על לוגיקה תשתיתית/מערכתית בפרויקט.",
    "expectedBehavior": "הפונקציות במודול צריכות לשמור על התנהגות עקבית גם במקרי קצה, קונפיגורציות שונות וחוזה API תקין.",
    "reviewTips": []
  },
  "l3_scrapy_bug_3": {
    "hebrewTitle": "הנדסת תוכנה — scrapy (__init__, from_crawler, _redirect, _redirect_request_using_get)",
    "category": "Engineering • מנוע Web Crawling (Scrapy)",
    "summary": "מימוש רכיב `__init__, from_crawler, _redirect, _redirect_request_using_get` מתוך מנוע Web Crawling (Scrapy) (`scrapy/downloadermiddlewares/redirect.py`), האחראי על לוגיקה תשתיתית/מערכתית בפרויקט.",
    "expectedBehavior": "הפונקציות במודול צריכות לשמור על התנהגות עקבית גם במקרי קצה, קונפיגורציות שונות וחוזה API תקין.",
    "reviewTips": []
  },
  "l3_thefuck_bug_8": {
    "hebrewTitle": "הנדסת תוכנה — thefuck (match, _parse_operations, _get_operations, get_new_command)",
    "category": "Engineering • כלי תיקון פקודות CLI (TheFuck)",
    "summary": "מימוש רכיב `match, _parse_operations, _get_operations, get_new_command` מתוך כלי תיקון פקודות CLI (TheFuck) (`thefuck/rules/dnf_no_such_command.py`), האחראי על לוגיקה תשתיתית/מערכתית בפרויקט.",
    "expectedBehavior": "הפונקציות במודול צריכות לשמור על התנהגות עקבית גם במקרי קצה, קונפיגורציות שונות וחוזה API תקין.",
    "reviewTips": []
  },
  "l4_django_cms_ghsa_vwcw_r26r_22cc": {
    "hebrewTitle": "אבטחת פרודקשן — django-cms (permissions.py)",
    "category": "Security CVE • מערכת ניהול תוכן (django CMS)",
    "summary": "קטע קוד פרודקשן מתוך מערכת ניהול תוכן (django CMS) בקובץ `cms/utils/permissions.py` (רכיב: `get_subordinate_users`), המעבד קלטים חיצוניים או בודק הרשאות גישה.",
    "expectedBehavior": "הרכיב נדרש לטפל בבקשות לגיטימיות תוך שמירה מלאה על גבולות אבטחה והרשאות מול קלט לא מהימן.",
    "reviewTips": []
  },
  "l4_django_cms_ghsa_79vf_xh44_8cpm": {
    "hebrewTitle": "אבטחת פרודקשן — django-cms (placeholderadmin.py)",
    "category": "Security CVE • מערכת ניהול תוכן (django CMS)",
    "summary": "קטע קוד פרודקשן מתוך מערכת ניהול תוכן (django CMS) בקובץ `cms/admin/placeholderadmin.py` (רכיב: `placeholderadmin.py`), המעבד קלטים חיצוניים או בודק הרשאות גישה.",
    "expectedBehavior": "הרכיב נדרש לטפל בבקשות לגיטימיות תוך שמירה מלאה על גבולות אבטחה והרשאות מול קלט לא מהימן.",
    "reviewTips": []
  },
  "l4_pygeoapi_ghsa_6x95_wq6m_qwpf": {
    "hebrewTitle": "אבטחת פרודקשן — pygeoapi (ogr.py)",
    "category": "Security CVE • שרת API גיאוגרפי (pygeoapi)",
    "summary": "קטע קוד פרודקשן מתוך שרת API גיאוגרפי (pygeoapi) בקובץ `pygeoapi/provider/ogr.py` (רכיב: `query`), המעבד קלטים חיצוניים או בודק הרשאות גישה.",
    "expectedBehavior": "הרכיב נדרש לטפל בבקשות לגיטימיות תוך שמירה מלאה על גבולות אבטחה והרשאות מול קלט לא מהימן.",
    "reviewTips": []
  },
  "l4_morgan_ghsa_c57w_9q2x_54pc": {
    "hebrewTitle": "אבטחת פרודקשן — morgan (__init__.py)",
    "category": "Security CVE • שרת חבילות Python (Morgan)",
    "summary": "קטע קוד פרודקשן מתוך שרת חבילות Python (Morgan) בקובץ `morgan/__init__.py` (רכיב: `_process_file, _download_file`), המעבד קלטים חיצוניים או בודק הרשאות גישה.",
    "expectedBehavior": "הרכיב נדרש לטפל בבקשות לגיטימיות תוך שמירה מלאה על גבולות אבטחה והרשאות מול קלט לא מהימן.",
    "reviewTips": []
  },
  "l4_nextcloud_mcp_server_ghsa_x88r_fhx7_52h6": {
    "hebrewTitle": "אבטחת פרודקשן — nextcloud-mcp-server (access.py)",
    "category": "Security CVE • שרת MCP לאינטגרציה (Nextcloud MCP)",
    "summary": "קטע קוד פרודקשן מתוך שרת MCP לאינטגרציה (Nextcloud MCP) בקובץ `nextcloud_mcp_server/api/access.py` (רכיב: `get_user_access, update_user_scopes`), המעבד קלטים חיצוניים או בודק הרשאות גישה.",
    "expectedBehavior": "הרכיב נדרש לטפל בבקשות לגיטימיות תוך שמירה מלאה על גבולות אבטחה והרשאות מול קלט לא מהימן.",
    "reviewTips": []
  },
  "l4_everos_ghsa_grm3_hcqf_hm28": {
    "hebrewTitle": "אבטחת פרודקשן — everos (factory.py)",
    "category": "Security CVE • מערכת ניהול ידע AI (EverOS)",
    "summary": "קטע קוד פרודקשן מתוך מערכת ניהול ידע AI (EverOS) בקובץ `src/everos/component/embedding/factory.py` (רכיב: `build_embedding_provider`), המעבד קלטים חיצוניים או בודק הרשאות גישה.",
    "expectedBehavior": "הרכיב נדרש לטפל בבקשות לגיטימיות תוך שמירה מלאה על גבולות אבטחה והרשאות מול קלט לא מהימן.",
    "reviewTips": []
  },
  "l4_pdm_ghsa_fv38_chg5_6pg2": {
    "hebrewTitle": "אבטחת פרודקשן — pdm (core.py)",
    "category": "Security CVE • מנהל חבילות Python (PDM)",
    "summary": "קטע קוד פרודקשן מתוך מנהל חבילות Python (PDM) בקובץ `src/pdm/project/core.py` (רכיב: `project_config`), המעבד קלטים חיצוניים או בודק הרשאות גישה.",
    "expectedBehavior": "הרכיב נדרש לטפל בבקשות לגיטימיות תוך שמירה מלאה על גבולות אבטחה והרשאות מול קלט לא מהימן.",
    "reviewTips": []
  },
  "l4_agenta_ghsa_96p7_33vc_xgf2": {
    "hebrewTitle": "אבטחת פרודקשן — agenta (utils.py)",
    "category": "Security CVE • פלטפורמת LLMOps (Agenta)",
    "summary": "קטע קוד פרודקשן מתוך פלטפורמת LLMOps (Agenta) בקובץ `api/oss/src/dbs/postgres/tracing/utils.py` (רכיב: `_handle_fts_field`), המעבד קלטים חיצוניים או בודק הרשאות גישה.",
    "expectedBehavior": "הרכיב נדרש לטפל בבקשות לגיטימיות תוך שמירה מלאה על גבולות אבטחה והרשאות מול קלט לא מהימן.",
    "reviewTips": []
  },
  "l4_fickling_ghsa_m6fh_58r7_x697": {
    "hebrewTitle": "אבטחת פרודקשן — fickling (fickle.py)",
    "category": "Security CVE • כלי אבטחת Pickle (Fickling)",
    "summary": "קטע קוד פרודקשן מתוך כלי אבטחת Pickle (Fickling) בקובץ `fickling/fickle.py` (רכיב: `__post_init__`), המעבד קלטים חיצוניים או בודק הרשאות גישה.",
    "expectedBehavior": "הרכיב נדרש לטפל בבקשות לגיטימיות תוך שמירה מלאה על גבולות אבטחה והרשאות מול קלט לא מהימן.",
    "reviewTips": []
  },
  "l4_fickling_ghsa_cffv_grgg_g429": {
    "hebrewTitle": "אבטחת פרודקשן — fickling (ml.py)",
    "category": "Security CVE • כלי אבטחת Pickle (Fickling)",
    "summary": "קטע קוד פרודקשן מתוך כלי אבטחת Pickle (Fickling) בקובץ `fickling/ml.py` (רכיב: `MLAllowlist, __init__, analyze`), המעבד קלטים חיצוניים או בודק הרשאות גישה.",
    "expectedBehavior": "הרכיב נדרש לטפל בבקשות לגיטימיות תוך שמירה מלאה על גבולות אבטחה והרשאות מול קלט לא מהימן.",
    "reviewTips": []
  }
};
