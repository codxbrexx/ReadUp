import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { type AppConfig, loadConfig } from '../config/env';

/** Command-line scripts run outside Nest, so they load apps/api/.env themselves. */
export function loadScriptConfig(): AppConfig {
  const envFile = resolve(__dirname, '../../.env');
  if (existsSync(envFile)) process.loadEnvFile(envFile);
  return loadConfig();
}
