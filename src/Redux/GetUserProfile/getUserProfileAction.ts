import { axiosInst } from "../../axios/axios";
import { IProfile } from "../../Interfaces/interface";
import { jsonAuthHeaders } from "../../Utils/authHeaders";
import { AppThunk, createFetchThunk } from "../Utils/createFetchThunk";

export const SET_LOADING_PROFILE = 'SET_LOADING_PROFILE'
export const GET_PROFILE = 'GET_PROFILE'

export const getUserProfileAction = (token: string): AppThunk =>
  createFetchThunk({
    loadingType: SET_LOADING_PROFILE,
    successType: GET_PROFILE,
    request: () =>
      axiosInst.get<IProfile>(`/api/Profile/ProfileUser`, { headers: jsonAuthHeaders(token) }),
    getPayload: (res) => res.data,
  });
