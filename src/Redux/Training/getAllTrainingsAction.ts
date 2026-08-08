import { axiosInst } from "../../axios/axios";
import { jsonAuthHeaders } from "../../Utils/authHeaders";
import { AppThunk, createFetchThunk } from "../Utils/createFetchThunk";

export const SET_LOADING_ALLTRAINING = 'SET_LOADING_ALLTRAINING'
export const GET_ALLTRAININGS = 'GET_ALLTRAININGS'

export const getAllTrainingsAction = (token?: string, catId?: number): AppThunk =>
  createFetchThunk({
    loadingType: SET_LOADING_ALLTRAINING,
    successType: GET_ALLTRAININGS,
    request: () =>
      axiosInst.get(`/api/Courses/GetAll?cat_id=${catId}`, {
        headers: jsonAuthHeaders(token),
      }),
    getPayload: (res) => res.data.data,
    getTotalPages: (res) => res.data.data.pageCount,
  });
