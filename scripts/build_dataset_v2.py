#!/usr/bin/env python3
"""
Builds dataset_v2/ — 60 clean, 100% Python, 100% Ground-Truth challenges across 4 Levels:
  - Level 1 (20): Fundamentals / Easy from jkoppel/QuixBugs (10-40 line algorithms, 1-line bug)
  - Level 2 (15): Clean Real-World Logic from BugsInPy (filtered: no CLI boilerplate)
  - Level 3 (15): Clean Software Engineering from BugsInPy (filtered: no CLI boilerplate)
  - Level 4 (10): Production Security CVEs from GitHub Security Advisories (GHSA)

Every README.md gives clear, helpful context & input/output specification with ZERO hints or spoilers.
"""

import ast
import difflib
import json
import re
import shutil
from pathlib import Path

SCRATCH = Path(r"C:\Users\david\.gemini\antigravity\brain\f9c5326b-216a-4150-9107-68afeb0c8c44\scratch")
QUIXBUGS_DIR = SCRATCH / "QuixBugs"
RAW_JSON = SCRATCH / "raw_50_challenges.json"
OUT_ROOT = Path(__file__).resolve().parent.parent / "dataset_v2"

LEVEL_DIRS = {
    1: "Level_1_Fundamentals_QuixBugs",
    2: "Level_2_Real_Logic",
    3: "Level_3_Engineering",
    4: "Level_4_Security_CVEs",
}

