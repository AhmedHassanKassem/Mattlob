import { GET_TRAININGS, SET_LOADING_TRAINING } from "./trainingAction";
import { createFetchReducer } from "../Utils/createFetchReducer";

export const getTrainingsReducer = createFetchReducer('trainings', GET_TRAININGS, SET_LOADING_TRAINING, []);
