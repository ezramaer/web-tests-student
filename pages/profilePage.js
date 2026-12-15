import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    this.myAdvertisementsLink = page.locator('[data-marker="my-ads-link"]');
    this.heading = page.getByRole('heading', { name: 'Профиль и настройки', exact: true });
    this.email = page.getByText('Email:', { exact: true })
      .locator('xpath=following-sibling::span[1]');
  }

  async openMyAdvertisements() {
    await this.myAdvertisementsLink.click();
  }
}
