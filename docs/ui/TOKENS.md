# Design Tokens — PrideSys internal announcement

**Status:** Proposed — awaiting human approval before any UI code is written.  
**Target:** Production-grade internal SaaS (Linear / Notion / Vercel polish), light mode first, dark mode as `dark:` bonus.  
**Implementation:** Tailwind CSS v4 CSS variables (`@theme` block in `src/index.css` or a dedicated `src/css/tokens.css`). Pages must **never** hardcode colors — they reference semantic tokens only.

> `DESIGN_BRIEF.md` palette (teal `#0DEEE7`, violet `#B79CFF`, amber `#FFC857`, navy `#070D48`) was considered. Those are too saturated for a calm product UI and fail WCAG AA in several combinations. Proposing a calmer **navy/indigo slate** palette below, keeping violet/amber as semantic accent hues for POLICY badges and warnings where they pass contrast.

---

## 1. Color tokens

All values are hex. Light mode defaults; dark mode overrides use `dark:` variants (see §6).

### Semantic surface colors

| Token | Light (hex) | Usage |
|-------|-------------|-------|
| `--color-background` | `#FAFAF9` | App page background (warm slate-50) |
| `--color-surface` | `#FFFFFF` | Card, modal, sheet, input background |
| `--color-border` | `#E7E5E4` | Default borders, dividers, input borders |
| `--color-border-hover` | `#D4D0CB` | Borders on hover/focus state containers |
| `--color-border-subtle` | `#EFE9E1` | Muted dividers inside cards |
| `--color-text-primary` | `#1C1917` | Headings, labels, primary body text |
| `--color-text-secondary` | `#57534E` | Secondary body text, captions |
| `--color-text-muted` | `#A8A29E` | Placeholder text, disabled labels, metadata |
| `--color-text-inverse` | `#FFFFFF` | Text on dark surfaces (primary buttons, dark badges) |

### Semantic action colors

| Token | Light (hex) | Usage |
|-------|-------------|-------|
| `--color-primary` | `#3730A3` | Primary buttons, links, active nav (indigo-700) |
| `--color-primary-hover` | `#312E81` | Primary button hover (indigo-800) |
| `--color-primary-active` | `#2E2C8A` | Primary button active |
| `--color-primary-light` | `#EEF2FF` | Primary button tint bg, selected states (indigo-50) |
| `--color-success` | `#15803D` | Success buttons/icons, "active" status (green-700) |
| `--color-success-light` | `#F0FDF4` | Success badge/alert bg tint (green-50) |
| `--color-success-text` | `#14532D` | Success text (green-800) |
| `--color-warning` | `#B45309` | Warning buttons/icons, "pending" status (amber-700) |
| `--color-warning-light` | `#FFFBEB` | Warning badge/alert bg tint (amber-50) |
| `--color-warning-text` | `#92400E` | Warning text (amber-800) |
| `--color-danger` | `#B91C1C` | Danger buttons/icons, "expired"/deactivated (red-700) |
| `--color-danger-light` | `#FEF2F2` | Danger badge/alert bg tint (red-50) |
| `--color-danger-text` | `#991B1B` | Danger text (red-800) |
| `--color-info` | `#3730A3` | Info badges/links (indigo-700, shared with primary) |
| `--color-info-light` | `#EEF2FF` | Info badge bg tint |

**WCAG AA check (light mode):** `#3730A3` on `#FFFFFF` ≈ 5.3:1 ✓; `#1C1917` on `#FAFAF9` ≈ 15:1 ✓; `#57534E` on `#FAFAF9` ≈ 7.6:1 ✓.

### Announcement type badges (distinct colors, required by DESIGN_BRIEF)

| Token | Light (hex) | Dark (hex) | Usage |
|-------|-------------|------------|-------|
| `--color-badge-general-bg` | `#DBEAFE` | `#1E3A8A` | GENERAL badge background (blue-100 / blue-900) |
| `--color-badge-general-text` | `#1D4ED8` | `#BFDBFE` | GENERAL badge text (blue-700 / blue-200) |
| `--color-badge-policy-bg` | `#F5F3FF` | `#3B0764` | POLICY badge background (violet-50 / violet-900) |
| `--color-badge-policy-text` | `#5B21B6` | `#D8B4FE` | POLICY badge text (violet-700 / violet-200) |

### Status badges

| Token | Light (hex) | Usage |
|-------|-------------|-------|
| `--color-badge-status-active-bg` | `#F0FDF4` | "Active" / acknowledged |
| `--color-badge-status-active-text` | `#14532D` | |
| `--color-badge-status-pending-bg` | `#FFFBEB` | "Pending acknowledgement" |
| `--color-badge-status-pending-text` | `#92400E` | |
| `--color-badge-status-expired-bg` | `#FEF2F2` | Expired |
| `--color-badge-status-expired-text` | `#991B1B` | |
| `--color-badge-status-archived-bg` | `#F3F4F6` | Archived (muted) |
| `--color-badge-status-archived-text` | `#4B5563` | |

