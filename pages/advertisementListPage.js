import { BasePage } from './basePage.js';
import { AdvertisementCard } from '../components/advertisementCard.js';

export class AdvertisementListPage extends BasePage {
  constructor(page) {
    super(page);
    this.cards = page.locator('[data-marker="advertisement-card"]');
  }
  card(id) {
    const link = this.page.locator('a[href="/advertisements/' + id + '"]');
    return new AdvertisementCard(this.cards.filter({ has: link }), id);
  }
}
