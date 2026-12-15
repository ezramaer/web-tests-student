import { test as authTest, expect } from './auth.fixture.js';
import { makeAd } from '../helpers/adData.js';
import { createAdvertisement, deleteOwnAdvertisement, isCreateRequest } from '../helpers/advertisementsApi.js';

export const test = authTest.extend({
  // API-авторизация не меняет сессию браузера гостя.
  ads: [async ({ request, sellerAuth }, use) => {
    const ids = new Set();
    function track(id) {
      if (typeof id !== 'string' || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)) {
        throw new Error('Не получен корректный UUID созданного объявления');
      }
      ids.add(id);
    }
    const manager = {
      track,
      create: (overrides = {}) => createAdvertisement(request, sellerAuth, makeAd(overrides), track),
    };
    try {
      await use(manager);
    } finally {
      const errors = [];
      for (const id of ids) {
        try {
          await deleteOwnAdvertisement(request, sellerAuth, id);
        } catch (error) {
          errors.push(error.message);
        }
      }
      if (errors.length) throw new Error('Ошибки очистки:\n' + errors.join('\n'));
    }
  }, { timeout: 60_000 }],
  // Регистрируем ID даже при неожиданном создании в негативном тесте.
  publication: [async ({ authedPage, ads }, use) => {
    const requests = [];
    const created = [];
    const pending = [];
    const errors = [];
    function onRequest(request) {
      if (!isCreateRequest(request)) return;
      requests.push(request.url());
      pending.push((async () => {
        const response = await request.response();
        if (!response || !response.ok()) return;
        const ad = await response.json();
        ads.track(ad.id);
        created.push({ id: ad.id, status: response.status() });
      })().catch(error => errors.push(error.message)));
    }
    authedPage.on('request', onRequest);
    try {
      await use({ requests, created });
    } finally {
      authedPage.off('request', onRequest);
      await Promise.all(pending);
      if (errors.length) throw new Error('Не зарегистрирован ID публикации:\n' + errors.join('\n'));
    }
  }, { timeout: 60_000 }],
});
export { expect };
