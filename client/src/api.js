import { getAccessToken } from './auth.js';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(
  /\/+$/,
  '',
);

async function getJson(path, signal) {
  const response = await fetch(`${API_URL}${path}`, { signal });
  if (!response.ok) {
    throw new Error(`The library service returned an error (${response.status}).`);
  }
  return response.json();
}

export function getBooks({ genreId, search }, signal) {
  const query = new URLSearchParams({ page: '1', limit: '100' });
  if (genreId) query.set('genreId', genreId);
  if (search) query.set('search', search);
  return getJson(`/books?${query}`, signal);
}

export function getBook(id, signal) {
  return getJson(`/books/${encodeURIComponent(id)}`, signal);
}

export function getGenres(signal) {
  return getJson('/genres', signal);
}

export function getSpaces(signal) {
  return getJson('/bookings/spaces', signal);
}

async function sendJson(path, data, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(data),
  });
  const result = await response.json();

  if (!response.ok) {
    const message = Array.isArray(result.message)
      ? result.message.join(', ')
      : result.message;
    throw new Error(message || `The library service returned an error (${response.status}).`);
  }

  return result;
}

export function postJson(path, data) {
  return sendJson(path, data);
}

export function postAuthenticatedJson(path, data) {
  return sendJson(path, data, getAccessToken());
}
