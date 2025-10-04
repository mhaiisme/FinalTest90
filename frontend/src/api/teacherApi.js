import axiosClient from "./axiosClient";

const teacherApi = {
  getAll: () => axiosClient.get("/teachers"),
  create: (data) => axiosClient.post("/teachers", data),
  delete: (id) => axiosClient.delete(`/teachers/${id}`),
};

export default teacherApi;