### Role badges

| Token | Light (hex) | Usage |
|-------|-------------|-------|
| `--color-badge-hr-bg` | `#F5F3FF` | HR role badge (violet-50) |
| `--color-badge-hr-text` | `#5B21B6` | |
| `--color-badge-employee-bg` | `#DBEAFE` | Employee role badge (blue-100) |
| `--color-badge-employee-text` | `#1D4ED8` | |

---

## 2. Typography tokens

Font stack (no new heavy dependency; Inter via Google Fonts or system fallback):

```
fontFamily: ["Inter", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"]
```

| Token | Size (px) | rem (16px base) | Weight | Line-height | Usage |
|-------|-----------|-----------------|--------|-------------|-------|
| `--text-xs` | 12 | 0.75rem | 400 / 500 | 1.5 | Captions, badge text, metadata |
| `--text-sm` | 14 | 0.875rem | 400 / 500 / 600 | 1.5 | Body, labels, input text, nav links |
| `--text-base` | 16 | 1rem | 400 / 500 / 600 | 1.6 | Primary body, table cells, section text |
| `--text-lg` | 20 | 1.25rem | 500 / 600 | 1.4 | Page subtitles, card titles |
| `--text-xl` | 24 | 1.5rem | 600 | 1.3 | Page headings (h1 on content pages) |
| `--text-2xl` | 32 | 2rem | 600 | 1.25 | Marketing headings (login), major section headers |

**Weights:** 400 (regular), 500 (medium), 600 (semibold). No 700+ used in UI.  
**Letter tracking:** headings `tracking-tight` (-0.025em), body default, captions `tracking-wide` for uppercase section labels.

---

## 3. Spacing tokens

**Base grid: 4px (0.25rem).** All spacing values are multiples of 4.

| Token | px | rem | Tailwind class | Usage |
|-------|----|-----|----------------|-------|
| `--space-1` | 4 | 0.25rem | `p-1`, `m-1`, `gap-1` | Tight gaps (icon + text) |
| `--space-2` | 8 | 0.5rem | `p-2`, `m-2`, `gap-2` | Component padding, button px |
| `--space-3` | 12 | 0.75rem | `p-3`, `m-3`, `gap-3` | Card inner gaps, form field gaps |
| `--space-4` | 16 | 1rem | `p-4`, `m-4`, `gap-4` | Card padding, section gaps |
| `--space-5` | 20 | 1.25rem | `p-5`, `m-5` | Card section padding |
| `--space-6` | 24 | 1.5rem | `p-6`, `m-6`, `gap-6` | Page section gaps, modal padding |
| `--space-8` | 32 | 2rem | `p-8`, `py-8` | Page vertical padding |
| `--space-10` | 40 | 2.5rem | `py-10` | Login page vertical padding |
| `--space-16` | 64 | 4rem | `px-16` | Wide container padding |
| `--space-20` | 80 | 5rem | `py-20` | Skeleton/empty state height |

Page container: `max-w-7xl` with `px-4` → `sm:px-6` → `lg:px-8` responsive scaling.

---

## 4. Radius & shadow tokens

| Token | Value | Usage |
|-------|-------|-------|
| `--radius-sm` | 4px | Small tags, pill badges, input |
| `--radius-default` | 8px | Buttons, cards, modals (default) |
| `--radius-card` | 12px | Large cards, page sections, panels |
| `--radius-full` | 9999px | Avatars, pills, fully rounded badges |

**Shadows: at most 2 levels.**

| Token | Value | Usage |
|-------|-------|-------|
| `--shadow-sm` | `0 1px 2px 0 rgb(0 0 0 / 0.05)` | Cards, inputs, dropdowns (subtle) |
| `--shadow-md` | `0 4px 6px -1px rgb(0 0 0 / 0.08), 0 2px 4px -2px rgb(0 0 0 / 0.08)` | Modals, dropdown menus, elevated surfaces |

No heavy drop-shadows; borders carry elevation instead (per DESIGN_BRIEF: "subtle borders instead of heavy shadows").

---

## 5. Component token specs

Each shared component references only semantic tokens. No inline hex, no `bg-blue-600`, etc.

### Button
Variants: `primary`, `secondary`, `ghost`, `danger`. Sizes: `sm`, `md`, `lg`. States: default, hover, active, disabled, loading.

- **primary:** bg `primary`, text `text-inverse`, hover `primary-hover`, disabled `text-muted` + `border-subtle` bg `surface` opacity 50%.
- **secondary:** bg `surface`, border `border`, text `text-primary`, hover bg `surface` +1% gray tint.
- **ghost:** transparent bg, text `text-secondary`, hover bg `surface` tint.
- **danger:** bg `danger`, text `text-inverse`, hover `darken danger`.
- **loading:** show Spinner inside, disable, opacity 70%.
- Focus ring: 2px solid `primary-light` + 2px offset (visible, WCAG-friendly).