# 20 curated classic QuixBugs algorithms with clear, helpful, zero-hint EN specs
QUIXBUGS_SPECS = {
    "find_first_in_sorted": {
        "title": "Binary Search: First Occurrence in Sorted Array",
        "en_summary": "Given a sorted list of integers `arr` and a target integer `x`, return the lowest index where `x` appears in `arr`, or `-1` if `x` is not present.",
        "en_example": "find_first_in_sorted([3, 4, 5, 5, 5, 5, 6], 5) -> 2\nfind_first_in_sorted([3, 4, 5, 6], 7) -> -1",
    },
    "find_in_sorted": {
        "title": "Binary Search in Sorted Array",
        "en_summary": "Given a sorted list of integers `arr` and a target integer `x`, locate and return an index where `arr[i] == x`, or `-1` if `x` is absent.",
        "en_example": "find_in_sorted([1, 2, 3, 4, 6, 7, 8], 4) -> 3\nfind_in_sorted([1, 2, 3, 4], 5) -> -1",
    },
    "quicksort": {
        "title": "Quicksort Implementation",
        "en_summary": "Sort a list of comparable elements `arr` in ascending order using the Quicksort divide-and-conquer algorithm and return the new sorted list.",
        "en_example": "quicksort([3, 1, 4, 1, 5, 9, 2]) -> [1, 1, 2, 3, 4, 5, 9]",
    },
    "mergesort": {
        "title": "Merge Sort Implementation",
        "en_summary": "Sort a list of integers `arr` in ascending order using recursive Merge Sort and return the sorted list.",
        "en_example": "mergesort([4, 2, 7, 1, 3]) -> [1, 2, 3, 4, 7]",
    },
    "bucketsort": {
        "title": "Bucket Sort for Bounded Integers",
        "en_summary": "Sort a list `arr` of integers in the range `[0, k - 1]` in ascending order using `k` counting buckets.",
        "en_example": "bucketsort([3, 1, 2, 1, 0], 4) -> [0, 1, 1, 2, 3]",
    },
    "gcd": {
        "title": "Greatest Common Divisor (Euclidean Algorithm)",
        "en_summary": "Compute and return the greatest common divisor (GCD) of two non-negative integers `a` and `b`.",
        "en_example": "gcd(13, 13) -> 13\ngcd(37, 600) -> 1\ngcd(20, 100) -> 20",
    },
    "bitcount": {
        "title": "Count Set Bits (Hamming Weight)",
        "en_summary": "Given a non-negative integer `n`, return the number of `1`-bits in its binary representation.",
        "en_example": "bitcount(127) -> 7\nbitcount(128) -> 1\nbitcount(0) -> 0",
    },
    "flatten": {
        "title": "Flatten Nested Lists",
        "en_summary": "Recursively flatten an arbitrarily nested list structure `arr` into a single flat sequence of non-list elements.",
        "en_example": "list(flatten([[1, [], [2, 3]], [[4]], 5])) -> [1, 2, 3, 4, 5]",
    },
    "pascal": {
        "title": "Pascal's Triangle Generator",
        "en_summary": "Generate the first `n` rows of Pascal's Triangle as a list of lists of integers.",
        "en_example": "pascal(4) -> [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1]]",
    },
    "powerset": {
        "title": "Generate Power Set of a List",
        "en_summary": "Given a list of unique elements `arr`, return a list containing all possible subsets (the power set) of `arr`.",
        "en_example": "powerset([1, 2]) -> [[], [2], [1], [1, 2]]",
    },
    "subsequences": {
        "title": "Generate Strictly Increasing Subsequences",
        "en_summary": "Return all strictly increasing lists of length `k` chosen from integers in the half-open range `[a, b)`.",
        "en_example": "subsequences(1, 5, 3) -> [[1, 2, 3], [1, 2, 4], [1, 3, 4], [2, 3, 4]]",
    },
    "sqrt": {
        "title": "Newton-Raphson Square Root Approximation",
        "en_summary": "Approximate the square root of a positive number `x` within tolerance `epsilon` using Newton's iterative method.",
        "en_example": "sqrt(2, 0.01) -> ~1.4167 (within 0.01 of 1.4142)",
    },
    "is_valid_parenthesization": {
        "title": "Valid Parentheses Checker",
        "en_summary": "Given a string `parens` containing only `(` and `)` characters, return `True` if the parentheses are properly balanced and nested, otherwise `False`.",
        "en_example": "is_valid_parenthesization('((()()))()') -> True\nis_valid_parenthesization('((') -> False",
    },
    "max_sublist_sum": {
        "title": "Maximum Contiguous Subarray Sum (Kadane)",
        "en_summary": "Given a list of integers `arr` (which may include negative values), return the maximum sum of any contiguous sublist.",
        "en_example": "max_sublist_sum([4, -5, 2, 1, -1, 3]) -> 5",
    },
    "knapsack": {
        "title": "0/1 Knapsack Dynamic Programming",
        "en_summary": "Given a maximum weight `capacity` and a list of `(weight, value)` pairs `items`, return the maximum total value achievable without exceeding `capacity`.",
        "en_example": "knapsack(100, [[60, 10], [50, 8], [20, 4], [20, 4], [8, 3], [3, 2]]) -> 19",
    },
    "levenshtein": {
        "title": "Levenshtein Edit Distance",
        "en_summary": "Compute the minimum number of single-character edits (insertions, deletions, or substitutions) required to transform string `source` into string `target`.",
        "en_example": "levenshtein('electron', 'neutron') -> 3",
    },
    "lis": {
        "title": "Longest Increasing Subsequence Length",
        "en_summary": "Given a list of unique integers `arr`, return the length of the longest strictly increasing subsequence.",
        "en_example": "lis([4, 1, 5, 3, 7, 6, 2]) -> 3",
    },
    "lcs_length": {
        "title": "Longest Common Substring Length",
        "en_summary": "Given two strings `s` and `t`, return the length of the longest contiguous substring common to both strings.",
        "en_example": "lcs_length('witch', 'sandwich') -> 2\nlcs_length('meow', 'homeowner') -> 4",
    },
    "rpn_eval": {
        "title": "Reverse Polish Notation (RPN) Evaluator",
        "en_summary": "Evaluate an arithmetic expression given as a list of `tokens` (numbers and operators `+`, `-`, `*`, `/`) in Reverse Polish Notation and return the numeric result.",
        "en_example": "rpn_eval([3.0, 5.0, '+', 2.0, '/']) -> 4.0\nrpn_eval([5.0, 1.0, '-']) -> 4.0",
    },
    "sieve": {
        "title": "Sieve of Eratosthenes Prime Generator",
        "en_summary": "Given an integer `max`, return a list of all prime numbers less than or equal to `max`.",
        "en_example": "sieve(10) -> [2, 3, 5, 7]",
    },
}

# Reject noisy CLI boilerplate or Python-2-only snippets from BugsInPy
SKIP_SLUGS_BUGSINPY = {
    "black#3",          # 70 lines of @click.option CLI boilerplate
    "black#9",          # Python 2 print statement syntax
    "cookiecutter#3",   # click CLI boilerplate
    "black#1",          # very long click wrapper
    "black#4",          # deeply internal black formatting state
    "black#5",          # deeply internal black formatting state
    "ansible#7",        # deeply nested network vendor config
}


