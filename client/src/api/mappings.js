import axiosInstance from "./axiosInstance";

export const getMappings = (companyId) => axiosInstance.get(`/mappings/${companyId}`);
export const saveMappings = (payload) => axiosInstance.post("/mappings", payload);