import { GET_CATEGORIES, SET_LOADING_CATEGORIES } from "./trainingCategoryAction";
import { createFetchReducer } from "../../Utils/createFetchReducer";

export const getTrainingsCategoryReducer = createFetchReducer('categories', GET_CATEGORIES, SET_LOADING_CATEGORIES, []);
