import axiosInstance from "./axiosInstance";

export const getUsers = () => axiosInstance.get("/users");
export const createUser = (payload) => axiosInstance.post("/users", payload);
export const getExecutives = (company_id) => axiosInstance.get("/users/executives", { params: { company_id } });