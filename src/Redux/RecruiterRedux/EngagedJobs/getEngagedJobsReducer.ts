import { GET_ENGAGED_ROLES, SET_LOADING_DATA } from "./getEngagedJobs";
import { createFetchReducer } from "../../Utils/createFetchReducer";

export const getEngagedRolesReducer = createFetchReducer('engagedRoles', GET_ENGAGED_ROLES, SET_LOADING_DATA, []);
