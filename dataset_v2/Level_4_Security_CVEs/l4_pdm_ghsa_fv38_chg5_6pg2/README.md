# pdm: Security Audit (core.py)

**Repository:** `pdm-project/pdm`  
**File Path:** `src/pdm/project/core.py`  
**Symbols in Scope:** `project_config`  
**Difficulty:** Level 4 — Production Security (HIGH)

## Context
This code is taken from the open-source Python project **`pdm`**. It handles external/untrusted inputs or access-control logic in production.

## Review Task
Inspect the implementation, identify the production security flaw, explain its impact, and propose a safe fix.
