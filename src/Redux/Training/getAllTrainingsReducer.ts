import { GET_ALLTRAININGS, SET_LOADING_ALLTRAINING } from "./getAllTrainingsAction";




const initialState = {
  allTrainings:[],
  loading : true,
};

export const getAllTrainingsReducer = (state = initialState , action : {type : any , payload : any})=>{
  switch (action.type){
    case GET_ALLTRAININGS : 
    return{
     ...state,
     allTrainings : action.payload,
     loading : false
    }

    case SET_LOADING_ALLTRAINING : 
    return {
        ...state,
        loading : true
    }
     default:
      return state;
  }
}