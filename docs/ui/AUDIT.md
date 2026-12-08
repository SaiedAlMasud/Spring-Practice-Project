# UI Audit — PrideSys internal announcement

**Date:** 2026-12-08  
**Audited app:** `internal-announcements-frontend/` (React 19 + TS + Vite + Tailwind CSS v4 + React Router 7 + Axios)  
**Portal:** PrideSys internal announcement  
**Backend contract:** `docs/api.md` (fixed, UI must adapt)  
**Status:** Functional but not production-grade; needs a full UI redesign per `DESIGN_BRIEF.md`.

---

## 1. Tech stack & build

| Item | Value |
|------|-------|
| Framework | React 19, TypeScript (strict), Vite |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`), only `@import "tailwindcss"` in `src/index.css`; **no `tailwind.config.js`**, **no CSS variables**, **no design tokens** |
| Routing | React Router 7 (`BrowserRouter`), single `App.tsx` |
| Data | Axios (`src/services/api.ts`) with auth + refresh-token interceptors, `withCredentials: true` |
| Icons | `lucide-react` |
| Charts | `recharts` (dashboard only) |
| Lint | ESLint (flat config), Biome dev dep (not wired) |
| Package manager | pnpm |

Routes are **not** to be renamed (per `SCREENS.md`/`AGENTS.md`).

---

## 2. Route inventory (from `src/App.tsx`)

| Route | Page | Guard | Role | Purpose |
|-------|------|-------|------|---------|
| `/` | `HomeRedirect` | — | public | Redirects to `/dashboard` if authed, else `/login` |
| `/login` | `LoginPage` | — | public | Email + password, 401/429/403 errors |
| `/change-password` | `ChangePasswordPage` | ProtectedRoute | any | Forced or voluntary password change |
| `/dashboard` | `DashboardPage` | ProtectedRoute | HR / EMPLOYEE | Role-based dashboard (KPIs, charts, lists) |
| `/announcements` | `AnnouncementsPage` | ProtectedRoute | HR / EMPLOYEE | Feed (employee) / manage table (HR): search, type filter, pagination, archive |
| `/announcements/:id` | `AnnouncementDetailPage` | ProtectedRoute | any | Detail body, type, expiry, acknowledge (POLICY), 409 state |
| `/announcements/create` | `CreateAnnouncementPage` | ProtectedRoute | HR | Create form: title, body, type, department, expiry |
| `/announcements/:id/edit` | `EditAnnouncementPage` | ProtectedRoute | HR | Edit form (same fields) |
| `/announcements/:id/acknowledgement-tracking` | `AcknowledgementTrackingPage` | ProtectedRoute | HR | Total / acknowledged / pending, completion %, progress bar |
| `/employees` | `EmployeesPage` | ProtectedRoute | HR | List, create, activate/deactivate, reset password |
| `*` | `Navigate to "/"` | — | any | Fallback |

No dedicated 401/403/404 error pages exist (they fall back to the home redirect or inline error divs).

---

## 3. Page inventory

### 3.1 `LoginPage.tsx` (`/login`)
- **Data:** email, password form.
- **Actions:** sign in; on `mustChangePassword` → `/change-password`, else `/dashboard`.
- **API:** `POST /api/auth/login`.
- **States:** loading (button disabled), error (401 invalid creds, 429 lockout message, 403 deactivated, network).
- **Problems:** inline styles only; hardcoded `bg-blue-600`/`border-blue-500`; no toast; error is a raw inline div; `bg-slate-100` page bg inconsistent with app `bg-slate-50`.

### 3.2 `ChangePasswordPage.tsx` (`/change-password`)
- **Data:** currentPassword, newPassword, confirmPassword.
- **Actions:** change password → alert + logout + navigate `/login`.
- **API:** `POST /api/account/change-password`.
- **Problems:** uses `alert()`; inline styles; hardcoded colors; no field-level validation messages; any-typed catch (`err: any`).

### 3.3 `DashboardPage.tsx` (`/dashboard`)
- **Data:** HR or Employee dashboard payload based on role.
- **Actions:** refresh on demand.
- **API:** `GET /api/dashboard` (HR) or `GET /api/dashboard/employee` (employee).
- **States:** loading skeleton, error + retry, content.
- **Problems:** delegates all UI to dashboard sub-components (good), but page wrapper is plain `bg-slate-50` with no shared page shell/header pattern.

### 3.4 `AnnouncementsPage.tsx` (`/announcements`)
- **Data:** paginated announcement list (feed or manage), search, type filter.
- **Actions:** search, type filter, pagination, archive (HR, `window.confirm`), create link (HR).
- **API:** `GET /api/announcements` or `/api/announcements/manage`, `PATCH /api/announcements/{id}/archive`.
- **States:** loading ("Loading announcements…" text only), error + retry, empty, success/action error inline divs.
- **Problems:** 469-line monolithic file; mixed fetch + logic + UI; inline `window.confirm`; no skeleton; no toast; inline color classes everywhere; date formatting via `toLocaleDateString()` (no options) inconsistent with `helpers.ts`.

### 3.5 `AnnouncementDetailPage.tsx` (`/announcements/:id`)
- **Data:** single announcement.
- **Actions:** acknowledge (POLICY, employee), 409 handling.
- **API:** `GET /api/announcements/{id}`, `POST /api/announcements/{id}/acknowledge`.
- **States:** loading (centered text), error (no announcement), success, submitting.
- **Problems:** no skeleton; inline colors; no confirm before acknowledge (brief says "clear confirmation"); success is inline paragraph.

### 3.6 `CreateAnnouncementPage.tsx` (`/announcements/create`)
- **Data:** form fields + departments dropdown.
- **Actions:** create announcement.
- **API:** `GET /api/departments`, `POST /api/announcements`.
- **States:** department loading/error, form submit loading, error, success (1s timeout then navigate).
- **Problems:** inline styles, hardcoded `bg-gray-100` page bg (inconsistent), no per-field validation messages, reload-page button on dept error.

### 3.7 `EditAnnouncementPage.tsx` (`/announcements/:id/edit`)
- **Data:** existing announcement + departments.
- **Actions:** update announcement.
- **API:** `GET /api/announcements/{id}`, `GET /api/departments`, `PUT /api/announcements/{id}`.
- **States:** loading, cannot-edit errors (archived/404/403), saving.
- **Problems:** 465-line monolith; inline styles; duplicated form markup vs Create page; no shared form components.

### 3.8 `AcknowledgementTrackingPage.tsx` (`/announcements/:id/acknowledgement-tracking`)
- **Data:** tracking totals + completion %.
- **Actions:** none (read-only).
- **API:** `GET /api/announcements/{id}/acknowledgement-tracking`.
- **States:** loading (centered text), error, content with progress bar + 3 stat cards.
- **Problems:** inline styles; progress bar is hand-rolled (no shared ProgressBar component); no skeleton.

### 3.9 `EmployeesPage.tsx` (`/employees`)
- **Data:** employees list, departments, search term, modals (add employee, reset password).
- **Actions:** create employee, toggle status (`window.confirm`), reset password modal with generated/copyable temp password.
- **API:** `GET /api/employees`, `GET /api/departments`, `POST /api/employees`, `PATCH /api/employees/{id}/status`, `PATCH /api/employees/{id}/password`.
- **States:** loading, load error + retry, empty, success, submitting, reset done.
- **Problems:** 758-line monolith (largest file); inline `window.confirm`; inline modals (no shared Modal/ConfirmDialog); `err: any` in catch (violates strict `no any`); inline styles; duplicated input classes; no toast.

---

## 4. Component inventory

### Shared layout (`src/components/`)
| Component | Purpose | Notes |
|-----------|---------|-------|
| `AppLayout.tsx` | Sidebar + `<Outlet />` | `bg-slate-50`, no top bar, no dark mode |
| `Sidebar.tsx` | Role-based nav sections, mobile drawer, user badge, logout | Hardcoded `blue-600` active state; brand uses `Bell` icon; inline classes |
| `ProtectedRoute.tsx` | Auth + role guards, `mustChangePassword` redirect | Logic only, no UI |

### Dashboard-specific (`src/components/dashboard/`)
| Component | Purpose | Notes |
|-----------|---------|-------|
| `StatCard.tsx` | KPI card with icon + trend | Hardcoded `tone` colors (`tone.ts`) |
| `Panel.tsx` | Card section with title/subtitle/action | Reused well |
| `EmptyState.tsx` | Centered dashed empty box | Hand-rolled, no icon, no action |
| `ErrorAlert.tsx` | Error banner + retry button | Hand-rolled per page |
| `DashboardSkeleton.tsx` | Pulse skeleton cards | Only used on dashboard |
| `Badges.tsx` | Type/status/acknowledgement badges | Hardcoded colors |
| `AnnouncementRow.tsx` | Compact list row | Reused in dashboard |
| `DashboardHeader.tsx`, `QuickAction.tsx`, `ViewAllLink.tsx`, `PolicyProgressList.tsx` | Dashboard widgets | Page-scoped |
| Charts (`ActivityAreaChart`, `SimpleBarChart`, `DonutChart`) + `chartTheme.ts` | recharts wrappers | Hardcoded hex colors |

### Missing shared components (required by `DESIGN_BRIEF.md`)
Button variants, Input, Textarea, Select, Checkbox/Switch, Badge, Card, Table, Pagination, SearchInput, Tabs/SegmentedControl, Modal/ConfirmDialog, Toast, Skeleton, EmptyState, ErrorState, Spinner, Avatar, ProgressBar, StatCard, PageHeader, AppShell.

---

## 5. Services & auth state

| File | Responsibility |
|------|----------------|
| `api.ts` | Axios base + Bearer token from memory, `withCredentials`, 401 → refresh once → retry, else session expired |
| `authService.ts` | `loginUser`, `logoutUser` |
| `dashboardService.ts` | HR / employee dashboard |
| `announcementService.ts` | announcements CRUD, acknowledge, tracking |
| `departmentService.ts` | `GET /api/departments` |
| `employeeService.ts` | employees CRUD, status, password reset |
| `tokenStore.ts` | In-memory access token + `sessionExpiredHandler` callback |
| `AuthContext.tsx` | `user`, `token`, `loading`, `login`, `logout`, `updatePasswordChanged`; clears `localStorage` keys on mount; refresh on boot |

**Auth rules respected (do not change):** access token in memory only; refresh token HttpOnly cookie; no new token storage; interceptor logic unchanged.

---

## 6. Styling approach & problems found

### Styling approach
- Utility-first Tailwind classes written inline in every component/page.
- No `cn()` / `clsx` / `tailwind-merge` utility.
- No CSS variables or `@theme` token layer.
- Colors hardcoded as Tailwind palette classes (`blue-600`, `slate-50`, `red-50`, `green-100`, `amber-100`, `purple-100`, `gray-100`, etc.).
- No dark mode (`dark:`) anywhere.
- Inconsistent page backgrounds: `bg-slate-50`, `bg-slate-100`, `bg-gray-100`, `bg-gray-50`.
- Inconsistent borders/radii/shadows across pages.
- No visible focus-ring standard; focus styles are ad hoc (`outline-none` + `focus:ring` in places, plain `focus:border` elsewhere).

### Problems found (UI only)

1. **No design system / tokens.** Every color, radius, shadow is hardcoded inline. Pages cannot be re-themed without editing each file.
2. **No shared component library.** Inputs, buttons, selects, modals, alerts, toasts are rebuilt per page (Create vs Edit forms are near-duplicates).
3. **Inconsistent async states.** Dashboard has skeletons; announcement pages show plain "Loading…" text; employees page shows centered text. No unified Skeleton/EmptyState/ErrorState with retry.
4. **`window.confirm()` used for destructive actions** (archive, deactivate status) instead of a confirm dialog.
5. **No toast notifications.** Success/errors are inline divs per page.
6. **No dark mode.**
7. **Monolithic pages.** `EmployeesPage` (758 lines), `AnnouncementsPage` (469 lines), `EditAnnouncementPage` (465 lines) mix data fetching, logic, and UI.
8. **TypeScript strict violations.** `err: any` in `EmployeesPage` catch; risk of `any` creeping in.
9. **Inconsistent date formatting.** `toLocaleDateString()` without options in pages vs `en-GB` options in `helpers.ts`; DESIGN_BRIEF wants human-friendly dates ("Dec 8, 2026", "in 3 days", "Expired").
10. **Focus management unclear** in modals (Employees add/reset modals trap focus poorly, no `aria` consistency).
11. **Mobile gaps.** Tables overflow horizontally on small screens; no card fallback for tables at 360px.

---

## 7. What is working (do not break)

- Login / logout / refresh-token flow
- Forced change-password redirect
- Role-based routing (HR vs Employee)
- Pagination, search, type filter
- Acknowledge flow with 409 handling
- Archive / create / edit / employee management
- All API call shapes match `docs/api.md`

**These must keep working after the redesign; only UI changes.**

---

## 8. Next steps (per `PLAN.md`)

1. ✅ Read docs + current frontend (this audit)
2. 🔲 Write `docs/ui/AUDIT.md` (this file)
3. 🔲 Propose tokens in `docs/ui/TOKENS.md` → **await human approval**
4. Phase 1: Tailwind CSS variables + `cn()` + shared components
5. Phase 2–4: Rebuild pages using shared components
6. Phase 5: Error pages, responsive, a11y, dark mode, final screenshots

See `docs/ui/DESIGN_BRIEF.md` for the target look-and-feel and UX requirements.