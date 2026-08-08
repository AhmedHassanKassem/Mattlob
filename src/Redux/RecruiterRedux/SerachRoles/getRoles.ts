import { axiosInst } from "../../../axios/axios";
import { AppThunk, createFetchThunk } from "../../Utils/createFetchThunk";

export const SET_LOADING_DATA = 'SET_LOADING_DATA'
export const GET_ROLES = 'GET_ROLES'

export const getRoles = (pageNumber?: number, pageSize?: number): AppThunk =>
  createFetchThunk({
    loadingType: SET_LOADING_DATA,
    successType: GET_ROLES,
    request: () =>
      axiosInst.get(`/api/Job/GetList?pageNumber=${pageNumber}&pageSize=${pageSize}`),
    getPayload: (res) => res.data.data.items,
    getTotalPages: (res) => res.data.data.pageCount,
  });
