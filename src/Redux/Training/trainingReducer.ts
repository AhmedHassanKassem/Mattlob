import { GET_TRAININGS, GET_TRAININGS_FAILED, SET_LOADING_TRAINING } from "./trainingAction";




const initialState = {
  trainings:[],
  loading : true,
  error : null as string | null,
};

export const getTrainingsReducer = (state = initialState , action : {type : any , payload : any})=>{
  switch (action.type){
    case GET_TRAININGS : 
    return{
     ...state,
     trainings : action.payload,
     loading : false,
     error : null
    }

    case SET_LOADING_TRAINING : 
    return {
        ...state,
        loading : true,
        error : null
    }

    case GET_TRAININGS_FAILED : 
    return {
        ...state,
        loading : false,
        error : action.payload
    }
     default:
      return state;
  }
}