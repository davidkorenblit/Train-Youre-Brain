# ansible: Force collections to be static (#68723)

**Source:** Real-World Open-Source Bug (`ansible/ansible`)  
**File Path:** `lib/ansible/playbook/collectionsearch.py`  
**Track:** Level 2 — Real-World Software Engineering Bug

## Context & PR Background
This code snippet is extracted directly from a real production module in **`ansible`** (`lib/ansible/playbook/collectionsearch.py`) prior to a verified bug-fix commit.

## Code Review Objective
Inspect this code as part of a Pull Request review:
1. Spot the subtle logic, edge-case, state, or API contract bug hidden in the implementation.
2. Avoid false positives on clean surrounding code.
3. Provide a clear explanation of why the bug happens and propose the exact fix.
