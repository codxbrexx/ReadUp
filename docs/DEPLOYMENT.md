# ReadUp Production & CI/CD Deployment Guide

This document describes how ReadUp is deployed to **Firebase** (Project ID: `readup-b3408`) and how the CI/CD pipelines automate testing, building, and deployments.

---

## 1. Firebase Architecture & Project Setup

- **Project ID**: `readup-b3408`
- **Hosting Site ID**: `readup-app`
- **Project Console**: [https://console.firebase.google.com/project/readup-b3408/overview](https://console.firebase.google.com/project/readup-b3408/overview)
- **Live Production URL**: [https://readup-app.web.app](https://readup-app.web.app)
- **Alternative URL**: [https://readup-app.firebaseapp.com](https://readup-app.firebaseapp.com)

### Components Deployed
1. **Firebase Hosting**: High-speed CDN edge hosting for `@readup/web` static assets and single-page routing with strict HTTP security headers (`nosniff`, `DENY` clickjacking protection, HSTS, and fine-grained permissions policy).
2. **Cloud Firestore**: Default database initialized in `readup-b3408` with:
   - Composite indexes (`firestore.indexes.json`) for reading sessions and user metrics.
   - Security rules (`firestore.rules`) completely restricting direct client writes in favor of authenticated API transactions.
3. **Firebase Authentication**: User accounts, anonymous guest sessions, and token verification.

---

## 2. CI/CD Workflows (GitHub Actions)

### Continuous Integration (`.github/workflows/ci.yml`)
Runs automatically on every Pull Request and push to `main`, `dev`, or `feature/*` branches:
- **`validate` job**: Installs dependencies with `pnpm --frozen-lockfile`, compiles shared types and reading engine, and enforces TypeScript typechecking and ESLint linting.
- **`test` job**: Executes Jest test suites with code coverage across:
  - Reading Engine metrics, text processing, CEFR calculations.
  - API validation and quiz grading logic.
  - Web client formatting and admin form tests.
- **`build` job**: Verifies end-to-end production compilation for Turborepo, NestJS, and Next.js.

### Continuous Deployment (`.github/workflows/deploy.yml`)
Deploys automatically on merge to `main` or via manual trigger (`workflow_dispatch`):
- Builds production bundles with the `readup-b3408` Firebase configuration.
- Deploys static hosting, Firestore rules, and indexes.

#### Required GitHub Repository Secrets
To enable automated deployments via GitHub Actions, add these repository secrets:
- `FIREBASE_TOKEN`: A CI deployment token generated via `firebase login:ci`.
- `NEXT_PUBLIC_FIREBASE_API_KEY`: `AIzaSyAvl6g6eAUE445fTN2eCQ0L01LQsKPQjdU`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`: `readup-b3408`
- `NEXT_PUBLIC_FIREBASE_APP_ID`: `1:669340538007:web:04bfca2c9fbb55279205d2`

---

## 3. Local CLI Deployment Commands

From the `ReadUp/` monorepo root:

### Deploy Hosting Only
```bash
pnpm --filter @readup/web build
firebase deploy --only hosting --project readup-b3408
```

### Deploy Firestore Rules & Indexes Only
```bash
firebase deploy --only firestore:rules,firestore:indexes --project readup-b3408
```

### Deploy Everything
```bash
pnpm build
firebase deploy --project readup-b3408
```

---

## 4. API Deployment (Google Cloud Run)

The NestJS backend API (`apps/api`) can run as a serverless container on Cloud Run in the same GCP project (`readup-b3408`):

```bash
# Build and deploy container to Cloud Run
gcloud builds submit --tag gcr.io/readup-b3408/api apps/api --project readup-b3408
gcloud run deploy readup-api \
  --image gcr.io/readup-b3408/api \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --project readup-b3408
```
