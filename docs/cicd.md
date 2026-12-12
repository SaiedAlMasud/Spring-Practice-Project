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
2. **build-push** — builds backend and frontend and pushes to GHCR with the
   version tag and `latest`.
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
Repository → **Packages** (right sidebar), or
`https://github.com/<owner>?tab=packages`. Images:
`ghcr.io/<owner>/<repo>-backend` and `ghcr.io/<owner>/<repo>-frontend`.

## One-time manual settings
1. **Branch protection on `main`** — Settings → Branches → require status
   checks and select **`ci-passed`** (it is the single gate; do not require
   individual jobs). Enable "Require branches to be up to date" if you want
   merge-queue style behaviour.
2. **GHCR package visibility** — after the first push, open each package →
   Package settings → Change visibility (public/private) and grant the
   repository access. The default `GITHUB_TOKEN` can push, but anonymous pulls
   only work once the package is public.
