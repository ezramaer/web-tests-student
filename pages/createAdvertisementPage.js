import { BasePage } from './basePage.js';
import { photoPath } from '../helpers/adData.js';

export class CreateAdvertisementPage extends BasePage {
  constructor(page) {
    super(page);
    this.form = page.locator('[data-marker="create-ad-form"]');
    const field = name => this.form.locator('[data-marker="' + name + '"]');
    this.title = field('title-input');
    this.description = field('description-input');
    this.price = field('price-input');
    this.quantityToggle = field('quantity-toggle');
    this.quantity = field('quantity-input');
    this.photoInput = field('photo-input');
    this.photoPreview = this.form.locator('[data-marker^="new-photo-preview-"]');
    this.submitButton = field('submit-button');
    this.titleError = field('title-error');
    this.descriptionError = field('description-error');
    this.photoError = field('photo-error');
    this.priceError = field('price-error');
    this.quantityError = field('quantity-error');
  }
  async open() { await super.open('/advertisements/create'); }
  async fill(data) {
    await this.title.fill(data.title);
    await this.description.fill(data.description);
    await this.price.fill(String(data.price));
    await this.quantityToggle.click();
    await this.quantity.fill(String(data.quantity));
    await this.photoInput.setInputFiles(photoPath);
  }
  async submit() { await this.submitButton.click(); }
}
