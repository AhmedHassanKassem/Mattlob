import { describe, expect, it } from 'vitest';
import store from './store';
import { setTokenValue } from './Slices/tokenSlice';
import { setTotalPagesNum } from './Slices/totalPages';

describe('redux store', () => {
  it('registers every feature slice in the root reducer', () => {
    expect(Object.keys(store.getState()).sort()).toEqual(
      [
        'allTrainings',
        'cvData',
        'engagedRoles',
        'foundCv',
        'isDark',
        'lang',
        'pageCount',
        'profile',
        'resumeColor',
        'resumeLang',
        'roles',
        'skills',
        'tempImg',
        'temps',
        'token',
        'trainings',
        'trainingsCats',
        'user',
      ].sort(),
    );
  });

  it('applies dispatched slice actions to the combined state', () => {
    store.dispatch(setTokenValue('jwt'));
    store.dispatch(setTotalPagesNum(12));

    expect(store.getState().token.token).toBe('jwt');
    expect(store.getState().pageCount.totalPages).toBe(12);
  });
});
