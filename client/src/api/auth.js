import axiosInstance from "./axiosInstance";

export const loginApi = (payload) => axiosInstance.post("/auth/login", payload);
export const refreshApi = () => axiosInstance.post("/auth/refresh");
export const logoutApi = () => axiosInstance.post("/auth/logout");