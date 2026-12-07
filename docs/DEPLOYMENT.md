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
1. **Firebase Hosting** serves the static export from `apps/web/out`.
2. **Render** runs the NestJS backend. The web build uses `NEXT_PUBLIC_API_URL=https://readup-api-yi28.onrender.com/api`. Set this in any existing production env file before building locally.
3. **Cloud Firestore**: `(default)` database in `readup-b3408` with:
   - Composite indexes (`firestore.indexes.json`) for completed sessions and user analytics.
   - Security rules (`firestore.rules`) denying direct client access so all reads and writes go through the authenticated NestJS API + Firebase Admin SDK.
4. **Firebase Authentication**: Enable Anonymous, Email/Password and Google under Authentication → Sign-in method. Set the project support email when enabling Google. Add `readup-app.web.app` and any custom Hosting domain to Authentication → Settings → Authorized domains. The API verifies Firebase ID tokens. After deploy, open Account and check Google sign-up from a guest and Google sign-in from a second browser. [Firebase Google sign-in setup](https://firebase.google.com/docs/auth/web/google-signin)

---

## 2. CI/CD Workflows (GitHub Actions)

### Continuous Integration (`.github/workflows/ci.yml`)
Runs on every Pull Request to `main`/`dev` and push to `main`, `dev`, or `feature/**`:
- **`validate` job**: Builds `@readup/reading-engine` and `@readup/types`, runs `pnpm type-check`, and runs `pnpm lint`.
- **`test` job**: Runs Jest suites with coverage across `@readup/reading-engine` and `@readup/web`.
- **`build` job**: Runs `pnpm build` across the monorepo.

### Continuous Deployment (`.github/workflows/deploy.yml`)
Deploys automatically on merge to `main` or manually via `workflow_dispatch` (`all`, `hosting`, or `firestore`):
- Builds shared workspace packages and the `@readup/web` static export targeting `readup-b3408`.
- Deploys Firestore rules/indexes, and Firebase Hosting.

#### Required GitHub Repository Secrets
Add these repository secrets in GitHub Settings → Secrets and variables → Actions:
- `FIREBASE_SERVICE_ACCOUNT_READUP_B3408`: Service account JSON key with Firebase Hosting Admin (`roles/firebasehosting.admin`), Cloud Datastore Index Admin (`roles/datastore.indexAdmin`), and Firebase Rules Admin (`roles/firebaserules.admin`) roles so rules, indexes, and hosting all deploy cleanly (or fallback `FIREBASE_TOKEN` from `firebase login:ci`).
- `NEXT_PUBLIC_FIREBASE_API_KEY`: Web API key for `readup-b3408` (defaults to the project web config if omitted).
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`: `readup-b3408`.
- `NEXT_PUBLIC_FIREBASE_APP_ID`: `1:669340538007:web:04bfca2c9fbb55279205d2`.

---

## 3. Local CLI Deployment Commands

From the `ReadUp/` monorepo root:

### Deploy Hosting + Firestore
```bash
pnpm deploy:all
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

## 5. Render API

Use Docker with the repository root as the build context and `./apps/api/Dockerfile` as the Dockerfile path. Set `NODE_ENV=production`, `FIREBASE_PROJECT_ID=readup-b3408`, and `WEB_ORIGIN=https://readup-app.web.app,https://readup-app.firebaseapp.com`. Configure the Firebase Admin credentials described in `apps/api/.env.production.example`. Check `/api/health` for `status: ok` and `firestore: up`.

## Reading route smoke checks

Build the web workspace and check that `apps/web/out/read.html`, `learn.html` and `games.html` exist. Firebase Hosting serves these clean URLs through the existing static export. After a release, open each route directly and reload. On a seeded site, also open a library card with **Read untimed** and follow **Train with this passage** back to the same passage. The new local activities require the web assets. Published library text continues to require the API. The [verification record](../plan/04-verification.md) describes local acceptance evidence.
