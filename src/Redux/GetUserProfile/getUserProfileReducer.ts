import { GET_PROFILE, SET_LOADING_PROFILE } from "./getUserProfileAction";



const initialState = {
  profile: null,
  loading : true,
};

export const getUserProfileReducer = (state = initialState , action : {type : any , payload : any})=>{
  switch (action.type){
    case GET_PROFILE : 
    return{
     ...state,
     profile : action.payload,
     loading : false
    }

    case SET_LOADING_PROFILE : 
    return {
        ...state,
        loading : true
    }
     default:
      return state;
  }
}