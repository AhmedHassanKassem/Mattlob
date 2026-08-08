import { GET_SKILLS, SET_LOADING_SKILLS } from "./skillsAction";
import { createFetchReducer } from "../Utils/createFetchReducer";

export const getSkillsReducer = createFetchReducer('skills', GET_SKILLS, SET_LOADING_SKILLS, []);
