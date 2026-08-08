import Cookies from 'js-cookie';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getCookie, removeCookie, setCookie } from './cookies';

vi.mock('js-cookie', () => ({
  default: {
    set: vi.fn(),
    get: vi.fn(),
    remove: vi.fn(),
  },
}));

const mockedCookies = vi.mocked(Cookies);

describe('cookies utils', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('sets a cookie with expiry and Lax same-site options', () => {
    setCookie('token', 'abc', 7);

    expect(mockedCookies.set).toHaveBeenCalledWith('token', 'abc', {
      expires: 7,
      secure: false,
      sameSite: 'Lax',
    });
  });

  it('reads a cookie value', () => {
    mockedCookies.get.mockReturnValue('abc' as unknown as ReturnType<typeof Cookies.get>);

    expect(getCookie('token')).toBe('abc');
    expect(mockedCookies.get).toHaveBeenCalledWith('token');
  });

  it('returns undefined for a missing cookie', () => {
    mockedCookies.get.mockReturnValue(undefined as unknown as ReturnType<typeof Cookies.get>);

    expect(getCookie('missing')).toBeUndefined();
  });

  it('removes a cookie', () => {
    removeCookie('token');

    expect(mockedCookies.remove).toHaveBeenCalledWith('token');
  });
});
