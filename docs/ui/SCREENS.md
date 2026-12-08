# Screen Inventory

> Routes below are a suggestion. **Agent: first read the existing router (`App.tsx` / routes file) and use the real routes. Do not rename routes.** Fill the "Current route" column from the code.

| # | Screen | Suggested route | Role | Purpose |
|---|---|---|---|---|
| 1 | Login | /login | public | Email + password, error messages (401, 429 lockout) |
| 2 | Force change password | /change-password | any (when `mustChangePassword`) | Blocks the app until changed |
| 3 | HR Dashboard | /hr/dashboard | HR | KPI cards, daily/monthly activity charts, recent announcements, policy acknowledgement progress |
| 4 | Employee Dashboard | /dashboard | EMPLOYEE | Counts (active, general, policy, acknowledged, pending, new this week), recent list, pending policies |
| 5 | Announcement feed | /announcements | EMPLOYEE | Search, type filter (All/General/Policy), pagination, acknowledged badge |
| 6 | Announcement detail | /announcements/:id | any | Full body, type, expiry, **Acknowledge** button (POLICY), success/409 state |
| 7 | Manage announcements | /hr/announcements | HR | Table incl. archived, search, type filter, pagination, edit, archive |
| 8 | Create / Edit announcement | /hr/announcements/new, /:id/edit | HR | Form: title, body, type, department target, expiry; validation messages |
| 9 | Acknowledgement tracking | /hr/announcements/:id/tracking | HR | Total / acknowledged / pending, completion %, progress visual |
| 10 | Employees | /hr/employees | HR | List, create employee, activate/deactivate, reset password |
| 11 | Account / change password | /account | any | Change own password |
| 12 | Error pages | 401 / 403 / 404 | any | Friendly states |

## Global layout needs
- App shell: sidebar (desktop) / drawer (mobile), top bar with user email, role badge, logout.
- Navigation differs by role (HR sees management items; Employee does not).
- Toasts for success/error, confirm dialogs for destructive actions (archive, deactivate).
- Every data screen needs: **loading skeleton, empty state, error state with retry**.

## Per-screen detail
For each screen the agent must list, before coding: data shown, actions, API calls used (from `docs/api.md`), states (loading/empty/error/success), mobile behavior.
