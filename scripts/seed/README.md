# Dev data seeding

Dev-only helpers for filling a local database. Never run against anything but a
local `docker compose` stack.

## `01-departments.sql`

Inserts the core departments (Human Resources, Engineering, Finance, Marketing,
Sales, Operations, Customer Support, Legal). It is idempotent — `ON CONFLICT
(name) DO NOTHING` means already-existing departments are left untouched, so
`Human Resources` and `Engineering` (created on backend startup) are not
duplicated.

| Setting | Value |
|---|---|
| Compose service | `postgres` |
| Database | `leave_db` |
| User | read from the container's own `POSTGRES_USER` env var (set from `DB_USERNAME` in `.env`) |
| Password | never passed or stored; the container already has `POSTGRES_PASSWORD` |

The container already holds the credentials, so the file takes no password on
the command line and none is written here.

### Run it

From the repository root, with the `postgres` service up:

```sh
docker compose exec -T postgres \
  sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1' \
  < scripts/seed/01-departments.sql
```

`-T` disables TTY allocation so stdin redirection works. `ON_ERROR_STOP=1`
stops at the first error instead of continuing.

### Verify

```sh
docker compose exec postgres \
  sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT id, name FROM departments ORDER BY id;"'
```

### Notes

- Tables are created by Hibernate (`spring.jpa.hibernate.ddl-auto=update`), so
  the backend must have started at least once before seeding; otherwise the
  `departments` table does not exist yet.
- Safe to re-run at any time.

## `seed.mjs`

Seeds demo employees and announcements through the **real backend API**
(`http://localhost:8080/api`), so all business rules, validation, password
hashing, and the seeded HR account are used as-is. Node 18+ only — it uses the
built-in `fetch` and has no dependencies.

What it does:

1. Logs in as the seeded HR user (`hr@example.com`).
2. Fetches `/api/departments` and resolves department ids by name (ids are never
   hardcoded).
3. Creates 20 employees spread over 6 departments with the password
   `Welcome@123`. Employees whose email already exists are skipped, so the
   script can be re-run.
4. Creates 20 announcements (12 GENERAL, 8 POLICY, half company-wide and half
   department-targeted) with realistic bodies, expiring in 3, 14, or 60 days.
5. Archives 3 of the announcements it created.
6. Prints a summary of created / skipped / failed rows.

Requirements: the backend must be running and the departments from
`01-departments.sql` must exist (the script prints per-row errors and continues
if a department is missing). The HR account is created by the backend on
startup.

### Run it

From the repository root:

```sh
node scripts/seed/seed.mjs
```

### Notes

- Never prints tokens or passwords, only HTTP status codes and API error
  messages.
- Employees are skipped when the API reports a duplicate email. Announcements
  have no natural key, so re-running creates another 20 of them.
- Each error is printed with its HTTP status and message; the script keeps
  going and finishes with the summary.
