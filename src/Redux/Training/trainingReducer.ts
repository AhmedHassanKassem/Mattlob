import { GET_TRAININGS, SET_LOADING_TRAINING } from "./trainingAction";




const initialState = {
  trainings:[],
  loading : true,
};

export const getTrainingsReducer = (state = initialState , action : {type : any , payload : any})=>{
  switch (action.type){
    case GET_TRAININGS : 
    return{
     ...state,
     trainings : action.payload,
     loading : false
    }

    case SET_LOADING_TRAINING : 
    return {
        ...state,
        loading : true
    }
     default:
      return state;
  }
}