# AGENTS.md — PrideSys (Internal Announcements & Policy Acknowledgement System)

## What this project is
A web app where **HR** publishes announcements (GENERAL or POLICY) and **Employees** read them and acknowledge POLICY ones.
HR can see who has acknowledged and who is pending.

## Roles
- `HR`: dashboard, create/edit/archive announcements, acknowledgement tracking, manage employees (create, activate/deactivate, reset password).
- `EMPLOYEE`: employee dashboard, announcement feed (search + filter), announcement detail, acknowledge, change password.

## Tech stack
- Backend: Java 26, Spring Boot 4, Spring Security (JWT), PostgreSQL, Docker Compose. **Do NOT modify the backend.**
- Frontend: React + TypeScript, Vite, Tailwind CSS, Axios. Dev server: http://localhost:5173
- Backend API base: http://localhost:8080 (see `docs/api.md`)

## Commands (fix if they differ in this repo)
- Install: `pnpm install`
- Dev: `pnpm dev`
- Typecheck/Build: `pnpm build`
- Package manager: **pnpm only** (never use npm or yarn; add deps with `pnpm add`)
- Lint: `pnpm lint`
- Full stack: `docker compose up --build` (needs `.env`)

## Demo logins (seeded)
- HR: `hr@example.com` / `Hr@12345`
- Employee: `employee@example.com` / `Emp@12345`

## Current task: production-level UI redesign
Read these before doing anything:
1. `docs/ui/DESIGN_BRIEF.md` — look and feel, tokens, component rules
2. `docs/ui/SCREENS.md` — every page, role, data, actions
3. `docs/api.md` — API contract
4. `docs/ui/PLAN.md` — task checklist (tick items as you finish)
5. Screenshots of current UI in `docs/ui/current/` (if present)

## HARD RULES
- Change **UI only**: components, layout, styling, UX states.
- Do NOT change: API endpoints, request/response shapes, Axios auth/refresh interceptor logic, route guards, token handling, backend code, `compose.yaml`.
- Refresh token lives in an HttpOnly cookie; access token handling must stay as is. Do not store tokens anywhere new.
- Keep all existing features working (login, forced change-password, role-based routing, pagination, search, filters).
- TypeScript strict: no `any`, no ts-ignore.
- After every task: `pnpm build` and `pnpm lint` must pass.
- No new heavy dependencies without asking. Allowed by default: `lucide-react`, `clsx`, `tailwind-merge`, Radix UI / shadcn/ui primitives, `recharts` (dashboard charts).
- Reuse shared components; do not copy-paste styles into pages.

## Working style
- Plan first, wait for approval, then implement **one PLAN.md item at a time**.
- Build foundation first (tokens, layout shell, shared components), then pages.
- Commit after each completed item with a clear message.
- If something is unclear (missing endpoint, ambiguous behavior), ask instead of guessing.
- Context: if the session gets long, summarize progress into `docs/ui/PLAN.md` so a new session can resume.
