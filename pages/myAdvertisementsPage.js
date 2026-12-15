import { BasePage } from './basePage.js';

export class MyAdvertisementsPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.locator('[data-marker="my-ads-title"]');
    this.cards = page.locator('[data-marker="my-ad-card"]');
  }
  titleByName(title) {
    return this.cards.filter({ has: this.page.getByText(title, { exact: true }) })
      .locator('[data-marker="my-ad-card-title"]');
  }
}
