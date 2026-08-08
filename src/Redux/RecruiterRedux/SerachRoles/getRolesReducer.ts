import { GET_ROLES, SET_LOADING_DATA } from "./getRoles";
import { createFetchReducer } from "../../Utils/createFetchReducer";

export const getRolesReducer = createFetchReducer('roles', GET_ROLES, SET_LOADING_DATA, []);
