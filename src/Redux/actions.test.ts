import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axiosInst } from '../axios/axios';
import { GET_CVDATA, SET_LOADING_DATA, getCvDataAction } from './GetCvData/getCvAction';
import {
  GET_PROFILE,
  SET_LOADING_PROFILE,
  getUserProfileAction,
} from './GetUserProfile/getUserProfileAction';
import {
  GET_ENGAGED_ROLES,
  getEngagedRoles,
} from './RecruiterRedux/EngagedJobs/getEngagedJobs';
import { GET_ROLES, getRoles } from './RecruiterRedux/SerachRoles/getRoles';
import { GET_SKILLS, SET_LOADING_SKILLS, getSkillsAction } from './Skills/skillsAction';
import {
  GET_CATEGORIES,
  SET_LOADING_CATEGORIES,
  getTrainingsCategoryAction,
} from './Training/Categories/trainingCategoryAction';
import {
  GET_ALLTRAININGS,
  SET_LOADING_ALLTRAINING,
  getAllTrainingsAction,
} from './Training/getAllTrainingsAction';
import {
  GET_TRAININGS,
  SET_LOADING_TRAINING,
  getTrainingsAction,
} from './Training/trainingAction';
import { setTotalPagesNum } from './Slices/totalPages';

vi.mock('../axios/axios', () => ({
  axiosInst: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

const mockedAxios = vi.mocked(axiosInst, true);

const runThunk = async (thunk: ReturnType<typeof getRoles>) => {
  const dispatch = vi.fn();
  await thunk(dispatch, () => ({}) as never, undefined);
  return dispatch;
};

const authHeaders = (token: string) => ({
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  },
});

describe('data fetching thunks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('getCvDataAction dispatches loading then the cv data', async () => {
    const cvData = [{ temp_id: 1 }];
    mockedAxios.get.mockResolvedValue({ data: { data: cvData } });

    const dispatch = await runThunk(getCvDataAction('token-1') as never);

    expect(mockedAxios.get).toHaveBeenCalledWith(
      'api/CV_Users/GetUserTemplateData',
      authHeaders('token-1'),
    );
    expect(dispatch.mock.calls.map(([action]) => action)).toEqual([
      { type: SET_LOADING_DATA },
      { type: GET_CVDATA, payload: cvData },
    ]);
  });

  it('getCvDataAction swallows request failures and stays in loading', async () => {
    mockedAxios.get.mockRejectedValue(new Error('network down'));

    const dispatch = await runThunk(getCvDataAction('token-1') as never);

    expect(dispatch).toHaveBeenCalledTimes(1);
    expect(dispatch).toHaveBeenCalledWith({ type: SET_LOADING_DATA });
  });

  it('getUserProfileAction dispatches the raw response body', async () => {
    const profile = { name: 'Ahmed' };
    mockedAxios.get.mockResolvedValue({ data: profile });

    const dispatch = await runThunk(getUserProfileAction('token-2') as never);

    expect(mockedAxios.get).toHaveBeenCalledWith(
      '/api/Profile/ProfileUser',
      authHeaders('token-2'),
    );
    expect(dispatch.mock.calls.map(([action]) => action)).toEqual([
      { type: SET_LOADING_PROFILE },
      { type: GET_PROFILE, payload: profile },
    ]);
  });

  it('getSkillsAction posts the search term', async () => {
    const skills = [{ id: 1, en_name: 'React' }];
    mockedAxios.post.mockResolvedValue({ data: { data: skills } });

    const dispatch = await runThunk(getSkillsAction('rea', 'token-3') as never);

    expect(mockedAxios.post).toHaveBeenCalledWith(
      'api/_Skills/SearchSkills',
      { name: 'rea' },
      authHeaders('token-3'),
    );
    expect(dispatch.mock.calls.map(([action]) => action)).toEqual([
      { type: SET_LOADING_SKILLS },
      { type: GET_SKILLS, payload: skills },
    ]);
  });

  it('getRoles requests the paginated job list and stores the page count', async () => {
    const items = [{ id: 3 }];
    mockedAxios.get.mockResolvedValue({ data: { data: { items, pageCount: 5 } } });

    const dispatch = await runThunk(getRoles(2, 10));

    expect(mockedAxios.get).toHaveBeenCalledWith('/api/Job/GetList?pageNumber=2&pageSize=10');
    expect(dispatch.mock.calls.map(([action]) => action)).toEqual([
      { type: 'SET_LOADING_DATA' },
      { type: GET_ROLES, payload: items },
      setTotalPagesNum(5),
    ]);
  });

  it('getEngagedRoles requests the engaged job list', async () => {
    const items = [{ id: 4 }];
    mockedAxios.get.mockResolvedValue({ data: { data: { items, pageCount: 1 } } });

    const dispatch = await runThunk(getEngagedRoles(1, 20));

    expect(mockedAxios.get).toHaveBeenCalledWith(
      '/api/Job/GetAllEngagedJobs?pageNumber=1&pageSize=20',
    );
    expect(dispatch.mock.calls.map(([action]) => action)).toEqual([
      { type: 'SET_LOADING_DATA' },
      { type: GET_ENGAGED_ROLES, payload: items },
      setTotalPagesNum(1),
    ]);
  });

  it('getTrainingsAction fetches a page of courses', async () => {
    const items = [{ id: 9 }];
    mockedAxios.get.mockResolvedValue({ data: { data: { items, pageCount: 3 } } });

    const dispatch = await runThunk(getTrainingsAction(1, 6, 'token-4') as never);

    expect(mockedAxios.get).toHaveBeenCalledWith(
      '/api/Courses/GetList?pageNumber=1&pageSize=6',
      authHeaders('token-4'),
    );
    expect(dispatch.mock.calls.map(([action]) => action)).toEqual([
      { type: SET_LOADING_TRAINING },
      { type: GET_TRAININGS, payload: items },
      setTotalPagesNum(3),
      { type: GET_TRAININGS, payload: items },
    ]);
  });

  it('getAllTrainingsAction fetches courses for a category', async () => {
    const data = { items: [{ id: 10 }], pageCount: 2 };
    mockedAxios.get.mockResolvedValue({ data: { data } });

    const dispatch = await runThunk(getAllTrainingsAction('token-5', 7) as never);

    expect(mockedAxios.get).toHaveBeenCalledWith(
      '/api/Courses/GetAll?cat_id=7',
      authHeaders('token-5'),
    );
    expect(dispatch.mock.calls.map(([action]) => action)).toEqual([
      { type: SET_LOADING_ALLTRAINING },
      { type: GET_ALLTRAININGS, payload: data },
      setTotalPagesNum(2),
      { type: GET_ALLTRAININGS, payload: data },
    ]);
  });

  it('getTrainingsCategoryAction fetches a page of categories', async () => {
    const items = [{ id: 2, en_name: 'IT' }];
    mockedAxios.get.mockResolvedValue({ data: { data: { items, pageCount: 4 } } });

    const dispatch = await runThunk(getTrainingsCategoryAction(1, 12, 'token-6') as never);

    expect(mockedAxios.get).toHaveBeenCalledWith(
      '/api/Courses/GetListCat?pageNumber=1&pageSize=12',
      authHeaders('token-6'),
    );
    expect(dispatch.mock.calls.map(([action]) => action)).toEqual([
      { type: SET_LOADING_CATEGORIES },
      { type: GET_CATEGORIES, payload: items },
      setTotalPagesNum(4),
      { type: GET_CATEGORIES, payload: items },
    ]);
  });

  it('getSkillsAction only dispatches the loading action when the search fails', async () => {
    mockedAxios.post.mockRejectedValue(new Error('boom'));

    const dispatch = await runThunk(getSkillsAction('rea', 't') as never);

    expect(dispatch).toHaveBeenCalledTimes(1);
    expect(dispatch).toHaveBeenCalledWith({ type: SET_LOADING_SKILLS });
  });

  it.each([
    ['getUserProfileAction', () => getUserProfileAction('t') as never],
    ['getRoles', () => getRoles(1, 10)],
    ['getEngagedRoles', () => getEngagedRoles(1, 10)],
    ['getTrainingsAction', () => getTrainingsAction(1, 10, 't') as never],
    ['getAllTrainingsAction', () => getAllTrainingsAction('t', 1) as never],
    ['getTrainingsCategoryAction', () => getTrainingsCategoryAction(1, 10, 't') as never],
  ])('%s only dispatches the loading action when the request fails', async (_name, build) => {
    mockedAxios.get.mockRejectedValue(new Error('boom'));

    const dispatch = await runThunk(build());

    expect(dispatch).toHaveBeenCalledTimes(1);
  });
});
