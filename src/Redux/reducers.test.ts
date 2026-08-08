import { describe, expect, it } from 'vitest';
import { GET_CVDATA, SET_LOADING_DATA } from './GetCvData/getCvAction';
import { getCvDataReducer } from './GetCvData/getCvReducer';
import { GET_PROFILE, SET_LOADING_PROFILE } from './GetUserProfile/getUserProfileAction';
import { getUserProfileReducer } from './GetUserProfile/getUserProfileReducer';
import { GET_ENGAGED_ROLES } from './RecruiterRedux/EngagedJobs/getEngagedJobs';
import { getEngagedRolesReducer } from './RecruiterRedux/EngagedJobs/getEngagedJobsReducer';
import { GET_ROLES } from './RecruiterRedux/SerachRoles/getRoles';
import { getRolesReducer } from './RecruiterRedux/SerachRoles/getRolesReducer';
import { GET_SKILLS, SET_LOADING_SKILLS } from './Skills/skillsAction';
import { getSkillsReducer } from './Skills/skillsResucer';
import {
  GET_CATEGORIES,
  SET_LOADING_CATEGORIES,
} from './Training/Categories/trainingCategoryAction';
import { getTrainingsCategoryReducer } from './Training/Categories/trainingCategoryReducer';
import {
  GET_ALLTRAININGS,
  SET_LOADING_ALLTRAINING,
} from './Training/getAllTrainingsAction';
import { getAllTrainingsReducer } from './Training/getAllTrainingsReducer';
import { GET_TRAININGS, SET_LOADING_TRAINING } from './Training/trainingAction';
import { getTrainingsReducer } from './Training/trainingReducer';

type AnyAction = { type: string; payload?: unknown };
type Reducer = (state: unknown, action: AnyAction) => Record<string, unknown>;

const unknownAction: AnyAction = { type: 'nothing/here', payload: 'ignored' };

const cases: {
  name: string;
  reducer: Reducer;
  dataKey: string;
  successType: string;
  loadingType: string;
  emptyValue: unknown;
  payload: unknown;
}[] = [
  {
    name: 'getCvDataReducer',
    reducer: getCvDataReducer as Reducer,
    dataKey: 'cvData',
    successType: GET_CVDATA,
    loadingType: SET_LOADING_DATA,
    emptyValue: [],
    payload: [{ temp_id: 1 }],
  },
  {
    name: 'getUserProfileReducer',
    reducer: getUserProfileReducer as Reducer,
    dataKey: 'profile',
    successType: GET_PROFILE,
    loadingType: SET_LOADING_PROFILE,
    emptyValue: null,
    payload: { name: 'Ahmed' },
  },
  {
    name: 'getSkillsReducer',
    reducer: getSkillsReducer as Reducer,
    dataKey: 'skills',
    successType: GET_SKILLS,
    loadingType: SET_LOADING_SKILLS,
    emptyValue: [],
    payload: [{ id: 1, en_name: 'React' }],
  },
  {
    name: 'getTrainingsReducer',
    reducer: getTrainingsReducer as Reducer,
    dataKey: 'trainings',
    successType: GET_TRAININGS,
    loadingType: SET_LOADING_TRAINING,
    emptyValue: [],
    payload: [{ id: 9 }],
  },
  {
    name: 'getAllTrainingsReducer',
    reducer: getAllTrainingsReducer as Reducer,
    dataKey: 'allTrainings',
    successType: GET_ALLTRAININGS,
    loadingType: SET_LOADING_ALLTRAINING,
    emptyValue: [],
    payload: [{ id: 10 }],
  },
  {
    name: 'getTrainingsCategoryReducer',
    reducer: getTrainingsCategoryReducer as Reducer,
    dataKey: 'categories',
    successType: GET_CATEGORIES,
    loadingType: SET_LOADING_CATEGORIES,
    emptyValue: [],
    payload: [{ id: 2, en_name: 'IT' }],
  },
  {
    name: 'getRolesReducer',
    reducer: getRolesReducer as Reducer,
    dataKey: 'roles',
    successType: GET_ROLES,
    loadingType: SET_LOADING_DATA,
    emptyValue: [],
    payload: [{ id: 3 }],
  },
  {
    name: 'getEngagedRolesReducer',
    reducer: getEngagedRolesReducer as Reducer,
    dataKey: 'engagedRoles',
    successType: GET_ENGAGED_ROLES,
    loadingType: SET_LOADING_DATA,
    emptyValue: [],
    payload: [{ id: 4 }],
  },
];

describe.each(cases)(
  '$name',
  ({ reducer, dataKey, successType, loadingType, emptyValue, payload }) => {
    it('returns the initial state for an unknown action', () => {
      expect(reducer(undefined, unknownAction)).toEqual({
        [dataKey]: emptyValue,
        loading: true,
      });
    });

    it('stores the payload and stops loading on success', () => {
      expect(reducer(undefined, { type: successType, payload })).toEqual({
        [dataKey]: payload,
        loading: false,
      });
    });

    it('flips loading back on without dropping existing data', () => {
      const loaded = reducer(undefined, { type: successType, payload });

      expect(reducer(loaded, { type: loadingType })).toEqual({
        [dataKey]: payload,
        loading: true,
      });
    });

    it('keeps the previous state for an unrelated action', () => {
      const loaded = reducer(undefined, { type: successType, payload });

      expect(reducer(loaded, unknownAction)).toBe(loaded);
    });
  },
);
