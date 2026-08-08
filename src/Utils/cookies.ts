import Cookies from 'js-cookie';

const isSecureContext = window.location.protocol === 'https:';

export const setCookie = (key: string, value: string, days: number) => {
  Cookies.set(key, value, {
    expires: days,
    secure: isSecureContext,
    sameSite: 'Strict',
  });
};

export const getCookie = (key: string) => {
  return Cookies.get(key);
};

export const removeCookie = (key: string) => {
  return Cookies.remove(key);
};
