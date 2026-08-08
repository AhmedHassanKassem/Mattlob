import { ThunkAction } from "redux-thunk";
import { RootState } from "../../store";
import { Action } from "redux";
import { axiosInst } from "../../../axios/axios";
import { setTotalPagesNum } from "../../Slices/totalPages";
import { getErrorMessage, logError } from "../../../Utils/errors";


export const SET_LOADING_DATA = 'SET_LOADING_DATA'
export const GET_ROLES = 'GET_ROLES'
export const GET_ROLES_FAILED = 'GET_ROLES_FAILED'


export const getRoles = (pageNumber? : number , pageSize? : number ): ThunkAction<
Promise<void>,
RootState,
unknown,
Action 
> => {
return async (dispatch) => {
  dispatch({type : SET_LOADING_DATA})
  try {
    const res = await axiosInst.get(`/api/Job/GetList?pageNumber=${pageNumber}&pageSize=${pageSize}`);
      dispatch({ type: GET_ROLES, payload: res.data.data.items});
      dispatch(setTotalPagesNum(res.data.data.pageCount))
      
  } catch (err) {
    logError('getRoles', err);
    dispatch({ type: GET_ROLES_FAILED, payload: getErrorMessage(err, 'Failed to load roles') });
  }
};
};