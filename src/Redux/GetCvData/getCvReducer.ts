import { GET_CVDATA, GET_CVDATA_FAILED, SET_LOADING_DATA } from "./getCvAction";



const initialState = {
  cvData:[],
  loading : true,
  error : null as string | null,
};

export const getCvDataReducer = (state = initialState , action : {type : any , payload : any})=>{
  switch (action.type){
    case GET_CVDATA : 
    return{
     ...state,
     cvData : action.payload,
     loading : false,
     error : null
    }

    case SET_LOADING_DATA : 
    return {
        ...state,
        loading : true,
        error : null
    }

    case GET_CVDATA_FAILED : 
    return {
        ...state,
        loading : false,
        error : action.payload
    }
     default:
      return state;
  }
}