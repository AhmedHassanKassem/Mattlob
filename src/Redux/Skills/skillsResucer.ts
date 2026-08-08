import { GET_SKILLS, GET_SKILLS_FAILED, SET_LOADING_SKILLS } from "./skillsAction";




const initialState = {
  skills:[],
  loading : true,
  error : null as string | null,
};

export const getSkillsReducer = (state = initialState , action : {type : any , payload : any})=>{
  switch (action.type){
    case GET_SKILLS : 
    return{
     ...state,
     skills : action.payload,
     loading : false,
     error : null
    }

    case SET_LOADING_SKILLS : 
    return {
        ...state,
        loading : true,
        error : null
    }

    case GET_SKILLS_FAILED : 
    return {
        ...state,
        loading : false,
        error : action.payload
    }
     default:
      return state;
  }
}