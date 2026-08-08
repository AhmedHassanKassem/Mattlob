import { GET_CVDATA, SET_LOADING_DATA } from "./getCvAction";
import { createFetchReducer } from "../Utils/createFetchReducer";

export const getCvDataReducer = createFetchReducer('cvData', GET_CVDATA, SET_LOADING_DATA, []);