def slugify(text: str) -> str:
    return re.sub(r"[^a-zA-Z0-9]+", "_", text.lower()).strip("_")[:60]


def strip_quixbugs_footer_docstring(code: str) -> str:
    """Removes QuixBugs trailing specification docstring comments so code is pure Python."""
    # QuixBugs puts a big triple-quoted spec at the bottom of files
    cleaned = re.sub(r'\n*"""[\s\S]*?"""\s*$', "\n", code.replace("\r\n", "\n"))
    return cleaned.strip() + "\n"


def find_enclosing_window(lines: list[str], diff_start: int, diff_end: int, max_lines: int = 95):
    n = len(lines)
    if n <= max_lines:
        return 0, n

    best_start, best_end = None, None
    try:
        tree = ast.parse("\n".join(lines))
        for node in ast.walk(tree):
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
                ns = getattr(node, "lineno", None)
                ne = getattr(node, "end_lineno", None)
                if ns is None or ne is None:
                    continue
                s0, e0 = ns - 1, ne
                if s0 <= diff_start and e0 >= diff_end:
                    if (e0 - s0) <= max_lines:
                        if best_start is None or (e0 - s0) > (best_end - best_start):
                            best_start, best_end = s0, e0
    except SyntaxError:
        pass

    if best_start is not None:
        return best_start, best_end

    mid = (diff_start + diff_end) // 2
    half = max_lines // 2
    start = max(0, min(diff_start - 15, mid - half))
    end = min(n, max(diff_end + 15, start + max_lines))
    start = max(0, end - max_lines)
    return start, end


def extract_focused_pair(buggy_full: str, fixed_full: str, max_lines: int = 95):
    b_lines = buggy_full.replace("\r\n", "\n").splitlines()
    f_lines = fixed_full.replace("\r\n", "\n").splitlines()

    sm = difflib.SequenceMatcher(None, b_lines, f_lines)
    opcodes = sm.get_opcodes()
    changed_ops = [op for op in opcodes if op[0] != "equal"]
    if not changed_ops:
        return None

    first_b = changed_ops[0][1]
    last_b = changed_ops[-1][2]
    if last_b - first_b > 75:
        cluster_end = first_b
        for tag, i1, i2, j1, j2 in changed_ops:
            if i1 - first_b <= 70:
                cluster_end = max(cluster_end, i2)
        last_b = cluster_end

    win_start, win_end = find_enclosing_window(b_lines, first_b, max(first_b + 1, last_b), max_lines=max_lines)

    fixed_win = []
    first_local_line = None
    removed_preview = []
    added_preview = []

    for tag, i1, i2, j1, j2 in opcodes:
        if tag == "equal":
            ov_start = max(i1, win_start)
            ov_end = min(i2, win_end)
            if ov_start < ov_end:
                fixed_win.extend(b_lines[ov_start:ov_end])
        else:
            if i2 >= win_start and i1 <= win_end:
                if first_local_line is None:
                    first_local_line = max(1, (i1 - win_start) + 1)
                fixed_win.extend(f_lines[j1:j2])
                for l in b_lines[i1:i2]:
                    if l.strip():
                        removed_preview.append(l.strip())
                for l in f_lines[j1:j2]:
                    if l.strip():
                        added_preview.append(l.strip())

    buggy_snippet = "\n".join(b_lines[win_start:win_end]) + "\n"
    fixed_snippet = "\n".join(fixed_win) + "\n"
    if buggy_snippet == fixed_snippet:
        return None
    return buggy_snippet, fixed_snippet, first_local_line or 1, removed_preview[:5], added_preview[:5]


def extract_symbol_names(code: str) -> list[str]:
    names = []
    try:
        tree = ast.parse(code)
        for node in ast.walk(tree):
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
                names.append(node.name)
    except SyntaxError:
        for m in re.finditer(r"^\s*(?:async\s+)?def\s+([a-zA-Z_]\w*)", code, re.M):
            names.append(m.group(1))
    return list(dict.fromkeys(names))[:4]


