# fastapi: use media_type from Body params for OpenAPI requestBody

**Source:** Real-World Open-Source Bug (`tiangolo/fastapi`)  
**File Path:** `fastapi/dependencies/utils.py`  
**Track:** Level 2 — Real-World Software Engineering Bug

## Context & PR Background
This code snippet is extracted directly from a real production module in **`fastapi`** (`fastapi/dependencies/utils.py`) prior to a verified bug-fix commit.

## Code Review Objective
Inspect this code as part of a Pull Request review:
1. Spot the subtle logic, edge-case, state, or API contract bug hidden in the implementation.
2. Avoid false positives on clean surrounding code.
3. Provide a clear explanation of why the bug happens and propose the exact fix.
