import axiosClient from "./axiosClient";

const positionApi = {
  getAll: () => axiosClient.get("/positions"),
};

export default positionApi;
