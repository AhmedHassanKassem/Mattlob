import type { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getCookie, removeCookie } from '../Utils/cookies';

vi.mock('../Utils/cookies', () => ({
  getCookie: vi.fn(),
  removeCookie: vi.fn(),
}));

const mockedGetCookie = vi.mocked(getCookie);
const mockedRemoveCookie = vi.mocked(removeCookie);

type RequestHandlers = {
  onFulfilled: (config: InternalAxiosRequestConfig) => InternalAxiosRequestConfig;
  onRejected: (error: unknown) => Promise<never>;
};

type ResponseHandlers = {
  onFulfilled: <T>(response: T) => T;
  onRejected: (error: unknown) => Promise<never>;
};

const loadInterceptors = async () => {
  const requestUse = vi.fn();
  const responseUse = vi.fn();

  vi.doMock('axios', () => ({
    default: {
      create: vi.fn(() => ({
        interceptors: {
          request: { use: requestUse },
          response: { use: responseUse },
        },
      })),
    },
  }));

  vi.resetModules();
  await import('./axios');

  return {
    request: {
      onFulfilled: requestUse.mock.calls[0][0],
      onRejected: requestUse.mock.calls[0][1],
    } as RequestHandlers,
    response: {
      onFulfilled: responseUse.mock.calls[0][0],
      onRejected: responseUse.mock.calls[0][1],
    } as ResponseHandlers,
  };
};

const errorWithStatus = (status: number) =>
  ({ response: { status } }) as AxiosError;

const setPathname = (pathname: string) => {
  Object.defineProperty(window, 'location', {
    configurable: true,
    value: { pathname, href: pathname },
  });
};

describe('axios instance interceptors', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setPathname('/profile');
  });

  it('attaches the bearer token from cookies to outgoing requests', async () => {
    mockedGetCookie.mockReturnValue('cookie-token');
    const { request } = await loadInterceptors();

    const config = request.onFulfilled({ headers: {} } as InternalAxiosRequestConfig);

    expect(config.headers.Authorization).toBe('Bearer cookie-token');
  });

  it('leaves the headers untouched when there is no token', async () => {
    mockedGetCookie.mockReturnValue(undefined);
    const { request } = await loadInterceptors();

    const config = request.onFulfilled({ headers: {} } as InternalAxiosRequestConfig);

    expect(config.headers.Authorization).toBeUndefined();
  });

  it('rejects request errors unchanged', async () => {
    const { request } = await loadInterceptors();
    const error = new Error('request failed');

    await expect(request.onRejected(error)).rejects.toBe(error);
  });

  it('passes successful responses through', async () => {
    const { response } = await loadInterceptors();
    const res = { data: 'ok' };

    expect(response.onFulfilled(res)).toBe(res);
  });

  it('clears the token and redirects to login on a 401', async () => {
    const { response } = await loadInterceptors();

    await expect(response.onRejected(errorWithStatus(401))).rejects.toBeDefined();
    expect(mockedRemoveCookie).toHaveBeenCalledWith('token');
    expect(window.location.href).toBe('/login');
  });

  it('redirects only once even after repeated 401s', async () => {
    const { response } = await loadInterceptors();

    await expect(response.onRejected(errorWithStatus(401))).rejects.toBeDefined();
    setPathname('/profile');
    await expect(response.onRejected(errorWithStatus(401))).rejects.toBeDefined();

    expect(mockedRemoveCookie).toHaveBeenCalledTimes(1);
    expect(window.location.href).toBe('/profile');
  });

  it.each(['/login', '/register', '/home', '/verify', '/forgotPassword', '/resetPassword'])(
    'does not redirect on a 401 raised from %s',
    async (pathname) => {
      setPathname(pathname);
      const { response } = await loadInterceptors();

      await expect(response.onRejected(errorWithStatus(401))).rejects.toBeDefined();

      expect(mockedRemoveCookie).not.toHaveBeenCalled();
      expect(window.location.href).toBe(pathname);
    },
  );

  it('leaves non-401 failures alone', async () => {
    const { response } = await loadInterceptors();
    const error = errorWithStatus(500);

    await expect(response.onRejected(error)).rejects.toBe(error);
    expect(mockedRemoveCookie).not.toHaveBeenCalled();
  });

  it('tolerates errors without a response object', async () => {
    const { response } = await loadInterceptors();
    const error = new Error('offline');

    await expect(response.onRejected(error)).rejects.toBe(error);
    expect(mockedRemoveCookie).not.toHaveBeenCalled();
  });
});
