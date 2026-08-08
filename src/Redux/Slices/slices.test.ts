import { describe, expect, it } from 'vitest';
import { ICVData, IUser } from '../../Interfaces/interface';
import cvDataReducer, {
  clearLocalCart,
  setCartLoading,
  setLocalCart,
} from './cvDataSlice';
import foundCvReducer, { clearLocalCart as clearFoundCv, setFoundCv } from './foundCv';
import isDarkReducer, { clearIsDarkState, setIsDarkState } from './isDarkSlice';
import langReducer, { clearLangSlice, setLangSlice } from './langSlice';
import resumeColorReducer, { clearResumeColor, setResumeColor } from './resumeColorSlice';
import resumeLangReducer, {
  clearResumeLangSlice,
  setResumeLangSlice,
} from './resumeLang';
import tempImageReducer, { setResumeHasImage } from './tempSliceImage';
import tempsReducer, { clearStoredTemplates, setStoredTemplates } from './tempsSlice';
import tokenReducer, { clearTokenValue, setTokenValue } from './tokenSlice';
import totalPagesReducer, { clearTotalPagesNum, setTotalPagesNum } from './totalPages';
import userReducer, { clearFoundUser, setFoundUser } from './userSlice';

const unknownAction = { type: 'unknown/action' };

const initialOf = <S>(reducer: (state: S | undefined, action: { type: string }) => S) =>
  reducer(undefined, unknownAction);

describe('cvDataSlice', () => {
  const cvs: ICVData[] = [{ temp_id: 1, color: '#fff' }];

  it('starts empty and loading', () => {
    expect(initialOf(cvDataReducer)).toEqual({ localStorageCv: [], loadingCv: true });
  });

  it('stores the local cv list and stops loading', () => {
    expect(cvDataReducer(undefined, setLocalCart(cvs))).toEqual({
      localStorageCv: cvs,
      loadingCv: false,
    });
  });

  it('clears the list without touching the loading flag', () => {
    const state = cvDataReducer({ localStorageCv: cvs, loadingCv: false }, clearLocalCart());

    expect(state).toEqual({ localStorageCv: [], loadingCv: false });
  });

  it('toggles the loading flag', () => {
    expect(cvDataReducer(undefined, setCartLoading(false)).loadingCv).toBe(false);
    expect(cvDataReducer(undefined, setCartLoading(true)).loadingCv).toBe(true);
  });
});

describe('foundCv slice', () => {
  const cv: ICVData = { temp_id: 4, is_paid: true };

  it('starts with an empty cv object', () => {
    expect(initialOf(foundCvReducer)).toEqual({ localStorageCv: {} });
  });

  it('sets and clears the found cv', () => {
    const withCv = foundCvReducer(undefined, setFoundCv(cv));
    expect(withCv.localStorageCv).toEqual(cv);
    expect(foundCvReducer(withCv, clearFoundCv()).localStorageCv).toEqual({});
  });
});

describe('isDarkSlice', () => {
  it('defaults to light mode', () => {
    expect(initialOf(isDarkReducer)).toEqual({ isDark: false });
  });

  it('sets the dark flag from the payload', () => {
    expect(isDarkReducer(undefined, setIsDarkState(true)).isDark).toBe(true);
    expect(isDarkReducer({ isDark: true }, setIsDarkState(false)).isDark).toBe(false);
  });

  it('clearIsDarkState forces dark mode on', () => {
    expect(isDarkReducer({ isDark: false }, clearIsDarkState()).isDark).toBe(true);
  });
});

describe('langSlice', () => {
  it('sets and clears the ui language', () => {
    expect(initialOf(langReducer)).toEqual({ lang: '' });
    const withLang = langReducer(undefined, setLangSlice('ar'));
    expect(withLang.lang).toBe('ar');
    expect(langReducer(withLang, clearLangSlice()).lang).toBe('');
  });
});

describe('resumeColorSlice', () => {
  it('sets and clears the resume color', () => {
    expect(initialOf(resumeColorReducer)).toEqual({ resumeColor: '' });
    const colored = resumeColorReducer(undefined, setResumeColor('#123456'));
    expect(colored.resumeColor).toBe('#123456');
    expect(resumeColorReducer(colored, clearResumeColor()).resumeColor).toBe('');
  });
});

describe('resumeLang slice', () => {
  it('sets and clears the resume language', () => {
    const withLang = resumeLangReducer(undefined, setResumeLangSlice('en'));
    expect(withLang.resumeLang).toBe('en');
    expect(resumeLangReducer(withLang, clearResumeLangSlice()).resumeLang).toBe('');
  });
});

describe('tempSliceImage', () => {
  it('tracks whether the selected template has an image', () => {
    expect(initialOf(tempImageReducer)).toEqual({ isResumeWithImg: false });
    expect(tempImageReducer(undefined, setResumeHasImage(true)).isResumeWithImg).toBe(true);
  });
});

describe('tempsSlice', () => {
  const templates = [{ id: 1, type: 'Modern', withColumn: true, withImage: false }];

  it('stores and clears templates', () => {
    expect(initialOf(tempsReducer)).toEqual({ storedTemplates: [] });
    const stored = tempsReducer(undefined, setStoredTemplates(templates));
    expect(stored.storedTemplates).toEqual(templates);
    expect(tempsReducer(stored, clearStoredTemplates()).storedTemplates).toEqual([]);
  });
});

describe('tokenSlice', () => {
  it('sets and clears the token', () => {
    expect(initialOf(tokenReducer)).toEqual({ token: '' });
    const withToken = tokenReducer(undefined, setTokenValue('jwt-token'));
    expect(withToken.token).toBe('jwt-token');
    expect(tokenReducer(withToken, clearTokenValue()).token).toBe('');
  });
});

describe('totalPages slice', () => {
  it('sets and resets the page count', () => {
    expect(initialOf(totalPagesReducer)).toEqual({ totalPages: 0 });
    const withPages = totalPagesReducer(undefined, setTotalPagesNum(7));
    expect(withPages.totalPages).toBe(7);
    expect(totalPagesReducer(withPages, clearTotalPagesNum()).totalPages).toBe(0);
  });
});

describe('userSlice', () => {
  const user: IUser = { user_id: 3, name: 'Ahmed', email: 'ahmed@example.com' };

  it('sets and clears the stored user', () => {
    expect(initialOf(userReducer)).toEqual({ localStorageUser: {} });
    const withUser = userReducer(undefined, setFoundUser(user));
    expect(withUser.localStorageUser).toEqual(user);
    expect(userReducer(withUser, clearFoundUser()).localStorageUser).toEqual({});
  });
});
