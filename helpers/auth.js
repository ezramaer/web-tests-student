import { baseURL } from '../configs/environment.js';

export async function login(request, credentials) {
  const response = await request.post('/api/v1/auth/login', { data: credentials });

  if (!response.ok()) {
    throw new Error(`Авторизация через API: HTTP ${response.status()}`);
  }

  const auth = await response.json();
  if (typeof auth.token !== 'string' || !auth.token || !auth.user) {
    throw new Error('API не вернул токен или данные пользователя');
  }

  return auth;
}

export async function applyAuthToLocalStorage(page, { token, user }) {
  // Скрипт выполняется до загрузки приложения, только на тестовом домене.
  await page.addInitScript(({ origin, token, user }) => {
    if (location.origin !== origin) return;

    localStorage.setItem('auth_token', token);
    localStorage.setItem('auth_user', JSON.stringify(user));
    localStorage.setItem('auth-storage', JSON.stringify({
      state: { user, token },
      version: 0,
    }));
  }, { origin: new URL(baseURL).origin, token, user });
}
