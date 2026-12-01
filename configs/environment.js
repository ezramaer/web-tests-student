import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const envFile = fileURLToPath(new URL('../.env', import.meta.url));
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

export const baseURL = process.env.BASE_URL || 'https://testboard.avito.com';

export function loadCredentials() {
  const email = process.env.E2E_USER_EMAIL;
  const password = process.env.E2E_USER_PASSWORD;

  if (!email?.trim() || !password) {
    throw new Error('Заполните E2E_USER_EMAIL и E2E_USER_PASSWORD в локальном .env');
  }

  return { email: email.trim(), password };
}
