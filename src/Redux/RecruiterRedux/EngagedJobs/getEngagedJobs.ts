import { ThunkAction } from "redux-thunk";
import { RootState } from "../../store";
import { Action } from "redux";
import { axiosInst } from "../../../axios/axios";
import { setTotalPagesNum } from "../../Slices/totalPages";
import { getErrorMessage, logError } from "../../../Utils/errors";


export const SET_LOADING_DATA = 'SET_LOADING_DATA'
export const GET_ENGAGED_ROLES = 'GET_ENGAGED_ROLES'
export const GET_ENGAGED_ROLES_FAILED = 'GET_ENGAGED_ROLES_FAILED'


export const getEngagedRoles = (pageNumber? : number , pageSize? : number ): ThunkAction<
Promise<void>,
RootState,
unknown,
Action 
> => {
return async (dispatch) => {
  dispatch({type : SET_LOADING_DATA})
  try {
    const res = await axiosInst.get(`/api/Job/GetAllEngagedJobs?pageNumber=${pageNumber}&pageSize=${pageSize}`);
      dispatch({ type: GET_ENGAGED_ROLES, payload: res.data.data.items});
      dispatch(setTotalPagesNum(res.data.data.pageCount))
      
  } catch (err) {
    logError('getEngagedRoles', err);
    dispatch({ type: GET_ENGAGED_ROLES_FAILED, payload: getErrorMessage(err, 'Failed to load engaged roles') });
  }
};
};