import { AdvertisementListPage } from './advertisementListPage.js';

export class CatalogPage extends AdvertisementListPage {
  constructor(page) {
    super(page);
    this.searchInput = page.locator('[data-marker="search-input"]');
  }
  async open() {
    await super.open('/');
    // DOMContentLoaded не гарантирует, что каталог уже подключил обработчики.
    // В этих сценариях есть опубликованное объявление, поэтому ждём
    // первую отрисованную карточку исходной выдачи как признак готовности.
    // Для действий с тестовым объявлением по-прежнему используем его UUID.
    await this.cards.first().waitFor({ state: 'visible', timeout: 15_000 });
    await this.searchInput.waitFor({ state: 'visible' });
  }

  async search(title) {
    // Ждём новую выдачу, а не случайно проверяем старые карточки.
    const [response] = await Promise.all([
      this.page.waitForResponse(response => {
        const url = new URL(response.url());
        return response.request().method() === 'GET'
          && url.pathname === '/api/v1/advertisements'
          && url.searchParams.get('search') === title;
      }),
      this.searchInput.fill(title),
    ]);
    return response;
  }
}
