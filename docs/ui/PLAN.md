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
- [ ] Login
- [ ] Force change password / Account change password

## Phase 3 — Employee screens
- [ ] Employee dashboard
- [ ] Announcement feed (search, filter, pagination)
- [ ] Announcement detail + acknowledge flow

## Phase 4 — HR screens
- [ ] HR dashboard (KPIs + charts)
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
- Phase 1 and the Phase 1 fixes are complete. LoginPage.tsx has a separate uncommitted redesign; it was intentionally left untouched.
- The production build passes. Repository-wide lint remains blocked by pre-existing errors in AuthContext.tsx, ChangePasswordPage.tsx, EmployeesPage.tsx, AcknowledgementTrackingPage.tsx, AnnouncementsPage.tsx, DashboardPage.tsx, and EditAnnouncementPage.tsx; changed files pass ESLint directly.
- Next: review the shell in the browser at desktop and 360px, in light and dark mode. Phase 2 has not started.
