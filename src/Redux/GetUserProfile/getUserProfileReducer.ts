import { GET_PROFILE, GET_PROFILE_FAILED, SET_LOADING_PROFILE } from "./getUserProfileAction";



const initialState = {
  profile: null,
  loading : true,
  error : null as string | null,
};

export const getUserProfileReducer = (state = initialState , action : {type : any , payload : any})=>{
  switch (action.type){
    case GET_PROFILE : 
    return{
     ...state,
     profile : action.payload,
     loading : false,
     error : null
    }

    case SET_LOADING_PROFILE : 
    return {
        ...state,
        loading : true,
        error : null
    }

    case GET_PROFILE_FAILED : 
    return {
        ...state,
        loading : false,
        error : action.payload
    }
     default:
      return state;
  }
}