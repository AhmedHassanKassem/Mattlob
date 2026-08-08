import { GET_ROLES, GET_ROLES_FAILED, SET_LOADING_DATA } from "./getRoles";



const initialState = {
  roles:[],
  loading : true,
  error : null as string | null,
};

export const getRolesReducer = (state = initialState , action : {type : any , payload : any})=>{
  switch (action.type){
    case GET_ROLES : 
    return{
     ...state,
     roles : action.payload,
     loading : false,
     error : null
    }

    case SET_LOADING_DATA : 
    return {
        ...state,
        loading : true,
        error : null
    }

    case GET_ROLES_FAILED : 
    return {
        ...state,
        loading : false,
        error : action.payload
    }
     default:
      return state;
  }
}