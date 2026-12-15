import { test, expect } from '../../fixtures/auth.fixture.js';
import { loadCredentials } from '../../configs/environment.js';
import { generateUser } from '../../helpers/testData.js';
import { MainPage } from '../../pages/mainPage.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { ProfilePage } from '../../pages/profilePage.js';
import { RegistrationPage } from '../../pages/registrationPage.js';

test('Пустая форма', async ({ page }) => {
  // Arrange
  const main = new MainPage(page);
  const popup = new LoginPopupPage(page);
  await main.open();
  await main.openLogin();

  // Act
  await popup.submit();

  // Assert
  await expect(popup.emailError).toBeVisible();
  await expect(popup.emailError).toHaveText('Email обязателен');
  await expect(popup.passwordError).toBeVisible();
  await expect(popup.passwordError).toHaveText('Пароль обязателен');
});

test('Вход через API', async ({ authedPage }) => {
  // Arrange: фикстура подготовила авторизацию до первого перехода.
  const { email } = loadCredentials();
  const main = new MainPage(authedPage);
  const profile = new ProfilePage(authedPage);
  await main.open();

  // Act
  await main.openProfile();

  // Assert
  await expect(authedPage).toHaveURL(/\/my\/profile\/?$/);
  await expect(profile.heading).toBeVisible();
  await expect(profile.email).toBeVisible();
  await expect(profile.email).toHaveText(email);
});

test('Регистрация', async ({ page }) => {
  // Arrange
  const user = generateUser();
  const main = new MainPage(page);
  const popup = new LoginPopupPage(page);
  const registration = new RegistrationPage(page);
  const profile = new ProfilePage(page);
  await main.open();
  await main.openLogin();

  // Act
  await popup.openRegistration();
  await expect(page).toHaveURL(/\/auth\/register\/?$/);
  await registration.fill(user);
  await registration.submit();
  await page.waitForURL(url => url.pathname === '/');
  await main.openProfile();

  // Assert
  await expect(page).toHaveURL(/\/my\/profile\/?$/);
  await expect(profile.heading).toBeVisible();
  await expect(profile.email).toBeVisible();
  await expect(profile.email).toHaveText(user.email);
});
