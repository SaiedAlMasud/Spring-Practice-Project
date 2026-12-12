# Screen Inventory

Routes below reflect the current router in `internal-announcements-frontend/src/App.tsx`. Do not rename routes as part of the UI redesign.

| # | Screen | Current route | Role | Purpose |
|---|---|---|---|---|
| 1 | Home redirect / Login | `/` | public | Authenticated users go to `/dashboard`; otherwise `HomeRedirect` renders the login page. |
| 2 | Change password | `/change-password` | any authenticated user | Forced or voluntary password change. |
| 3 | Dashboard | `/dashboard` | HR / EMPLOYEE | Role-based dashboard with KPIs, charts, recent announcements, and policy progress. |
| 4 | Announcements | `/announcements` | HR / EMPLOYEE | Employee feed or HR management list; search, type filter, pagination, archive for HR. |
| 5 | Announcement detail | `/announcements/:id` | HR / EMPLOYEE | Full announcement, expiry, and employee policy acknowledgement. |
| 6 | Create announcement | `/announcements/create` | HR | Create announcement with department targeting and expiry. |
| 7 | Edit announcement | `/announcements/:id/edit` | HR | Edit an existing announcement. |
| 8 | Acknowledgement tracking | `/announcements/:id/acknowledgement-tracking` | HR | Totals, completion percentage, and progress for a policy. |
| 9 | Employees | `/employees` | HR | List, create, activate/deactivate, and reset employee passwords. |
| 10 | Fallback | `*` | any | Navigates to `/`. |

`/login`, `/hr/dashboard`, `/hr/announcements`, `/hr/employees`, `/account`, and dedicated error routes are not declared. Requests to `/login` or other unmatched paths hit the fallback and navigate to `/`; the login page is rendered at `/` when signed out. The change-password page navigates to `/login` after logout, which currently reaches the same fallback behavior.

## Global layout needs

- App shell: fixed sidebar at desktop sizes, drawer opened from the top bar on smaller screens.
- Navigation differs by role (HR sees management items; Employee does not).
- Top bar includes theme toggle, email, role badge, and logout.
- Toasts for success/error, confirm dialogs for destructive actions (archive, deactivate).
- Every data screen needs loading, empty, and error states with retry where appropriate.

## Per-screen detail

For each screen, list before coding: data shown, actions, API calls used (from `docs/api.md`), states (loading/empty/error/success), and mobile behavior.
