import { axiosInst } from "../../axios/axios";
import { jsonAuthHeaders } from "../../Utils/authHeaders";
import { AppThunk, createFetchThunk } from "../Utils/createFetchThunk";

export const SET_LOADING_TRAINING = 'SET_LOADING_TRAINING'
export const GET_TRAININGS = 'GET_TRAININGS'

export const getTrainingsAction = (
  pageNumber?: number,
  pageSize?: number,
  token?: string
): AppThunk =>
  createFetchThunk({
    loadingType: SET_LOADING_TRAINING,
    successType: GET_TRAININGS,
    request: () =>
      axiosInst.get(`/api/Courses/GetList?pageNumber=${pageNumber}&pageSize=${pageSize}`, {
        headers: jsonAuthHeaders(token),
      }),
    getPayload: (res) => res.data.data.items,
    getTotalPages: (res) => res.data.data.pageCount,
  });
