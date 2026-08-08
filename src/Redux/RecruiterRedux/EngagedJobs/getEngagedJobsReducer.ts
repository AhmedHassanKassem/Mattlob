import { GET_ENGAGED_ROLES, GET_ENGAGED_ROLES_FAILED, SET_LOADING_DATA } from "./getEngagedJobs";




const initialState = {
  engagedRoles:[],
  loading : true,
  error : null as string | null,
};

export const getEngagedRolesReducer = (state = initialState , action : {type : any , payload : any})=>{
  switch (action.type){
    case GET_ENGAGED_ROLES : 
    return{
     ...state,
     engagedRoles : action.payload,
     loading : false,
     error : null
    }

    case SET_LOADING_DATA : 
    return {
        ...state,
        loading : true,
        error : null
    }

    case GET_ENGAGED_ROLES_FAILED : 
    return {
        ...state,
        loading : false,
        error : action.payload
    }
     default:
      return state;
  }
}