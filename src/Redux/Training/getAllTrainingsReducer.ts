import { GET_ALLTRAININGS, GET_ALLTRAININGS_FAILED, SET_LOADING_ALLTRAINING } from "./getAllTrainingsAction";




const initialState = {
  allTrainings:[],
  loading : true,
  error : null as string | null,
};

export const getAllTrainingsReducer = (state = initialState , action : {type : any , payload : any})=>{
  switch (action.type){
    case GET_ALLTRAININGS : 
    return{
     ...state,
     allTrainings : action.payload,
     loading : false,
     error : null
    }

    case SET_LOADING_ALLTRAINING : 
    return {
        ...state,
        loading : true,
        error : null
    }

    case GET_ALLTRAININGS_FAILED : 
    return {
        ...state,
        loading : false,
        error : action.payload
    }
     default:
      return state;
  }
}