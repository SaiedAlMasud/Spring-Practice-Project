# UI Redesign Plan (agent keeps this updated)

Rule: do one item at a time, `pnpm build && pnpm lint` must pass, commit, tick the box.

## Phase 0 — Understand
- [x] Read AGENTS.md, DESIGN_BRIEF.md, SCREENS.md, api.md, current frontend structure
- [x] Write `docs/ui/AUDIT.md`: current routes, pages, components, styling approach, problems found
- [x] Propose tokens in `docs/ui/TOKENS.md` → **approved, no changes**

## Phase 1 — Foundation
- [x] Tailwind config + CSS variables from approved tokens, font setup
- [x] Utility helpers (`cn`), icon library
- [x] Shared components: Button, Input, Textarea, Select, Badge, Card
- [x] Shared components: Table, Pagination, SearchInput, Tabs
- [x] Shared components: Modal/ConfirmDialog, Toast, Skeleton, EmptyState, ErrorState, ProgressBar, StatCard
- [x] AppShell: Sidebar + Topbar, role-based nav, mobile drawer, dark mode toggle

## Phase 1 fixes
- [x] AppLayout: fixed desktop sidebar, adjacent scrollable content, Topbar-controlled mobile drawer
- [x] Dark mode: semantic overrides for every color token, persisted selection, system preference fallback
- [x] Mount one token-themed Sonner toaster at the app root
- [x] Button loading disables interaction and uses Spinner; remove undefined danger-hover token
- [x] Add shared Spinner, Checkbox, Switch, Avatar, and PageHeader
- [x] Refresh TOKENS.md and AUDIT.md; align SCREENS.md routes with App.tsx

## Phase 2 — Auth screens
- [x] Login
- [x] Force change password / Account change password

## Phase 3 — Employee screens
- [x] Employee dashboard
- [x] Announcement feed (search, filter, pagination)
- [x] Announcement detail + acknowledge flow

## Phase 4 — HR screens
- [x] HR dashboard (KPIs + charts)
- [ ] Manage announcements table
- [ ] Create / Edit announcement form
- [ ] Acknowledgement tracking
- [ ] Employees management

## Phase 5 — Polish
- [ ] Error pages (401/403/404)
- [ ] Responsive pass (360 / 768 / 1280)
- [ ] Accessibility pass (focus, labels, contrast)
- [ ] Dark mode pass
- [ ] Final screenshots to `docs/ui/after/`, regression check of all flows

## Progress notes (agent writes here when ending a session)
- Phase 1 and its fixes are complete. Phase 2 Login and Change Password are complete; existing auth/API flow, validation, and redirects remain intact.
- Fixed ChangePasswordPage double AppLayout nesting (was wrapping itself in AppLayout inside the route-provided AppLayout, causing double sidebar/topbar). Now forced change shows centered card; account change shows PageHeader + card within AppShell.
- Added CORS_ALLOWED_ORIGINS for port 5174 to .env; ignored pgdata/ and pgdata.log in .gitignore.
- The production build passes. Repository-wide lint remains blocked by pre-existing errors in AuthContext.tsx, EmployeesPage.tsx, AcknowledgementTrackingPage.tsx, AnnouncementsPage.tsx, DashboardPage.tsx, and EditAnnouncementPage.tsx; changed files pass ESLint directly.
- Phase 3 complete (employee dashboard, feed, detail + acknowledge). Phase 4 "HR dashboard" complete: HR branch now uses PageHeader + 8 StatCards, token-driven recharts Activity card (daily area / monthly bars via Tabs), policy progress card with ProgressBar, and a recent announcements Table. Obsolete dashboard-local components were removed (Panel, dashboard StatCard/tone, Badges, charts, header, skeleton, error alert, quick actions, employee view).
- Phase 4 "Create announcement" done: new reusable `src/components/AnnouncementForm.tsx` (owns field state, inline per-field validation matching the old rules, title 0/200 counter, departments select with retry, badges, toasts/banner). `CreateAnnouncementPage.tsx` now only loads departments, keeps the identical POST body/error mapping, shows a success toast and redirects to /announcements. `EditAnnouncementPage.tsx` still has its own duplicated markup — switch it to `AnnouncementForm` when that item starts.
- Chart colors now come from CSS variables in index.css (chartTheme.ts), so charts follow dark mode.
- Known leftover: DashboardPage still renders its own `<main>` (shared by HR and employee branches) inside AppLayout, so both dashboards get extra outer padding; consolidate when the employee branch is next touched.
- Next: Phase 4 Manage announcements table. Do not start it until requested.
