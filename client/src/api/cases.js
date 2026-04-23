import axiosInstance from "./axiosInstance";

export const getCases = (params) => axiosInstance.get("/cases", { params });
export const getCaseById = (id) => axiosInstance.get(`/cases/${id}`);
export const assignCase = (id, assigned_to) => axiosInstance.patch(`/cases/${id}/assign`, { assigned_to });
export const updateCaseStatus = (id, payload) => axiosInstance.post(`/cases/${id}/status`, payload);