import { GET_PROFILE, SET_LOADING_PROFILE } from "./getUserProfileAction";
import { createFetchReducer } from "../Utils/createFetchReducer";

export const getUserProfileReducer = createFetchReducer('profile', GET_PROFILE, SET_LOADING_PROFILE, null);
