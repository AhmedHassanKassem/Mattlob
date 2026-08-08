import { axiosInst } from "../../axios/axios";
import { jsonAuthHeaders } from "../../Utils/authHeaders";
import { AppThunk, createFetchThunk } from "../Utils/createFetchThunk";

export const SET_LOADING_DATA = 'SET_LOADING_DATA'
export const GET_CVDATA = 'GET_CVDATA'

export const getCvDataAction = (token: string): AppThunk =>
  createFetchThunk({
    loadingType: SET_LOADING_DATA,
    successType: GET_CVDATA,
    request: () =>
      axiosInst.get(`api/CV_Users/GetUserTemplateData`, { headers: jsonAuthHeaders(token) }),
    getPayload: (res) => res.data.data,
  });
