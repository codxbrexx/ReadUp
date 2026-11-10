import { Global, Module, type OnApplicationShutdown } from '@nestjs/common';
import { APP_CONFIG, type AppConfig, loadConfig } from '../config/env';
import { closeFirebase, FIREBASE_AUTH, FIRESTORE, getDb, getFirebaseAuth } from './firebase';

@Global()
@Module({
  providers: [
    { provide: APP_CONFIG, useFactory: () => loadConfig() },
    { provide: FIRESTORE, inject: [APP_CONFIG], useFactory: (config: AppConfig) => getDb(config.firebase) },
    {
      provide: FIREBASE_AUTH,
      inject: [APP_CONFIG],
      useFactory: (config: AppConfig) => getFirebaseAuth(config.firebase),
    },
  ],
  exports: [APP_CONFIG, FIRESTORE, FIREBASE_AUTH],
})
export class FirebaseModule implements OnApplicationShutdown {
  async onApplicationShutdown(): Promise<void> {
    await closeFirebase();
  }
}
