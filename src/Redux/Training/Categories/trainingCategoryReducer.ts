import { GET_CATEGORIES, GET_CATEGORIES_FAILED, SET_LOADING_CATEGORIES } from "./trainingCategoryAction";





const initialState = {
  categories:[],
  loading : true,
  error : null as string | null,
};

export const getTrainingsCategoryReducer = (state = initialState , action : {type : any , payload : any})=>{
  switch (action.type){
    case GET_CATEGORIES : 
    return{
     ...state,
     categories : action.payload,
     loading : false,
     error : null
    }

    case SET_LOADING_CATEGORIES : 
    return {
        ...state,
        loading : true,
        error : null
    }

    case GET_CATEGORIES_FAILED : 
    return {
        ...state,
        loading : false,
        error : action.payload
    }
     default:
      return state;
  }
}