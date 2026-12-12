# CI/CD

Three workflows live in `.github/workflows/`. Nothing deploys automatically.

## `ci.yml` — on pull requests to `main` and pushes to `main`
Runs jobs in parallel, then a `ci-passed` gate:

- **backend-test** — JDK 26 (Temurin) + Gradle cache, a throwaway `postgres:17`
  service, then `./gradlew build`. Test report is uploaded as an artifact.
- **frontend-check** — pnpm 9.15.9 + Node 24, `pnpm install --frozen-lockfile`,
  `pnpm lint`, `pnpm build`.
- **secret-scan** — gitleaks over full history.
- **dependency-review** — PRs only.
- **docker-build-check** — builds both Dockerfiles (no push) and validates
  `docker compose config`.
- **ci-passed** — fails if any required job failed or was cancelled.

## `cd.yml` — on tags `v*` and manual dispatch
Publish only; no servers, no SSH.

1. **verify** — refuses to publish unless `ci.yml` passed on the tagged commit
   (skipped for manual runs).
2. **build-push** — builds backend and frontend and pushes to Docker Hub with
   the version tag, `sha-*`, and `latest`.
3. **scan-images** — Trivy, fails on CRITICAL (fixed) vulnerabilities.
4. **release** — GitHub Release with generated notes and the image names.

## `codeql.yml` — on PRs, pushes to `main`, weekly
CodeQL analysis for `java-kotlin` and `javascript-typescript`; results go to
the repository's Security → Code scanning tab.

## Making a release
CI must be green on the commit first, then:

```sh
git tag v1.0.0
git push origin v1.0.0
```

The release workflow verifies CI, pushes images, scans them, and drafts the
GitHub Release.

## Where the images appear
Docker Hub, under your account: `https://hub.docker.com/u/<username>`.
Following `compose.yaml`, the repositories are
`<username>/internal-announcements-backend` and
`<username>/internal-announcements-frontend`.

## One-time manual settings
1. **Branch protection on `main`** — Settings → Branches → require status
   checks and select **`ci-passed`** (it is the single gate; do not require
   individual jobs). Enable "Require branches to be up to date" if you want
   merge-queue style behaviour.
2. **Docker Hub secrets** — Settings → Secrets and variables → Actions → New
   repository secret:
   - `DOCKERHUB_USERNAME` — your Docker Hub account name (must match the
     `saiedalmasud1/...` images in `compose.yaml`).
   - `DOCKERHUB_TOKEN` — a Docker Hub access token (Account settings → Security
     → New access token) with **Read & Write** permission.
   Never commit these values or put them in `.env`.