def main():
    if OUT_ROOT.exists():
        shutil.rmtree(OUT_ROOT)
    OUT_ROOT.mkdir(parents=True, exist_ok=True)

    counts = {1: 0, 2: 0, 3: 0, 4: 0}
    manifest = []

    # -------------------------------------------------------------------------
    # LEVEL 1: 20 Fundamentals / Easy from QuixBugs (100% Python, 1-line bugs)
    # -------------------------------------------------------------------------
    l1_dir = OUT_ROOT / LEVEL_DIRS[1]
    l1_dir.mkdir(parents=True, exist_ok=True)

    for prog_name, spec in QUIXBUGS_SPECS.items():
        b_path = QUIXBUGS_DIR / "python_programs" / f"{prog_name}.py"
        f_path = QUIXBUGS_DIR / "correct_python_programs" / f"{prog_name}.py"
        if not b_path.exists() or not f_path.exists():
            print(f"[WARN] Missing QuixBugs file: {prog_name}")
            continue

        buggy_code = strip_quixbugs_footer_docstring(b_path.read_text(encoding="utf-8"))
        fixed_code = strip_quixbugs_footer_docstring(f_path.read_text(encoding="utf-8"))
        pair = extract_focused_pair(buggy_code, fixed_code, max_lines=60)
        if not pair:
            continue
        buggy_snip, fixed_snip, local_line, removed, added = pair

        slug = f"l1_quix_{prog_name}"
        cdir = l1_dir / slug
        cdir.mkdir(parents=True, exist_ok=True)

        readme = f"""# {spec['title']}

**Source:** QuixBugs Verified Python Benchmark (`{prog_name}.py`)  
**Difficulty:** Level 1 — Fundamentals

## Function Specification
{spec['en_summary']}

## Expected Behavior (Examples)
```python
{spec['en_example']}
```

## Review Task
Read the implementation carefully, identify the single-line defect, and propose a clean fix.
"""
        rem_str = " | ".join(removed[:2]) if removed else "(missing logic)"
        add_str = " | ".join(added[:2]) if added else "(removed line)"
        golden = {
            "line_number": local_line,
            "severity": "Medium",
            "bug_description": f"Classic algorithmic defect in `{prog_name}` on line {local_line}: `{rem_str}` produces incorrect output.",
            "suggested_fix": f"Ground-truth QuixBugs fix: replace `{rem_str}` with `{add_str}`.",
        }
        meta = {
            "title": spec["title"],
            "slug": slug,
            "level": 1,
            "language": "python",
            "source": "QuixBugs",
            "repo": "jkoppel/QuixBugs",
            "file_path": f"python_programs/{prog_name}.py",
            "buggy_commit": "QuixBugs-master",
            "fixed_commit": "QuixBugs-correct",
            "symbols": [prog_name],
            "buggy_lines": len(buggy_snip.splitlines()),
            "fixed_lines": len(fixed_snip.splitlines()),
        }

        (cdir / "README.md").write_text(readme, encoding="utf-8")
        (cdir / "buggy.py").write_text(buggy_snip, encoding="utf-8")
        (cdir / "solution.py").write_text(fixed_snip, encoding="utf-8")
        (cdir / "golden_bug.json").write_text(json.dumps(golden, indent=2, ensure_ascii=False), encoding="utf-8")
        (cdir / "source_meta.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False), encoding="utf-8")
        counts[1] += 1
        manifest.append(meta)

    # -------------------------------------------------------------------------
    # LEVEL 2 (15) & LEVEL 3 (15): Clean BugsInPy (no CLI boilerplate)
    # LEVEL 4 (10): Production Security CVEs (GHSA)
    # -------------------------------------------------------------------------
    raw = json.loads(RAW_JSON.read_text(encoding="utf-8-sig"))

    for raw_key, target_level, limit in [("level_1", 2, 15), ("level_2", 3, 15), ("level_3", 4, 10)]:
        level_dir = OUT_ROOT / LEVEL_DIRS[target_level]
        level_dir.mkdir(parents=True, exist_ok=True)

        for idx, item in enumerate(raw[raw_key], start=1):
            if counts[target_level] >= limit:
                break
            proj_key = f"{item['project']}#{item.get('bug_id', '')}"
            if proj_key in SKIP_SLUGS_BUGSINPY:
                continue

            pair = extract_focused_pair(item["buggy_code"], item["fixed_code"], max_lines=95)
            if not pair:
                continue
            buggy_snip, fixed_snip, local_line, removed, added = pair

            # Reject snippets dominated by @click.option boilerplate
            if buggy_snip.count("@click.option") >= 2:
                continue

            symbols = extract_symbol_names(buggy_snip)
            sym_str = ", ".join(f"`{s}`" for s in symbols) if symbols else f"`{Path(item['file_path']).name}`"

            if item["source"] == "GHSA":
                fname = Path(item["file_path"]).name
                title = f"{item['project']}: Security Audit ({fname})"
                slug = slugify(f"l4_{item['project']}_{item.get('ghsa_id', idx)}")
                sev = (item.get("severity") or "high").upper()
                readme = f"""# {title}

**Repository:** `{item['repo']}`  
**File Path:** `{item['file_path']}`  
**Symbols in Scope:** {sym_str}  
**Difficulty:** Level 4 — Production Security ({sev})

## Context
This code is taken from the open-source Python project **`{item['project']}`**. It handles external/untrusted inputs or access-control logic in production.

## Review Task
Inspect the implementation, identify the production security flaw, explain its impact, and propose a safe fix.
"""
                sev_map = {"critical": "Critical", "high": "High", "medium": "Medium", "low": "Low"}
                cwes = ", ".join(item.get("cwes") or [])
                summary = (item.get("summary") or item.get("commit_msg") or "Security vulnerability").strip()
                bug_desc = f"[{item.get('ghsa_id')}{' / ' + cwes if cwes else ''}] {summary}."
                severity = sev_map.get((item.get("severity") or "high").lower(), "High")
            else:
                fname = Path(item["file_path"]).name
                cmsg = re.sub(r"^:[a-z_]+:\s*", "", (item.get("commit_msg") or "").strip())
                title = f"{item['project']}: {fname} ({symbols[0] if symbols else 'module'})"
                slug = slugify(f"l{target_level}_{item['project']}_bug_{item['bug_id']}")
                lvl_name = "Level 2 — Real-World Logic" if target_level == 2 else "Level 3 — Software Engineering"
                readme = f"""# {title}

**Repository:** `{item['repo']}`  
**File Path:** `{item['file_path']}`  
**Symbols in Scope:** {sym_str}  
**Difficulty:** {lvl_name}

## Context
This Python module snippet comes from a real production component in **`{item['project']}`** (`{item['file_path']}`).

## Review Task
Review the logic and behavior of {sym_str}, identify the real-world bug that breaks expected behavior, and propose a targeted fix.
"""
                severity = "Medium" if target_level == 2 else "High"
                bug_desc = f"Real-world bug in {item['project']} ({item['file_path']}): {cmsg}."

            rem_str = " | ".join(removed[:3]) if removed else "(missing logic/check)"
            add_str = " | ".join(added[:3]) if added else "(removed faulty statement)"
            golden = {
                "line_number": local_line,
                "severity": severity,
                "bug_description": bug_desc,
                "suggested_fix": f"Ground-truth fix from commit {item['fixed_commit'][:8]}: replace `{rem_str}` with `{add_str}`.",
            }
            meta = {
                "title": title,
                "slug": slug,
                "level": target_level,
                "language": "python",
                "source": item["source"],
                "repo": item["repo"],
                "file_path": item["file_path"],
                "buggy_commit": item["buggy_commit"],
                "fixed_commit": item["fixed_commit"],
                "ghsa_id": item.get("ghsa_id"),
                "cve_id": item.get("cve_id"),
                "cwes": item.get("cwes"),
                "symbols": symbols,
                "buggy_lines": len(buggy_snip.splitlines()),
                "fixed_lines": len(fixed_snip.splitlines()),
            }

            cdir = level_dir / slug
            cdir.mkdir(parents=True, exist_ok=True)
            (cdir / "README.md").write_text(readme, encoding="utf-8")
            (cdir / "buggy.py").write_text(buggy_snip, encoding="utf-8")
            (cdir / "solution.py").write_text(fixed_snip, encoding="utf-8")
            (cdir / "golden_bug.json").write_text(json.dumps(golden, indent=2, ensure_ascii=False), encoding="utf-8")
            (cdir / "source_meta.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False), encoding="utf-8")
            counts[target_level] += 1
            manifest.append(meta)

    (OUT_ROOT / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"BUILT clean 4-level dataset_v2! Counts: L1={counts[1]}, L2={counts[2]}, L3={counts[3]}, L4={counts[4]}, TOTAL={sum(counts.values())}")


if __name__ == "__main__":
    main()