### Input / Textarea / Select
- bg `surface`, border `border`, text `text-primary`, placeholder `text-muted`.
- Focus: border `primary`, ring `primary-light` 2px.
- Disabled: bg `surface` tint (5%), text `text-muted`, cursor not-allowed.
- Invalid: border `danger`, ring `danger-light`, inline message text `danger-text` size `text-xs`.

### Badge
- Padding `space-1`/`space-2`, radius `radius-full`, size `text-xs`, weight 600.
- Uses the badge color tokens above (§1).

### Card
- bg `surface`, border `border`, radius `radius-card`, shadow `shadow-sm`.
- Hover: shadow `shadow-md` (optional on interactive cards), border `border-hover`.

### Table
- Header bg `surface` tint 5%, text `text-muted` size `text-xs` uppercase, border-bottom `border`.
- Row border `border` divide-y, hover tint `surface` +1%.
- Sticky header, responsive: horizontal scroll on mobile or card view (per screen).

### Pagination
- Buttons radius `radius-default`, border `border`, text `text-secondary`, hover bg tint.
- Disabled: opacity 40%, `text-muted`.

### SearchInput
- Input with leading search icon `text-muted`, radius `radius-default`.

### Tabs / SegmentedControl
- Radius `radius-default`, active state bg `primary-light`, text `primary`; inactive text `text-muted`.

### Modal / ConfirmDialog
- Overlay bg `slate-900 / 40`, panel bg `surface`, radius `radius-card`, shadow `shadow-md`.
- ConfirmDialog: title `text-lg` weight 600, description `text-sm` `text-secondary`, destructive action `danger`, cancel `ghost`.

### Toast
- bg `surface`, border `border`, shadow `shadow-md`, radius `radius-default`, left accent bar (4px) by type color (`success`/`danger`/`info`), close button `ghost`, `role="alert"`, `aria-live="polite"`.

### Skeleton
- Pulse animation, bg `border-subtle`, radius `radius-default`, waves gradient.

### EmptyState / ErrorState
- Empty: dashed border `border-subtle`, icon (optional), title `text-sm` weight 600 `text-primary`, description `text-xs` `text-muted`, optional action button.
- Error: same + retry button `primary`, `role="alert"`.

### Spinner
- Inline SVG spinner, color `text-muted` or `primary`, sizes sm/md/lg.

### Avatar
- Circle `radius-full`, bg `primary-light`, text `primary` weight 600, size `text-sm`, initials fallback.

### ProgressBar
- Track bg `border`, radius `radius-full`, fill color `primary` (or type-specific), `role="progressbar"`, `aria-valuenow/ min/ max`.

### StatCard
- Card variant, label `text-xs` `text-muted`, value `text-2xl` weight 600 `text-primary`, description `text-xs` `text-muted`, icon circle bg variant color tint (12px), trend `text-xs` weight 600 (green/red/slate).

### PageHeader
- Kicker `text-xs` weight 600 uppercase `tracking-wide` `text-muted` (e.g. "HR Portal"), title `text-xl` weight 600 `text-primary`, description `text-sm` `text-secondary`, action slot right-aligned.

### AppShell (Sidebar + Topbar)
- Sidebar bg `surface`, border-r `border`, width 256px desktop, drawer mobile.
- Topbar (mobile only on sidebar): height 64px, border-b `border`, bg `surface`.
- User badge: avatar + email `text-sm` weight 500 `text-primary`, role chip using role badge tokens.
- Logout: `ghost` variant, danger text on hover.

---

## 6. Dark mode (`dark:`)

Light mode first. Dark mode is a bonus implemented via Tailwind `dark:` class strategy (`.dark` class on `<html>` or root, toggled from top bar).

Dark overrides (proposed values; to be tuned when dark mode is implemented):

| Token | Dark (hex) |
|-------|------------|
| `--color-background` | `#0F172A` (slate-900) |
| `--color-surface` | `#1E293B` (slate-800) |
| `--color-border` | `#334155` (slate-700) |
| `--color-text-primary` | `#F8FAFC` (slate-50) |
| `--color-text-secondary` | `#CBD5E1` (slate-400) |
| `--color-text-muted` | `#64748B` (slate-500) |

Charts and SVG fills must use token-based colors (not hardcoded hex from `chartTheme.ts`) so they adapt to dark mode.

---

## 7. Implementation notes for Phase 1

1. Create `src/css/tokens.css` (or add to `src/index.css`) with a Tailwind v4 `@theme` block exposing all `--color-*`, `--radius-*`, `--shadow-*`, `--spacing-*`, `--text-*` variables.
2. Add `cn()` utility (`clsx` + `tailwind-merge`) in `src/lib/utils.ts` — both are allowed dependencies per `AGENTS.md`.
3. Every page/component must use `cn(...)` + token-based classes. Banlist: hardcoded `bg-*`/`text-*`/`border-*` color classes that aren't semantic token wrappers, `outline-none` without a focus replacement, any `any`/`ts-ignore`.
4. Font: import Inter in `index.html` or via CSS `@font-face`/Google Fonts; set `font-sans` on root.

**No UI code will be written until these tokens are approved.**