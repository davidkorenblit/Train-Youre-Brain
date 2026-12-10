# django-cms: Security Audit (permissions.py)

**Repository:** `django-cms/django-cms`  
**File Path:** `cms/utils/permissions.py`  
**Symbols in Scope:** `get_subordinate_users`  
**Difficulty:** Level 4 — Production Security (HIGH)

## Context
This code is taken from the open-source Python project **`django-cms`**. It handles external/untrusted inputs or access-control logic in production.

## Review Task
Inspect the implementation, identify the production security flaw, explain its impact, and propose a safe fix.
