import { GET_CATEGORIES, SET_LOADING_CATEGORIES } from "./trainingCategoryAction";





const initialState = {
  categories:[],
  loading : true,
};

export const getTrainingsCategoryReducer = (state = initialState , action : {type : any , payload : any})=>{
  switch (action.type){
    case GET_CATEGORIES : 
    return{
     ...state,
     categories : action.payload,
     loading : false
    }

    case SET_LOADING_CATEGORIES : 
    return {
        ...state,
        loading : true
    }
     default:
      return state;
  }
}