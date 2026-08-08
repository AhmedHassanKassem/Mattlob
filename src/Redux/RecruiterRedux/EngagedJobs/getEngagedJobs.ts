import { axiosInst } from "../../../axios/axios";
import { AppThunk, createFetchThunk } from "../../Utils/createFetchThunk";

export const SET_LOADING_DATA = 'SET_LOADING_DATA'
export const GET_ENGAGED_ROLES = 'GET_ENGAGED_ROLES'

export const getEngagedRoles = (pageNumber?: number, pageSize?: number): AppThunk =>
  createFetchThunk({
    loadingType: SET_LOADING_DATA,
    successType: GET_ENGAGED_ROLES,
    request: () =>
      axiosInst.get(`/api/Job/GetAllEngagedJobs?pageNumber=${pageNumber}&pageSize=${pageSize}`),
    getPayload: (res) => res.data.data.items,
    getTotalPages: (res) => res.data.data.pageCount,
  });
