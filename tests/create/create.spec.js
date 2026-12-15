import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { makeAd } from '../../helpers/adData.js';
import { CreateAdvertisementPage } from '../../pages/createAdvertisementPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { ProfilePage } from '../../pages/profilePage.js';
import { MyAdvertisementsPage } from '../../pages/myAdvertisementsPage.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { AdvertisementPage } from '../../pages/advertisementPage.js';
import { LoginPage } from '../../pages/loginPage.js';

test('C1 Публикация: профиль, поиск и страница объявления', async ({ authedPage, publication }) => {
  test.setTimeout(60_000);
  // Arrange
  const draft = makeAd();
  const form = new CreateAdvertisementPage(authedPage);
  const main = new MainPage(authedPage);
  const profile = new ProfilePage(authedPage);
  const myAds = new MyAdvertisementsPage(authedPage);
  const catalog = new CatalogPage(authedPage);
  const details = new AdvertisementPage(authedPage);
  await form.open();

  // Act: публикация через UI, ID автоматически сохранён фикстурой.
  await form.fill(draft);
  await form.submit();

  // Assert
  await expect.poll(() => publication.created.length, { message: 'Ожидался один ID после публикации' }).toBe(1);
  const { id, status } = publication.created[0];
  expect(status, 'HTTP создания объявления').toBe(201);
  await expect(authedPage).toHaveURL(/\/my\/advertisements\/?$/);

  await test.step('Объявление есть в профиле', async () => {
    await main.openProfile();
    await expect(profile.heading).toBeVisible();
    await profile.openMyAdvertisements();
    await expect(myAds.heading).toHaveText('Мои объявления');
    await expect(myAds.titleByName(draft.title), 'Точное название в моих объявлениях').toHaveText(draft.title);
  });

  await test.step('Поиск в каталоге по полному названию', async () => {
    await catalog.open();
    const response = await catalog.search(draft.title);
    expect(response.status(), 'HTTP поиска в каталоге').toBe(200);
    await expect(catalog.searchInput).toHaveValue(draft.title);
    const card = catalog.card(id);
    await expect(card.root).toBeVisible();
    await expect(card.title, 'Название карточки из поиска').toHaveText(draft.title);
    await expect(card.link).toHaveAttribute('href', '/advertisements/' + id);
    await card.open();
  });

  await test.step('Данные на странице совпадают с введёнными', async () => {
    await expect(authedPage).toHaveURL(new RegExp('/advertisements/' + id + '/?$'));
    await expect(details.title, 'Название объявления').toHaveText(draft.title);
    await expect(details.description, 'Описание объявления').toHaveText(draft.description);
    const price = new Intl.NumberFormat('ru-RU').format(draft.price) + ' ₽';
    await expect(details.price, 'Цена объявления').toHaveText(price);
    await expect(details.quantity, 'Количество объявления').toHaveText('В наличии ' + draft.quantity + ' шт.');
    const photo = details.photo(draft.title);
    await expect(photo, 'Фотография объявления видна').toBeVisible();
    await expect.poll(() => photo.evaluate(img => img.naturalWidth), { message: 'Фотография загрузилась' }).toBeGreaterThan(0);
  });
});

test('C2 Пустая форма: три ошибки обязательных полей', async ({ authedPage, publication }) => {
  // Arrange
  const form = new CreateAdvertisementPage(authedPage);
  await form.open();
  // Act
  await form.submit();
  // Assert
  await expect(form.form).toBeVisible();
  await expect(authedPage).toHaveURL(/\/advertisements\/create\/?$/);
  for (const [locator, message] of [
    [form.titleError, 'Введите название объявления'],
    [form.descriptionError, 'Добавьте описание'],
    [form.photoError, 'Загрузите хотя бы одну фотографию'],
  ]) {
    await expect(locator, 'Ошибка обязательного поля: ' + message).toBeVisible();
    await expect(locator).toHaveText(message);
  }
  expect(publication.requests, 'Пустая форма не отправляет POST создания').toHaveLength(0);
});

async function expectDraftUnchanged(form, draft, page) {
  await expect(form.form, 'Форма остаётся открытой').toBeVisible();
  await expect(page).toHaveURL(/\/advertisements\/create\/?$/);
  await expect(form.title, 'Название осталось в форме').toHaveValue(draft.title);
  await expect(form.description, 'Описание осталось в форме').toHaveValue(draft.description);
  await expect(form.price, 'Цена осталась в форме').toHaveValue(String(draft.price));
  await expect(form.quantity, 'Количество осталось в форме').toHaveValue(String(draft.quantity));
  await expect(form.photoPreview, 'Осталась одна фотография').toHaveCount(1);
  await expect(form.photoPreview).toBeVisible();
}

test('C3 Цена 1000001: ошибка и сохранение данных', async ({ authedPage, publication }) => {
  // Arrange
  const draft = makeAd({ price: 1_000_001 });
  const form = new CreateAdvertisementPage(authedPage);
  await form.open();
  await form.fill(draft);
  // Act
  await form.submit();
  // Assert
  await expect(form.priceError).toBeVisible();
  await expect(form.priceError).toHaveText('Цена не должна превышать 1 000 000 ₽');
  await expectDraftUnchanged(form, draft, authedPage);
  expect(publication.requests, 'При невалидной цене POST создания запрещён').toHaveLength(0);
});

test('C4 Количество 101: ошибка и сохранение данных', async ({ authedPage, publication }) => {
  // Arrange
  const draft = makeAd({ quantity: 101 });
  const form = new CreateAdvertisementPage(authedPage);
  await form.open();
  await form.fill(draft);
  // Act
  await form.submit();
  // Assert
  await expect(form.quantityError).toBeVisible();
  await expect(form.quantityError).toHaveText('Количество не должно превышать 100');
  await expectDraftUnchanged(form, draft, authedPage);
  expect(publication.requests, 'При невалидном количестве POST создания запрещён').toHaveLength(0);
});

test('C5 Гость перенаправляется на вход', async ({ page }) => {
  // Arrange
  const form = new CreateAdvertisementPage(page);
  const login = new LoginPage(page);
  // Act
  await form.open();
  // Assert
  await expect(page).toHaveURL(/\/auth\/login\/?(?:\?.*)?$/);
  await expect(login.heading).toBeVisible();
  await expect(login.heading).toHaveText('Вход в аккаунт');
});
