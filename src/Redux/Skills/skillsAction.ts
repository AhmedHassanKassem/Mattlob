import { axiosInst } from "../../axios/axios";
import { jsonAuthHeaders } from "../../Utils/authHeaders";
import { AppThunk, createFetchThunk } from "../Utils/createFetchThunk";

export const SET_LOADING_SKILLS = 'SET_LOADING_SKILLS'
export const GET_SKILLS = 'GET_SKILLS'

export const getSkillsAction = (search: string, token: string): AppThunk =>
  createFetchThunk({
    loadingType: SET_LOADING_SKILLS,
    successType: GET_SKILLS,
    request: () =>
      axiosInst.post(`api/_Skills/SearchSkills`, { name: search }, {
        headers: jsonAuthHeaders(token),
      }),
    getPayload: (res) => res.data.data,
  });
