import { readFile } from 'node:fs/promises';
import { photoPath } from './adData.js';

const endpoint = '/api/v1/advertisement';
const headers = auth => ({ Authorization: 'Bearer ' + auth.token });

export function isCreateRequest(request) {
  return request.method() === 'POST' && new URL(request.url()).pathname === endpoint;
}

export async function createAdvertisement(request, auth, data, track) {
  const response = await request.post(endpoint, {
    headers: headers(auth),
    multipart: {
      title: data.title,
      description: data.description,
      price: String(data.price),
      quantity: String(data.quantity),
      photos: {
        name: 'test-photo.png',
        mimeType: 'image/png',
        buffer: await readFile(photoPath),
      },
    },
  });
  if (!response.ok()) throw new Error('Создание «' + data.title + '»: HTTP ' + response.status());
  const ad = await response.json();
  // ID сохраняется до остальных проверок ответа.
  track(ad.id);
  if (response.status() !== 201 || ad.title !== data.title || ad.user_id !== auth.user.id) {
    throw new Error('Неожиданный контракт создания: ID ' + ad.id + ', HTTP ' + response.status());
  }
  return ad;
}

export async function deleteOwnAdvertisement(request, auth, id) {
  const response = await request.get(endpoint, { params: { id }, headers: headers(auth) });
  if (response.status() === 404) return;
  if (response.status() !== 200) throw new Error('Очистка: GET ' + id + ', HTTP ' + response.status());
  const ad = await response.json();
  if (ad.id !== id || !auth.user.id || ad.user_id !== auth.user.id) {
    throw new Error('Очистка: ID или владелец ' + id + ' не подтверждён; удаление запрещено');
  }
  const deleted = await request.delete(endpoint, { params: { id }, headers: headers(auth) });
  if (deleted.status() !== 204) throw new Error('Очистка: DELETE ' + id + ', HTTP ' + deleted.status());
}
