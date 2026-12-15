export class AdvertisementCard {
  constructor(root, id) {
    this.root = root;
    this.title = root.locator('[data-marker="ad-card-title"]');
    this.link = root.locator('a[href="/advertisements/' + id + '"]');
    this.heart = root.locator('[data-marker="favorite-button"]');
  }
  async open() { await this.link.click(); }
  async toggleFavorite() { await this.heart.click(); }
}
