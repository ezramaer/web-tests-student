import { randomUUID } from 'node:crypto';

export function generateUser() {
  return {
    firstName: 'Test',
    lastName: 'Student',
    email: `qa-${randomUUID()}@example.com`,
    password: `Qa!${randomUUID().replaceAll('-', '').slice(0, 12)}9`,
    birthdate: '1995-05-15',
  };
}
