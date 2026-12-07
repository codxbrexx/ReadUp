# ReadUp API

NestJS API for ReadUp, backed by Firestore and Firebase Authentication.

Setup, scripts and deployment are described in the [root README](../../README.md); the API contract is in [docs/REQUIREMENTS.md](../../docs/REQUIREMENTS.md#7-api-contract-rest-prefix-api). With the server running, interactive docs are at http://localhost:3001/api/docs.

## Reading room integration

The untimed reader uses the existing public `GET /api/passages/:id` route with the published passage ID. Starting an untimed read, finishing a beginner lesson or playing a game creates no practice session. The browser owns personal drafts, lesson completion and game records. The graded practice API remains the source of WPM, quiz accuracy, streaks and recommendations. See the [reading plan](../../plan/README.md).
