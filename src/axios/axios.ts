import axios from "axios";


export const axiosInst = axios.create({
    baseURL : "http://magedzz-001-site4.anytempurl.com/",
    withCredentials : true
})