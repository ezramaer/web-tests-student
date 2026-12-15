import { AdvertisementListPage } from './advertisementListPage.js';

export class FavoritesPage extends AdvertisementListPage {
  constructor(page) {
    super(page);
    this.heading = page.locator('[data-marker="favorites-title"]');
    this.emptyMessage = page.getByText('В избранном пока пусто', { exact: true });
    this.searchInput = page.locator('[data-marker="favorites-search"]');
  }
  async open() { await super.open('/favorites'); }
  async search(query) { await this.searchInput.fill(query); }
  async clearSearch() { await this.searchInput.clear(); }
  async reload() { await this.page.reload(); }
}
