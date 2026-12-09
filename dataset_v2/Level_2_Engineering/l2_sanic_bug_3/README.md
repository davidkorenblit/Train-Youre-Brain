# sanic: Fix #1788 incorrect url_for for routes with hosts, added

**Source:** Real-World Open-Source Bug (`huge-success/sanic`)  
**File Path:** `sanic/app.py`  
**Track:** Level 2 — Real-World Software Engineering Bug

## Context & PR Background
This code snippet is extracted directly from a real production module in **`sanic`** (`sanic/app.py`) prior to a verified bug-fix commit.

## Code Review Objective
Inspect this code as part of a Pull Request review:
1. Spot the subtle logic, edge-case, state, or API contract bug hidden in the implementation.
2. Avoid false positives on clean surrounding code.
3. Provide a clear explanation of why the bug happens and propose the exact fix.
