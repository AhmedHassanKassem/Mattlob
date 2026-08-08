import { Action } from "redux";
import { RootState } from "../store";
import { axiosInst } from "../../axios/axios";
import { ThunkAction } from "redux-thunk";
import { IProfile } from "../../Interfaces/interface";
import { getErrorMessage, logError } from "../../Utils/errors";

export const SET_LOADING_PROFILE = 'SET_LOADING_PROFILE'
export const GET_PROFILE = 'GET_PROFILE'
export const GET_PROFILE_FAILED = 'GET_PROFILE_FAILED'


export const getUserProfileAction = (token : string): ThunkAction<
Promise<void>,
RootState,
unknown,
Action 
> => {
return async (dispatch) => {
  dispatch({type : SET_LOADING_PROFILE})
  try {
    const res = await axiosInst.get<IProfile>(`/api/Profile/ProfileUser` , {headers : {
        'Content-Type' : 'application/json',
        'Authorization' : `Bearer ${token}`
    }});
      dispatch({ type: GET_PROFILE, payload: res.data});
    
  } catch (err) {
    logError('getUserProfileAction', err);
    dispatch({ type: GET_PROFILE_FAILED, payload: getErrorMessage(err, 'Failed to load profile') });
  }
};
};