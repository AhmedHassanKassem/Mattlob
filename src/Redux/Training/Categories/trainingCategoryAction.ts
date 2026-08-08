import { Action } from "redux";
import { axiosInst } from "../../../axios/axios";
import { setTotalPagesNum } from "../../Slices/totalPages";
import { RootState } from "../../store";
import { ThunkAction } from "redux-thunk";
import { getErrorMessage, logError } from "../../../Utils/errors";


export const SET_LOADING_CATEGORIES = 'SET_LOADING_CATEGORIES'
export const GET_CATEGORIES = 'GET_CATEGORIES'
export const GET_CATEGORIES_FAILED = 'GET_CATEGORIES_FAILED'


export const getTrainingsCategoryAction = (pageNumber? : number , pageSize? : number , token? : string): ThunkAction<
Promise<void>,
RootState,
unknown,
Action 
> => {
return async (dispatch) => {
  dispatch({type : SET_LOADING_CATEGORIES})
  try {
     const res = await axiosInst.get(`/api/Courses/GetListCat?pageNumber=${pageNumber}&pageSize=${pageSize}` , {headers :{
         'Content-Type': `application/json`,
         'Authorization': `Bearer ${token}`,
     }});
       dispatch({ type: GET_CATEGORIES, payload: res.data.data.items});
       dispatch(setTotalPagesNum(res.data.data.pageCount))
      dispatch({ type: GET_CATEGORIES, payload: res.data.data.items});
    
  } catch (err) {
    logError('getTrainingsCategoryAction', err);
    dispatch({ type: GET_CATEGORIES_FAILED, payload: getErrorMessage(err, 'Failed to load categories') });
  }
};
};