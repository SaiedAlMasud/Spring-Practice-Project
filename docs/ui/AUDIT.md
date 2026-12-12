# UI Audit — PrideSys internal announcement

**Date:** 2026-12-08  
**Audited app:** `internal-announcements-frontend/` (React 19, TypeScript, Vite, Tailwind CSS v4, React Router 7, Axios)
**Portal:** PrideSys internal announcement  
**Backend contract:** `docs/api.md` (fixed; UI must adapt)
**Status:** Phase 1 foundation/fixes and Phase 2 authentication screens are implemented. Employee and HR pages still need the planned redesign.

## 1. Tech stack and validation

| Item | Value |
|---|---|
| Styling | Tailwind CSS v4 with semantic CSS variables in `src/index.css` |
| Routing | React Router 7 in `src/App.tsx` |
| API client | Axios in `src/services/api.ts`; auth and refresh interceptors are unchanged |
| Icons / charts | `lucide-react` / `recharts` |
| Package manager | pnpm |

`pnpm --dir internal-announcements-frontend build` passes. Repository-wide lint has pre-existing errors in untouched files: `AuthContext.tsx` (Fast Refresh export), `EmployeesPage.tsx` (`any` and effect lint), and `AcknowledgementTrackingPage.tsx`, `AnnouncementsPage.tsx`, `DashboardPage.tsx`, and `EditAnnouncementPage.tsx` (effect lint). `AnnouncementsPage.tsx` also has an unnecessary hook dependency warning. Files changed for the password screens pass targeted ESLint.

## 2. Current routes

| Route | Screen | Guard / role |
|---|---|---|
| `/` | `HomeRedirect` renders `LoginPage` signed out, otherwise redirects to dashboard | Public |
| `/dashboard` | `DashboardPage` | Authenticated HR / EMPLOYEE |
| `/announcements` | `AnnouncementsPage` | Authenticated HR / EMPLOYEE |
| `/announcements/:id` | `AnnouncementDetailPage` | Authenticated HR / EMPLOYEE |
| `/announcements/create` | `CreateAnnouncementPage` | HR |
| `/announcements/:id/edit` | `EditAnnouncementPage` | HR |
| `/announcements/:id/acknowledgement-tracking` | `AcknowledgementTrackingPage` | HR |
| `/employees` | `EmployeesPage` | HR |
| `/change-password` | `ChangePasswordPage` | Authenticated |
| `*` | Navigate to `/` | Any |

There is no explicit `/login` route. Unmatched URLs, including `/login`, return to `/`; when signed out, the root route renders the login screen. `ChangePasswordPage` currently navigates to `/login` after logout and therefore relies on this fallback. The other suggested HR-specific routes in earlier screen notes are also not declared; see `SCREENS.md`.

## 3. Page responsibilities and remaining work

| Page | Current responsibilities | Remaining UI work |
|---|---|---|
| `LoginPage.tsx` | Token-styled centered login form, 401/429/403/network errors, password visibility toggle, forced password-change navigation | Phase 2 redesign is complete; verify the login and lockout states in the browser. |
| `ChangePasswordPage.tsx` | Current/new/confirm password, 8-character minimum and match validation, API submit, success toast, logout and login redirect | Forced users see a centered card; voluntary users see the AppShell and PageHeader. The backend enforces the 72-character maximum; the UI displays it as a password rule without changing the existing client validation. |
| `DashboardPage.tsx` | Loads HR or employee dashboard, refresh, skeleton and error/retry | Uses legacy page wrapper and dashboard-specific styling/components. |
| `AnnouncementsPage.tsx` | Role-specific feed/manage list, search, type filter, pagination, archive | Legacy styling; `window.confirm`; loading and action states need shared components; large component. |
| `AnnouncementDetailPage.tsx` | Loads detail; policy acknowledgement and 409 handling | Legacy styling and loading state; acknowledgement confirmation/success UX needs refinement. |
| `CreateAnnouncementPage.tsx` | Departments, create form, expiry validation, submit | Legacy styling and inline form/error states; shares form structure with Edit. |
| `EditAnnouncementPage.tsx` | Loads announcement/departments, edit and save | Legacy styling and duplicated form structure; large component. |
| `AcknowledgementTrackingPage.tsx` | Tracking counts, completion percentage and progress | Still hand-rolled styling/progress; needs shared async states. |
| `EmployeesPage.tsx` | Employee list, create, status toggle, password reset | Legacy styling, `window.confirm`, custom modal and `any` catch; large component. |

Existing API service calls and payloads are documented in `docs/api.md`; do not change their contracts.

## 4. Shared UI and shell

### `src/components/ui/`

- `Button` (primary/secondary/ghost/danger, sm/md/lg, loading), `Input`, `Textarea`, `Select`, `Checkbox`, `Switch`
- `Badge`, `Avatar`, `Card` (Header/Title/Content/Footer), `Table` (Thead/Tbody/Tr/Th/Td)
- `Pagination`, `SearchInput`, `Tabs` (List/Trigger/Content), `PageHeader`
- `Dialog`, `ConfirmDialog`, `Toast` (Sonner `Toaster`), `Skeleton`, `EmptyState`, `ErrorState`, `Spinner`, `ProgressBar`, `StatCard`

`cn()` in `src/lib/utils.ts` combines `clsx` and `tailwind-merge`. Components use semantic token classes. `Toast` is mounted once in `App.tsx`; its background, text, and border use CSS token variables.

### Shell

`AppLayout` arranges content beside a fixed 16rem sidebar at `lg` and above. Below `lg`, the sidebar is a drawer opened by a menu button in `Topbar`; navigation, close button, overlay, and Escape key dismiss it. The top bar also provides the theme toggle and account controls.

## 5. Tokens and theme

`src/index.css` defines the approved Tailwind v4 `@theme` tokens. All current semantic color variables have `.dark` overrides. `main.tsx` applies the stored `pridesys-theme` setting before React renders; without a saved value, it uses the system color-scheme preference. The top-bar toggle persists explicit light/dark choices. The dark surface (`#243247`) is measurably lighter than the page background (`#0F172A`) for surface separation.

Not all legacy pages/components have been migrated to semantic tokens yet. Dashboard charts (`chartTheme.ts`) and older page styling still contain hardcoded palette values, so dark-mode consistency across the whole app remains unfinished.

## 6. Other outstanding UI issues

- Several data pages still need consistent skeleton, empty, and retryable error states.
- Destructive actions still use `window.confirm()` in announcements and employee management.
- Change-password success uses the shared toast; other pages still need migration from inline feedback.
- The design brief calls for responsive table behavior at 360px, keyboard/focus review, and accessible dialogs/toasts; these remain to be tested.
- Create/Edit forms duplicate markup and are candidates for shared form UI.
- Dates are formatted inconsistently across pages.
- No dedicated 401/403/404 pages exist; unmatched routes fall back to `/`.

## 7. Auth and backend boundaries

The existing access token remains in memory; the refresh token remains an HttpOnly cookie. Auth context, protected routes, `src/services/api.ts` interceptors, API call shapes, backend code, and `compose.yaml` are outside the UI redesign scope and must remain unchanged.

## 8. Plan status

Phase 1 foundation/fixes and Phase 2 Auth screens are complete. Phase 3 Employee screens are next; wait for maintainer approval before starting. See `PLAN.md` for the itemized checklist.
