import { Timestamp } from 'firebase-admin/firestore';
import { Collections, getDb } from '../firebase/firebase';
import { loadScriptConfig } from './script-env';

/** Usage: pnpm make-admin <learner-id>. The learner ID is shown on the profile page. */
async function main(): Promise<void> {
  const uid = process.argv[2]?.trim();
  if (!uid || !/^[A-Za-z0-9_-]{6,128}$/.test(uid)) {
    throw new Error('Usage: pnpm make-admin <learner-id>  (copy the ID from the profile page)');
  }

  const config = loadScriptConfig();
  const ref = getDb(config.firebase).collection(Collections.users).doc(uid);
  const snapshot = await ref.get();
  if (!snapshot.exists) {
    throw new Error(
      `No learner "${uid}" in project "${config.firebase.projectId}". Open the app once so the profile exists.`,
    );
  }

  await ref.update({ role: 'ADMIN', updatedAt: Timestamp.now() });
  console.log(
    `Learner ${uid} is now an administrator in "${config.firebase.projectId}". Reload the app to see Admin.`,
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
