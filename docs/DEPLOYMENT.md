# ReadUp Production & CI/CD Deployment Guide

This document describes how ReadUp is deployed to **Firebase** (Project ID: `readup-b3408`) and how the CI/CD pipelines automate testing, building, and deployments.

---

## 1. Firebase Architecture & Project Setup

- **Project ID**: `readup-b3408`
- **Hosting Site ID**: `readup-app`
- **Project Console**: [https://console.firebase.google.com/project/readup-b3408/overview](https://console.firebase.google.com/project/readup-b3408/overview)
- **Live Production URL**: [https://readup-app.web.app](https://readup-app.web.app)
- **Alternative URL**: [https://readup-app.firebaseapp.com](https://readup-app.firebaseapp.com)

### Components
1. **Firebase Hosting**: Serves the `@readup/web` Next.js static export (`apps/web/out`) with single-page rewrites, cache rules, and strict HTTP security headers (`nosniff`, `DENY`, referrer/permissions policies), and rewrites `/api/**` to Cloud Function `api` (`us-central1`).
2. **Cloud Functions v2 (`functions/`)**: Wraps the NestJS `@readup/api` Express app inside an `onRequest` Gen 2 Cloud Function (`api`, `us-central1`, Node 22). Workspace dependencies (`@readup/reading-engine`, `@readup/types`, `@readup/api`) are packaged cleanly into `functions/dist/api` and `functions/vendor/` via `scripts/prepare-functions.mjs` so remote Cloud Build runs `npm install` without workspace protocol errors. Requires the Firebase **Blaze** billing plan.
3. **Cloud Firestore**: `(default)` database in `readup-b3408` with:
   - Composite indexes (`firestore.indexes.json`) for completed sessions and user analytics.
   - Security rules (`firestore.rules`) denying direct client access so all reads and writes go through the authenticated NestJS API + Firebase Admin SDK.
4. **Firebase Authentication**: Enable Anonymous, Email/Password and Google under Authentication → Sign-in method. Set the project support email when enabling Google. Add `readup-app.web.app` and any custom Hosting domain to Authentication → Settings → Authorized domains. The API verifies Firebase ID tokens. After deploy, open Account and check Google sign-up from a guest and Google sign-in from a second browser. [Firebase Google sign-in setup](https://firebase.google.com/docs/auth/web/google-signin)

---

## 2. CI/CD Workflows (GitHub Actions)

### Continuous Integration (`.github/workflows/ci.yml`)
Runs on every Pull Request to `main`/`dev` and push to `main`, `dev`, or `feature/**`:
- **`validate` job**: Builds `@readup/reading-engine` and `@readup/types`, runs `pnpm type-check`, and runs `pnpm lint`.
- **`test` job**: Runs Jest suites with coverage across `@readup/reading-engine`, `@readup/api`, and `@readup/web`.
- **`build` job**: Runs `pnpm build` across the monorepo and verifies `scripts/prepare-functions.mjs`, `npm --prefix functions run type-check`, and `npm --prefix functions run build`.

### Continuous Deployment (`.github/workflows/deploy.yml`)
Deploys automatically on merge to `main` or manually via `workflow_dispatch` (`all`, `hosting`, `functions`, or `firestore`):
- Builds shared workspace packages, `@readup/api`, and the `@readup/web` static export targeting `readup-b3408`.
- Deploys Firestore rules/indexes, Cloud Functions v2, and Firebase Hosting.

#### Required GitHub Repository Secrets
Add these repository secrets in GitHub Settings → Secrets and variables → Actions:
- `FIREBASE_SERVICE_ACCOUNT_READUP_B3408`: Service account JSON key with Firebase Hosting Admin (`roles/firebasehosting.admin`), Cloud Functions Developer (`roles/cloudfunctions.developer`), Service Account User (`roles/iam.serviceAccountUser`), Cloud Datastore Index Admin (`roles/datastore.indexAdmin`), and Firebase Rules Admin (`roles/firebaserules.admin`) roles so rules, indexes, functions, and hosting all deploy cleanly (or fallback `FIREBASE_TOKEN` from `firebase login:ci`).
- `NEXT_PUBLIC_FIREBASE_API_KEY`: Web API key for `readup-b3408` (defaults to the project web config if omitted).
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`: `readup-b3408`.
- `NEXT_PUBLIC_FIREBASE_APP_ID`: `1:669340538007:web:04bfca2c9fbb55279205d2`.

---

## 3. Local CLI Deployment Commands

From the `ReadUp/` monorepo root:

### Deploy Functions + Hosting + Firestore
```bash
pnpm deploy:all
```

### Deploy Backend Function Only (`readup-b3408`, requires Blaze plan)
```bash
pnpm functions:build
pnpm deploy:functions
```

### Deploy Hosting Only
```bash
pnpm deploy:hosting
```

### Deploy Firestore Rules & Indexes Only
```bash
pnpm deploy:firestore
```

---

## 4. Seed Production Firestore (`readup-b3408`)

Run the idempotent seed script against live `readup-b3408` using a `readup-b3408` Service Account JSON file:

```bash
GOOGLE_APPLICATION_CREDENTIALS=/path/to/readup-b3408-sa.json \
FIREBASE_PROJECT_ID=readup-b3408 \
SEED_CONFIRM=readup-b3408 \
pnpm --filter @readup/api seed
```

---

## 5. Alternative Container Deployment (Google Cloud Run)

If deploying `apps/api` to Cloud Run independently instead of Firebase Cloud Functions v2, build the Docker image from the `ReadUp/` monorepo root (so `packages/` and `pnpm-lock.yaml` are included in the build context):

```bash
docker build -f apps/api/Dockerfile -t gcr.io/readup-b3408/api .
docker push gcr.io/readup-b3408/api
gcloud run deploy readup-api \
  --image gcr.io/readup-b3408/api \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars NODE_ENV=production,FIREBASE_PROJECT_ID=readup-b3408,WEB_ORIGIN=https://readup-app.web.app,TRUST_PROXY=1 \
  --project readup-b3408
```

Then update `firebase.json`'s `/api/**` Hosting rewrite from `"function"` to Cloud Run (`"run": { "serviceId": "readup-api", "region": "us-central1" }`) and run `pnpm deploy:hosting` (or set `NEXT_PUBLIC_API_BASE_URL` to the Cloud Run service URL and rebuild `@readup/web`).

## Reading route smoke checks

Build the web workspace and check that `apps/web/out/read.html`, `learn.html` and `games.html` exist. Firebase Hosting serves these clean URLs through the existing static export. After a release, open each route directly and reload. On a seeded site, also open a library card with **Read untimed** and follow **Train with this passage** back to the same passage. The new local activities require the web assets. Published library text continues to require the API. The [verification record](../plan/04-verification.md) describes local acceptance evidence.
