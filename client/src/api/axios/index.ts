import { API_URL, AUTH_TOKEN } from "@/constants";
import axios from "axios";
const Api = axios.create({
  baseURL: `${API_URL}api`,
  withCredentials: true,
});

Api.interceptors.request.use((config) => {
  const token = localStorage.getItem(AUTH_TOKEN);


  if (token) {
      config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});
export default Api;