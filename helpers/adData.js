import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const photoPath = fileURLToPath(new URL('../assets/test-photo.png', import.meta.url));

export function makeAd(overrides = {}) {
  const unique = randomUUID();
  return {
    title: 'UI QA ' + unique,
    description: 'Тестовое объявление ' + unique,
    price: 12345,
    quantity: 3,
    ...overrides,
  };
}
