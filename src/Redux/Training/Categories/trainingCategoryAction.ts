import { axiosInst } from "../../../axios/axios";
import { jsonAuthHeaders } from "../../../Utils/authHeaders";
import { AppThunk, createFetchThunk } from "../../Utils/createFetchThunk";

export const SET_LOADING_CATEGORIES = 'SET_LOADING_CATEGORIES'
export const GET_CATEGORIES = 'GET_CATEGORIES'

export const getTrainingsCategoryAction = (
  pageNumber?: number,
  pageSize?: number,
  token?: string
): AppThunk =>
  createFetchThunk({
    loadingType: SET_LOADING_CATEGORIES,
    successType: GET_CATEGORIES,
    request: () =>
      axiosInst.get(`/api/Courses/GetListCat?pageNumber=${pageNumber}&pageSize=${pageSize}`, {
        headers: jsonAuthHeaders(token),
      }),
    getPayload: (res) => res.data.data.items,
    getTotalPages: (res) => res.data.data.pageCount,
  });
