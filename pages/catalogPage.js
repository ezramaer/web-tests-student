import { AdvertisementListPage } from './advertisementListPage.js';

export class CatalogPage extends AdvertisementListPage {
  constructor(page) {
    super(page);
    this.searchInput = page.locator('[data-marker="search-input"]');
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
