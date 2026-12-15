export class BasePage {
  constructor(page) {
    this.page = page;
  }

  async open(path = '/') {
    // Готовность нужных элементов проверяется локаторами и expect в тестах.
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }
}
