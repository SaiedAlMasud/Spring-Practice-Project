# API Contract (backend is fixed; UI must adapt to it)

Base URL: `http://localhost:8080`. All bodies are JSON. Send `Authorization: Bearer <accessToken>` on every endpoint except `/api/auth/**`.

## Auth model
- Access token: JWT, valid 1 hour, returned by login/refresh.
- Refresh token: HttpOnly cookie (SameSite=Lax, path `/api/auth`). Axios must use `withCredentials: true` for `/api/auth/*`.
- If a request returns 401 → try `POST /api/auth/refresh` once → retry; else go to login.
- If `mustChangePassword` is true after login → force the user to the change-password screen before anything else.

## Error format (all errors)
```json
{ "status": 400, "message": "Title is required", "timestamp": "2026-12-08T10:00:00" }
```
Common codes: 400 validation, 401 not logged in, 403 no permission, 404 not found, 409 already acknowledged / conflict, 429 account locked (5 wrong passwords → 5 min lock).

## Auth — `/api/auth` (public)
| Method | Path | Body | Response |
|---|---|---|---|
| POST | /api/auth/login | `{ email, password }` | `{ token, email, role: "HR"\|"EMPLOYEE", mustChangePassword }` + refresh cookie |
| POST | /api/auth/refresh | (cookie) | `{ token, email, role, mustChangePassword }` |
| POST | /api/auth/logout | (cookie) | empty |

## Account
| POST | /api/account/change-password | `{ currentPassword, newPassword }` (8–72 chars) | empty |

## Announcements — `/api/announcements`
Types: `GENERAL`, `POLICY`.

AnnouncementResponse:
```json
{ "id": 1, "title": "", "body": "", "type": "POLICY", "targetDepartmentId": null,
  "targetDepartmentName": null, "createdByEmail": "", "expiresAt": "ISO",
  "archived": false, "acknowledged": false, "createdAt": "ISO" }
```
| Method | Path | Role | Notes |
|---|---|---|---|
| GET | /api/announcements?type=&search=&page=&size=10&sort=createdAt,desc | any | Employee feed. Returns Spring `Page<AnnouncementResponse>` (`content`, `totalPages`, `totalElements`, `number`, `size`, `first`, `last`) |
| GET | /api/announcements/manage?type=&search=&page=&size= | HR | All announcements incl. archived, same Page shape |
| GET | /api/announcements/{id} | any | single announcement (404 if not visible to you) |
| POST | /api/announcements | HR | body below → 201 + AnnouncementResponse |
| PUT | /api/announcements/{id} | HR | same body as POST |
| PATCH | /api/announcements/{id}/archive | HR | archives it |
| POST | /api/announcements/{id}/acknowledge | any | → `{ announcementId, message, readAt }`; 409 if already acknowledged |
| GET | /api/announcements/{id}/acknowledgement-tracking | HR | → `{ announcementId, title, totalEmployees, acknowledgedCount, pendingCount, completionPercentage }` |

Create/Update body:
```json
{ "title": "max 200, required", "body": "required", "type": "GENERAL|POLICY",
  "targetDepartmentId": null, "expiresAt": "ISO datetime, must be in the future" }
```
`targetDepartmentId = null` means all departments.

## Dashboards
| GET | /api/dashboard | HR | `{ totalEmployees, totalAnnouncements, activeAnnouncements, archivedAnnouncements, expiredAnnouncements, announcementsThisMonth, generalAnnouncements, policyAnnouncements, dailyActivity:[{date,count}], monthlyActivity:[{month,count}], recentAnnouncements:[{id,title,preview,type,status,targetDepartmentName,createdByEmail,createdAt,expiresAt}], policyProgress:[{announcementId,title,totalEmployees,acknowledgedCount,completionPercentage}] }` |
| GET | /api/dashboard/employee | any | `{ totalActive, generalCount, policyCount, policiesAcknowledged, policiesPending, newThisWeek, recentAnnouncements:[Item], pendingPolicies:[Item] }`, Item = `{id,title,preview,type,createdAt,expiresAt,acknowledged}` |

## Departments
| GET | /api/departments | any | `[{ id, name }]` |

## Employees (HR only)
| Method | Path | Body | Response |
|---|---|---|---|
| GET | /api/employees | | `[{ id, name, email, role, departmentId, departmentName, active }]` |
| POST | /api/employees | `{ name (≤100), email, password (8–72), departmentId }` | EmployeeResponse |
| PATCH | /api/employees/{id}/status?active=true\|false | | empty |
| PATCH | /api/employees/{id}/password | `{ newPassword }` | empty (user must change it on next login) |

> NOTE: verify exact JSON of Page/Employee create responses against the running app. If a field here differs from reality, trust the running app and tell the maintainer.
