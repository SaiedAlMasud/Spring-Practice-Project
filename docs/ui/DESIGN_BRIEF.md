# Design Brief — PrideSys UI Redesign

## Portal
**PrideSys internal announcement** — the internal announcements and policy acknowledgement portal.

## Goal
Redesign the existing UI of the **PrideSys internal announcement** portal to look and feel like a **production-grade internal SaaS product**: clean, trustworthy, calm, fast. Think Linear / Notion / Vercel dashboard polish. Functionality stays identical.

## Brand feel (edit if you want)
- Professional, modern, minimal; lots of whitespace; subtle borders instead of heavy shadows.
- Light mode first. Dark mode as a bonus (Tailwind `dark:`), toggle in top bar.
- Existing presentation palette (optional, use as accent): teal `#0DEEE7`, violet `#B79CFF`, amber `#FFC857`, deep navy `#070D48`. If these clash in a product UI, propose a calmer palette based on navy/indigo and explain.

## Design tokens (agent: propose final values in `docs/ui/TOKENS.md` and wait for approval)
- Colors: background, surface, border, text-primary/secondary/muted, primary, success, warning, danger, info. POLICY and GENERAL badges need distinct colors.
- Typography: Inter (or Geist) via font stack; scale: 12 / 14 / 16 / 20 / 24 / 32; weights 400/500/600.
- Spacing: 4px base grid. Radius: 8px default, 12px cards. Shadows: at most 2 levels.
- Put tokens in `tailwind.config` / CSS variables so pages never hardcode colors.

## Shared components to build first
Button (variants: primary, secondary, ghost, danger; sizes; loading), Input, Textarea, Select, Checkbox/Switch, Badge, Card, Table (sortable look, sticky header, responsive), Pagination, SearchInput, Tabs/SegmentedControl, Modal/ConfirmDialog, Toast, Skeleton, EmptyState, ErrorState, Spinner, Avatar, ProgressBar, StatCard, PageHeader, AppShell (Sidebar + Topbar).

## UX requirements
- Every async view: skeleton → content / empty / error + retry.
- Forms: inline validation messages from the backend error `message`, disabled submit while loading, visible focus rings.
- Destructive actions use a confirm dialog.
- Login: handle wrong credentials and the 429 lockout message clearly.
- Acknowledge button: clear confirmation, optimistic-looking success state, handles 409 gracefully.
- Dashboard charts: clean, labelled, accessible colors (recharts is fine).
- Dates shown human-friendly ("Dec 8, 2026", "in 3 days", "Expired").

## Responsive & accessibility
- Works at 360px, 768px, 1280px+. Tables become cards or scroll gracefully on mobile.
- Keyboard navigable, visible focus, semantic HTML, labels on inputs, contrast ≥ WCAG AA, `aria-` on dialogs/toasts.

## Don'ts
- No logic/API changes. No inline hardcoded colors. No giant one-file pages — split into components.
- No lorem ipsum or fake data in shipped screens.

## References (add 2–3 links or screenshots here)
- TODO: e.g. linear.app, vercel.com/dashboard, a screenshot you like in `docs/ui/references/`
