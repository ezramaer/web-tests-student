import { randomUUID } from 'node:crypto';
import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';

async function addFromCatalog(catalog, ad) {
  const response = await catalog.search(ad.title);
  expect(response.status(), 'HTTP поиска объявления ' + ad.id).toBe(200);
  const card = catalog.card(ad.id);
  await expect(card.title).toHaveText(ad.title);
  await expect(card.heart, 'До добавления сердечко не выбрано').toHaveAttribute('aria-pressed', 'false');
  await card.toggleFavorite();
  await expect(card.heart, 'После добавления сердечко выбрано').toHaveAttribute('aria-pressed', 'true');
}

async function expectFavorite(favorites, ad) {
  const card = favorites.card(ad.id);
  await expect(card.root, 'В избранном есть карточка UUID ' + ad.id).toBeVisible();
  await expect(card.title, 'Название в избранном').toHaveText(ad.title);
  await expect(card.link, 'Ссылка содержит нужный UUID').toHaveAttribute('href', '/advertisements/' + ad.id);
  await expect(card.heart, 'Сердечко в избранном выбрано').toHaveAttribute('aria-pressed', 'true');
}

test('F1 Пустое избранное нового гостя', async ({ page }) => {
  // Arrange
  const favorites = new FavoritesPage(page);
  // Act
  await favorites.open();
  // Assert
  await expect(favorites.heading).toBeVisible();
  await expect(favorites.heading).toHaveText('Избранное');
  await expect(favorites.emptyMessage).toBeVisible();
  await expect(favorites.cards, 'У нового гостя нет избранных карточек').toHaveCount(0);
});

test('F2 Добавление объявления из каталога', async ({ page, ads }) => {
  // Arrange: продавец создаёт объявление через API; браузер остаётся гостевым.
  const ad = await ads.create();
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);
  await catalog.open();
  // Act
  await addFromCatalog(catalog, ad);
  await favorites.open();
  // Assert
  await expectFavorite(favorites, ad);
});

test('F3 Избранное сохраняется после обновления', async ({ page, ads }) => {
  // Arrange
  const ad = await ads.create();
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);
  await catalog.open();
  await addFromCatalog(catalog, ad);
  await favorites.open();
  await expectFavorite(favorites, ad);
  // Act
  await favorites.reload();
  // Assert
  await expectFavorite(favorites, ad);
});

test('F4 Удаление объявления из избранного', async ({ page, ads }) => {
  // Arrange
  const ad = await ads.create();
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);
  await catalog.open();
  await addFromCatalog(catalog, ad);
  await favorites.open();
  await expectFavorite(favorites, ad);
  // Act
  await favorites.card(ad.id).toggleFavorite();
  // Assert
  await expect(favorites.card(ad.id).root, 'Удалённая карточка исчезла').toHaveCount(0);
  await expect(favorites.cards).toHaveCount(0);
  await expect(favorites.emptyMessage).toBeVisible();
  await catalog.open();
  const response = await catalog.search(ad.title);
  expect(response.status(), 'HTTP поиска после удаления').toBe(200);
  await expect(catalog.card(ad.id).title).toHaveText(ad.title);
  await expect(catalog.card(ad.id).heart, 'Сердечко в каталоге не выбрано').toHaveAttribute('aria-pressed', 'false');
});

test('F5 Поиск без совпадений не удаляет избранное', async ({ page, ads }) => {
  test.setTimeout(60_000);
  // Arrange
  const first = await ads.create();
  const second = await ads.create({ price: 23456 });
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);
  await catalog.open();
  for (const ad of [first, second]) await addFromCatalog(catalog, ad);
  await favorites.open();
  for (const ad of [first, second]) await expectFavorite(favorites, ad);
  await expect(favorites.cards).toHaveCount(2);
  // Act
  const absentQuery = 'absent-' + randomUUID();
  await favorites.search(absentQuery);
  // Assert
  await expect(favorites.searchInput).toHaveValue(absentQuery);
  await expect(favorites.cards, 'Нет совпадений по запросу').toHaveCount(0);
  await expect(favorites.emptyMessage).toBeVisible();
  await favorites.clearSearch();
  await expect(favorites.searchInput).toHaveValue('');
  await expect(favorites.cards, 'Вернулись две карточки').toHaveCount(2);
  for (const ad of [first, second]) await expectFavorite(favorites, ad);
});
