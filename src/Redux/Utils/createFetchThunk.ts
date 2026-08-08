import { AxiosResponse } from 'axios';
import { Action } from 'redux';
import { ThunkAction } from 'redux-thunk';
import { RootState } from '../store';
import { setTotalPagesNum } from '../Slices/totalPages';

export type AppThunk = ThunkAction<Promise<void>, RootState, unknown, Action>;

interface IFetchThunkConfig {
  loadingType: string;
  successType: string;
  request: () => Promise<AxiosResponse>;
  getPayload: (res: AxiosResponse) => unknown;
  getTotalPages?: (res: AxiosResponse) => number;
}

/**
 * Builds the "dispatch loading -> request -> dispatch payload" thunk shared by
 * every list/detail fetch in the store.
 */
export const createFetchThunk = ({
  loadingType,
  successType,
  request,
  getPayload,
  getTotalPages,
}: IFetchThunkConfig): AppThunk => {
  return async (dispatch) => {
    dispatch({ type: loadingType });
    try {
      const res = await request();
      dispatch({ type: successType, payload: getPayload(res) });
      if (getTotalPages) {
        dispatch(setTotalPagesNum(getTotalPages(res)));
      }
    } catch (err) {
      console.error(err);
    }
  };
};
