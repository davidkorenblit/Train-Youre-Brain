# AGENTS.md — CodeReview Arena Engineering & Design Guidelines

This file defines the mandatory architecture, UI/UX design principles, content standards, testing methodology, and sprint workflow for all AI agents and contributors working on **CodeReview Arena (Train-Youre-Brain)**.

---

## 1. Architecture & Stack

- **Frontend:** React 18 + Vite + TypeScript + Monaco (`@monaco-editor/react` `DiffEditor`), hosted on **GitHub Pages** (`/Train-Youre-Brain/`) using **Hash-based Routing** (`#/`, `#/report/:id`, `#/admin`, `#/recruiter`, `#/assess/:token`).
- **Backend Edge API:** Cloudflare Workers + Hono (TypeScript) in `backend/`, auto-deployed on every push to `main` via Cloudflare Git Integration.
- **Database & Auth:** Supabase PostgreSQL + **GitHub OAuth only** (no Google OAuth).
- **AI Evaluation Engine:** Google Gemini (`ai_judge.ts` + `ai_followup.ts`) with strict JSON Schema output and 5-layer prompt-injection defense.

---

## 2. UI / UX Design System (Anti-AI-Slop Rules)

When designing or modifying any UI component or stylesheet (`frontend/src/`), follow these strict rules:

1. **Aesthetic Direction:** **Linear Minimal Dark** (Hub, Tracks, Admin, Scorecards) + **GitHub PR Native** (Code Review Workspace).
2. **Color Palette — Neutral Graphite Only:**
   - Use true neutral dark zinc/graphite surfaces (`#09090b` root, `#111113` surface, `#18181b` elevated, `1px solid rgba(255,255,255,0.08)` hairlines).
   - **FORBIDDEN:** Generic blue-slate gradients (`#070b14` / `#141e34`), neon glow shadows, and full-card traffic-light color fills.
   - **Single Accent Discipline:** Use one restrained primary accent for active states/CTAs. Difficulty and status colors (green/amber/red) may appear **only** as compact `6px` status dots, subtle borders, or small muted badges — never loud card backgrounds.
3. **Layout — Tables & Clean Lists over "Card-ception":**
   - Avoid nesting cards inside cards.
   - Prefer dense, scannable **PR table/list rows** (Status • PR Title • Repo/File • Level • Score) with flat top filters in the Hub.
   - Maximize code/diff editor real estate in the Workspace.
4. **Zero UI Emojis:**
   - Do **not** use emojis (`🧠`, `🚀`, `🎯`, `🟢`, `🟡`, `🔴`, `💡`, etc.) in headings, buttons, badges, or navigation.
   - Use crisp, uniform `1.5px`-stroke monochrome SVG icons (e.g., `lucide-react` or inline clean SVGs).
5. **Typography & RTL/LTR Hygiene:**
   - Hebrew UI copy renders strictly `dir="rtl"` (`Heebo` / system sans).
   - Code, file paths, PR slugs, commit SHAs, and numeric metrics render strictly `dir="ltr"` in monospace (`Fira Code` / `JetBrains Mono`).
6. **Modern Web Standards:**
   - Always consult the `modern-web-guidance` skill before writing non-trivial HTML/CSS/client-side JS (dialogs, popovers, tables, accessibility, focus states, scrollbars).

---

## 3. Dataset & Ground-Truth Content Policy

1. **Zero AI-Hallucinated Bugs:**
   - Every challenge in the database MUST originate from verified ground-truth sources (`BugsInPy`, GitHub Security Advisories / GHSA, or real open-source bug-fix commits) with real pre-fix (`buggy.py`) and post-fix (`solution.py`) code and exact local `line_number`.
2. **Spoiler-Free Prompts:**
   - Never reveal CWE IDs, exact vulnerability names (e.g., "SQL Injection", "Path Traversal"), or code fixes in `README.md` or Hebrew summaries (`frontend/src/data/challengeSummariesV2.ts`). Keep ground-truth details exclusively in `golden_bug.json` and `source_meta.json`.
3. **Strict Visibility Isolation:**
   - Public endpoints (`GET /api/challenges`, `GET /api/challenges/:id`) MUST enforce `is_active = true` and `visibility = 'public'`, and MUST NEVER return `fixed_code` or `golden_bugs` before submission.

---

## 4. Sprint & Delivery Methodology

1. **Short, Atomic Sprints:**
   - Break work into small, focused sprints with concrete deliverables.
   - Complete, verify, commit, and push to `main` at the end of **each sprint** (never batch multiple unverified sprints into one giant commit).
2. **Database Migrations:**
   - All SQL migrations (`scripts/migration_*.sql`) MUST be idempotent (`IF NOT EXISTS`) and 100% backward-compatible with existing data and foreign keys.
3. **Post-Sprint Code Inspection Map (Mandatory):**
   - After completing a sprint, always provide the user with a concise **Code Inspection Map** listing:
     - Exact files and line ranges to physically inspect.
     - Specific edge cases and potential bug hotspots introduced or touched in that sprint.
4. **Git Hygiene:**
   - Stage only intentional source/script/doc files. Never commit `.env`, scratch files, or temporary test images/HTML.

---

## 5. Mandatory Testing & Verification Standards

Every sprint MUST include **automated unit tests** covering new or modified logic before committing and pushing:

1. **Dataset / Python Scripts:**
   ```bash
   python -m unittest scripts/test_dataset_v2.py -v
   ```
2. **Backend TypeScript & Unit Tests (`backend/tests/sprint*_unit.test.ts`):**
   ```bash
   cd backend
   npx tsc --noEmit
   # Bundle & execute unit tests via Node's built-in test runner (node:test)
   ```
3. **Frontend TypeScript & Production Build:**
   ```bash
   cd frontend
   npm run build
   ```
4. **Non-Negotiable Security & Correctness Invariants:**
   - **AI Judge Defense-in-Depth:** Preserve all 5 defense layers (System Instruction separation, random UUID Nonce Sandboxing, `SUSPICIOUS_PATTERNS` + line-bound validation per `file_path`, strict Gemini `responseSchema`, and deterministic Layer-5 post-processing forcing `score = 0` and `No Hire` whenever `true_positives.length === 0`).
   - **DiffEditor Line Accuracy:** Attach review click listeners strictly to `diffEditor.getModifiedEditor()` so submitted `line_number` values always map to `buggy_code`.
   - **OAuth Hash Preservation:** Preserve `window.location.hash` in `sessionStorage` before triggering `signInWithGithub()` so deep links (`#/report/:id`, `#/assess/:token`, `#/admin`) survive OAuth redirects on GitHub Pages.
   - **Graceful AI Follow-up Fallback:** Persist the initial `submission` in Supabase *before* running the follow-up Q&A call, and fall back cleanly if the second LLM call fails.

---

## 6. Deployment Pipeline

- **Frontend (GitHub Pages):** Auto-deployed on push to `main` via `.github/workflows/deploy-frontend.yml` (two separate jobs: `build` -> `deploy` with artifact name `github-pages`).
- **Backend (Cloudflare Workers):** Auto-deployed on push to `main` via Cloudflare Workers Git integration.
