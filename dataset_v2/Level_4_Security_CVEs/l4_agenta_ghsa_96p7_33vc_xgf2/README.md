# agenta: Security Audit (utils.py)

**Repository:** `Agenta-AI/agenta`  
**File Path:** `api/oss/src/dbs/postgres/tracing/utils.py`  
**Symbols in Scope:** `_handle_fts_field`  
**Difficulty:** Level 4 — Production Security (HIGH)

## Context
This code is taken from the open-source Python project **`agenta`**. It handles external/untrusted inputs or access-control logic in production.

## Review Task
Inspect the implementation, identify the production security flaw, explain its impact, and propose a safe fix.
