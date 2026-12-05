export const TOKEN_STORAGE_KEY = 'access_token';

export function getAccessToken() {
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function saveAccessToken(token) {
  if (typeof token !== 'string' || token.length === 0) {
    throw new Error('The server did not return an access token.');
  }

  window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  window.dispatchEvent(new Event('library-auth-change'));
}

export function clearAccessToken() {
  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  window.dispatchEvent(new Event('library-auth-change'));
}
