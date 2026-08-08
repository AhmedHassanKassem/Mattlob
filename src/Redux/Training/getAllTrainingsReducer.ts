import { GET_ALLTRAININGS, SET_LOADING_ALLTRAINING } from "./getAllTrainingsAction";
import { createFetchReducer } from "../Utils/createFetchReducer";

export const getAllTrainingsReducer = createFetchReducer('allTrainings', GET_ALLTRAININGS, SET_LOADING_ALLTRAINING, []);
