import { Action } from "redux";
import { RootState } from "../store";
import { axiosInst } from "../../axios/axios";
import { ThunkAction } from "redux-thunk";
import { setTotalPagesNum } from "../Slices/totalPages";

export const SET_LOADING_ALLTRAINING = 'SET_LOADING_ALLTRAINING'
export const GET_ALLTRAININGS = 'GET_ALLTRAININGS'


export const getAllTrainingsAction = (token? : string , catId? : number): ThunkAction<
Promise<void>,
RootState,
unknown,
Action 
> => {
return async (dispatch) => {
  dispatch({type : SET_LOADING_ALLTRAINING})
  try {
     const res = await axiosInst.get(`/api/Courses/GetAll?cat_id=${catId}` , {headers :{
         'Content-Type': `application/json`,
         'Authorization': `Bearer ${token}`,
     }});
       dispatch({ type: GET_ALLTRAININGS, payload: res.data.data});
       dispatch(setTotalPagesNum(res.data.data.pageCount))
      dispatch({ type: GET_ALLTRAININGS, payload: res.data.data});
    
  } catch (err) {
    console.error(err);
  }
};
};