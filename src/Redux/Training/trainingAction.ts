import { Action } from "redux";
import { RootState } from "../store";
import { axiosInst } from "../../axios/axios";
import { ThunkAction } from "redux-thunk";
import { setTotalPagesNum } from "../Slices/totalPages";
import { getErrorMessage, logError } from "../../Utils/errors";

export const SET_LOADING_TRAINING = 'SET_LOADING_TRAINING'
export const GET_TRAININGS = 'GET_TRAININGS'
export const GET_TRAININGS_FAILED = 'GET_TRAININGS_FAILED'


export const getTrainingsAction = (pageNumber? : number , pageSize? : number , token? : string): ThunkAction<
Promise<void>,
RootState,
unknown,
Action 
> => {
return async (dispatch) => {
  dispatch({type : SET_LOADING_TRAINING})
  try {
     const res = await axiosInst.get(`/api/Courses/GetList?pageNumber=${pageNumber}&pageSize=${pageSize}` , {headers :{
         'Content-Type': `application/json`,
         'Authorization': `Bearer ${token}`,
     }});
       dispatch({ type: GET_TRAININGS, payload: res.data.data.items});
       dispatch(setTotalPagesNum(res.data.data.pageCount))
      dispatch({ type: GET_TRAININGS, payload: res.data.data.items});
    
  } catch (err) {
    logError('getTrainingsAction', err);
    dispatch({ type: GET_TRAININGS_FAILED, payload: getErrorMessage(err, 'Failed to load trainings') });
  }
};
};