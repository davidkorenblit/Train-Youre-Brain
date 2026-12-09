# fastapi: Fix declaring a single parameter per name (#994)

**Source:** Real-World Open-Source Bug (`tiangolo/fastapi`)  
**File Path:** `fastapi/openapi/utils.py`  
**Track:** Level 1 — Real-World Logic & Edge-Case Bug

## Context & PR Background
This code snippet is extracted directly from a real production module in **`fastapi`** (`fastapi/openapi/utils.py`) prior to a verified bug-fix commit.

## Code Review Objective
Inspect this code as part of a Pull Request review:
1. Spot the subtle logic, edge-case, state, or API contract bug hidden in the implementation.
2. Avoid false positives on clean surrounding code.
3. Provide a clear explanation of why the bug happens and propose the exact fix.
