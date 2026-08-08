import { jwtDecode } from 'jwt-decode';
import { getCookie, removeCookie } from './cookies';

interface IJwtPayload {
  exp?: number;
}

export const isTokenValid = (token?: string | null): boolean => {
  if (!token) return false;
  try {
    const { exp } = jwtDecode<IJwtPayload>(token);
    if (!exp) return false;
    return exp * 1000 > Date.now();
  } catch {
    return false;
  }
};

/**
 * Returns the stored token only when it is a well formed, unexpired JWT.
 * Malformed or expired tokens are cleared so stale credentials cannot be
 * used to render authenticated views.
 */
export const getValidToken = (): string | undefined => {
  const token = getCookie('token');
  if (isTokenValid(token)) return token;
  if (token) removeCookie('token');
  return undefined;
};

const OAUTH_STATE_KEY = 'oauthState';

const randomState = (): string => {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
};

/**
 * Creates a single-use, unguessable OAuth `state` value bound to a provider so
 * the callback can be verified against a request this browser actually made.
 */
export const createOAuthState = (provider: string): string => {
  const state = `${provider}.${randomState()}`;
  sessionStorage.setItem(OAUTH_STATE_KEY, state);
  return state;
};

export const consumeOAuthState = (state: string | null): string | null => {
  const expected = sessionStorage.getItem(OAUTH_STATE_KEY);
  sessionStorage.removeItem(OAUTH_STATE_KEY);
  if (!state || !expected || state !== expected) return null;
  return state.split('.')[0];
};
