#!/usr/bin/env python3
"""
Builds dataset_v2/ (50 real-world ground-truth challenges: 20 L1, 20 L2, 10 L3)
from raw_50_challenges.json fetched from BugsInPy + GitHub Security Advisories.
Every challenge contains:
  - README.md        (context_prompt)
  - buggy.py         (focused ground-truth buggy code snippet)
  - solution.py      (focused ground-truth fixed code snippet)
  - golden_bug.json  (exact local line_number, severity, ground-truth description & diff fix)
  - source_meta.json (provenance: repo, commit SHAs, GHSA/CVE IDs)
"""

import ast
import difflib
import json
import re
from pathlib import Path

SCRATCH = Path(r"C:\Users\david\.gemini\antigravity\brain\f9c5326b-216a-4150-9107-68afeb0c8c44\scratch")
RAW_JSON = SCRATCH / "raw_50_challenges.json"
OUT_ROOT = Path(__file__).resolve().parent.parent / "dataset_v2"

LEVEL_DIRS = {
    1: "Level_1_Real_Logic",
    2: "Level_2_Engineering",
    3: "Level_3_Security_CVEs",
}


def slugify(text: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9]+", "_", text.lower()).strip("_")
    return s[:60]


def find_enclosing_window(lines: list[str], diff_start: int, diff_end: int, max_lines: int = 120):
    """
    Given 0-based diff_start..diff_end in buggy lines, return a clean 0-based slice [start, end)
    centered on the enclosing function/class (via AST if possible) capped cleanly for readability.
    """
    n = len(lines)
    if n <= max_lines:
        return 0, n

    # Try AST to find enclosing function or method
    best_start, best_end = None, None
    try:
        tree = ast.parse("\n".join(lines))
        for node in ast.walk(tree):
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
                ns = getattr(node, "lineno", None)
                ne = getattr(node, "end_lineno", None)
                if ns is None or ne is None:
                    continue
                # 0-based
                s0, e0 = ns - 1, ne
                if s0 <= diff_start and e0 >= diff_end:
                    span = e0 - s0
                    if span <= max_lines:
                        if best_start is None or (e0 - s0) > (best_end - best_start):
                            best_start, best_end = s0, e0
    except SyntaxError:
        pass

    if best_start is not None:
        # Include up to 12 lines of leading context (e.g. class header/imports) if room
        pad_top = min(12, best_start, max(0, (max_lines - (best_end - best_start)) // 2))
        pad_bot = min(10, n - best_end, max(0, max_lines - (best_end - best_start) - pad_top))
        return best_start - pad_top, best_end + pad_bot

    # Fallback: clean line window around diff
    mid = (diff_start + diff_end) // 2
    half = max_lines // 2
    start = max(0, min(diff_start - 20, mid - half))
    end = min(n, max(diff_end + 20, start + max_lines))
    start = max(0, end - max_lines)
    return start, end


def extract_focused_pair(buggy_full: str, fixed_full: str):
    """
    Uses SequenceMatcher to find all changed opcodes, extracts a clean focused window
    from buggy_full, and reconstructs the exact corresponding fixed window.
    Returns (buggy_snippet, fixed_snippet, first_changed_local_line, diff_summary_lines).
    """
    b_lines = buggy_full.replace("\r\n", "\n").splitlines()
    f_lines = fixed_full.replace("\r\n", "\n").splitlines()

    sm = difflib.SequenceMatcher(None, b_lines, f_lines)
    opcodes = sm.get_opcodes()
    changed_ops = [op for op in opcodes if op[0] != "equal"]
    if not changed_ops:
        return None

    # Find span covering the primary cluster of changes
    first_b = changed_ops[0][1]
    last_b = changed_ops[-1][2]
    # If changes are far apart (>90 lines), focus on the first contiguous cluster
    if last_b - first_b > 90:
        cluster_end = first_b
        for tag, i1, i2, j1, j2 in changed_ops:
            if i1 - first_b <= 85:
                cluster_end = max(cluster_end, i2)
        last_b = cluster_end

    win_start, win_end = find_enclosing_window(b_lines, first_b, max(first_b + 1, last_b), max_lines=120)

    # Reconstruct exact fixed window corresponding to b_lines[win_start:win_end]
    fixed_win = []
    first_local_line = None
    removed_preview = []
    added_preview = []

    for tag, i1, i2, j1, j2 in opcodes:
        # Overlap with [win_start, win_end)
        if tag == "equal":
            ov_start = max(i1, win_start)
            ov_end = min(i2, win_end)
            if ov_start < ov_end:
                fixed_win.extend(b_lines[ov_start:ov_end])
        else:
            # Include opcode if it overlaps or sits right inside [win_start, win_end]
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

    return (
        buggy_snippet,
        fixed_snippet,
        first_local_line or 1,
        removed_preview[:5],
        added_preview[:5],
    )


def build_readme(item: dict, title: str, slug: str) -> str:
    level = item["level"]
    project = item["project"]
    repo = item["repo"]
    fpath = item["file_path"]

    if item["source"] == "GHSA":
        sev = (item.get("severity") or "high").upper()
        # Avoid spoiling the exact CWE or vulnerability class in the prompt!
        return f"""# {project}: Production Security PR Audit

**Source:** Real-World Open-Source Production Security Incident  
**Repository:** `{repo}`  
**File Path:** `{fpath}`  
**Category:** Application Security | **Severity:** {sev}

## Context & Incident Background
This pull request snippet comes directly from the open-source Python project **`{project}`** (`{fpath}`). A real **{sev}-severity** security vulnerability was discovered in production in this exact code.

## Code Review Objective
Review this module carefully as a Senior Security Reviewer:
1. Identify the exact vulnerable line(s) and root cause.
2. Explain how an attacker can exploit this flaw in production.
3. Propose a concrete, safe fix that preserves legitimate functionality.
"""
    else:
        level_label = "Level 1 — Real-World Logic & Edge-Case Bug" if level == 1 else "Level 2 — Real-World Software Engineering Bug"
        return f"""# {title}

**Source:** Real-World Open-Source Bug (`{repo}`)  
**File Path:** `{fpath}`  
**Track:** {level_label}

## Context & PR Background
This code snippet is extracted directly from a real production module in **`{project}`** (`{fpath}`) prior to a verified bug-fix commit.

## Code Review Objective
Inspect this code as part of a Pull Request review:
1. Spot the subtle logic, edge-case, state, or API contract bug hidden in the implementation.
2. Avoid false positives on clean surrounding code.
3. Provide a clear explanation of why the bug happens and propose the exact fix.
"""


def build_golden_bug(item: dict, local_line: int, removed: list[str], added: list[str]) -> dict:
    level = item["level"]
    if item["source"] == "GHSA":
        sev_map = {"critical": "Critical", "high": "High", "medium": "Medium", "low": "Low"}
        severity = sev_map.get((item.get("severity") or "high").lower(), "High")
        cwes = ", ".join(item.get("cwes") or [])
        summary = (item.get("summary") or item.get("commit_msg") or "Security vulnerability").strip()
        bug_desc = f"[{item.get('ghsa_id')}{' / ' + cwes if cwes else ''}] {summary}."
    else:
        severity = "Medium" if level == 1 else "High"
        cmsg = re.sub(r"^:[a-z_]+:\s*", "", (item.get("commit_msg") or f"Real bug in {item['project']}:{item['file_path']}").strip())
        bug_desc = f"Real-world bug in {item['project']} ({item['file_path']}): {cmsg}."

    rem_str = " | ".join(removed[:3]) if removed else "(missing logic/check)"
    add_str = " | ".join(added[:3]) if added else "(removed faulty statement)"
    suggested_fix = f"Ground-truth fix from commit {item['fixed_commit'][:8]}: replace `{rem_str}` with `{add_str}`."

    return {
        "line_number": local_line,
        "severity": severity,
        "bug_description": bug_desc,
        "suggested_fix": suggested_fix,
    }


def main():
    raw = json.loads(RAW_JSON.read_text(encoding="utf-8-sig"))
    OUT_ROOT.mkdir(parents=True, exist_ok=True)

    counts = {1: 0, 2: 0, 3: 0}
    manifest = []

    for level_key, level_num in [("level_1", 1), ("level_2", 2), ("level_3", 3)]:
        level_dir = OUT_ROOT / LEVEL_DIRS[level_num]
        level_dir.mkdir(parents=True, exist_ok=True)

        for idx, item in enumerate(raw[level_key], start=1):
            pair = extract_focused_pair(item["buggy_code"], item["fixed_code"])
            if not pair:
                print(f"[WARN] Skipping L{level_num} #{idx} ({item['project']}): empty diff")
                continue

            buggy_snip, fixed_snip, local_line, removed, added = pair

            if item["source"] == "GHSA":
                # Keep challenge title spoiler-free (no CWE/attack name in title)
                fname = Path(item["file_path"]).name
                title = f"{item['project']}: Security Audit ({fname})"
                slug = slugify(f"l3_{item['project']}_{item.get('ghsa_id', idx)}")
            else:
                cmsg = (item.get("commit_msg") or "").strip()
                clean_msg = re.sub(r"^:[a-z_]+:\s*", "", cmsg)
                title = f"{item['project']}: {clean_msg[:85]}" if clean_msg else f"{item['project']} Bug #{item['bug_id']}"
                slug = slugify(f"l{level_num}_{item['project']}_bug_{item['bug_id']}")

            cdir = level_dir / slug
            cdir.mkdir(parents=True, exist_ok=True)

            readme = build_readme(item, title, slug)
            golden = build_golden_bug(item, local_line, removed, added)
            meta = {
                "title": title,
                "slug": slug,
                "level": level_num,
                "language": "python",
                "source": item["source"],
                "repo": item["repo"],
                "file_path": item["file_path"],
                "buggy_commit": item["buggy_commit"],
                "fixed_commit": item["fixed_commit"],
                "ghsa_id": item.get("ghsa_id"),
                "cve_id": item.get("cve_id"),
                "cwes": item.get("cwes"),
                "buggy_lines": len(buggy_snip.splitlines()),
                "fixed_lines": len(fixed_snip.splitlines()),
            }

            (cdir / "README.md").write_text(readme, encoding="utf-8")
            (cdir / "buggy.py").write_text(buggy_snip, encoding="utf-8")
            (cdir / "solution.py").write_text(fixed_snip, encoding="utf-8")
            (cdir / "golden_bug.json").write_text(json.dumps(golden, indent=2, ensure_ascii=False), encoding="utf-8")
            (cdir / "source_meta.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False), encoding="utf-8")

            counts[level_num] += 1
            manifest.append(meta)

    (OUT_ROOT / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"BUILT dataset_v2 successfully! Counts: L1={counts[1]}, L2={counts[2]}, L3={counts[3]}, TOTAL={sum(counts.values())}")


if __name__ == "__main__":
    main()
