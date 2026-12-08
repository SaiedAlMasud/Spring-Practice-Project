# UI Redesign Plan (agent keeps this updated)

Rule: do one item at a time, `pnpm build && pnpm lint` must pass, commit, tick the box.

## Phase 0 — Understand
- [ ] Read AGENTS.md, DESIGN_BRIEF.md, SCREENS.md, api.md, current frontend structure
- [ ] Write `docs/ui/AUDIT.md`: current routes, pages, components, styling approach, problems found
- [ ] Propose tokens in `docs/ui/TOKENS.md` → **wait for human approval**

## Phase 1 — Foundation
- [ ] Tailwind config + CSS variables from approved tokens, font setup
- [ ] Utility helpers (`cn`), icon library
- [ ] Shared components: Button, Input, Textarea, Select, Badge, Card
- [ ] Shared components: Table, Pagination, SearchInput, Tabs
- [ ] Shared components: Modal/ConfirmDialog, Toast, Skeleton, EmptyState, ErrorState, ProgressBar, StatCard
- [ ] AppShell: Sidebar + Topbar, role-based nav, mobile drawer, dark mode toggle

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
- (empty)
