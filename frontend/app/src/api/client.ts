// src/api/client.ts
// Centralized Axios instance — all auth headers injected automatically

import axios, {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import { addGlobalRequest, removeGlobalRequest } from "@/lib/loadingTracker";

const BASE_URL: string =
  import.meta.env.VITE_API_URL || "http://localhost:8000";

const client: AxiosInstance = axios.create({
  baseURL: BASE_URL,
});

// ==============================
// Request Interceptor
// ==============================
client.interceptors.request.use(
  (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
    try {
      addGlobalRequest();
    } catch (e) {}
    const token: string | null = localStorage.getItem("access_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  }
);

// ==============================
// Response Interceptor
// ==============================
client.interceptors.response.use(
  (response: AxiosResponse): AxiosResponse => {
    try {
      removeGlobalRequest();
    } catch (e) {}
    return response;
  },
  async (error: AxiosError): Promise<any> => {
    try {
      removeGlobalRequest();
    } catch (e) {}

    const original = error.config as AxiosRequestConfig & {
      _retry?: boolean;
    };

    if (
      error.response?.status === 401 &&
      original &&
      !original._retry
    ) {
      original._retry = true;

      try {
        console.log("Attempting token refresh...");
        const refresh: string | null =
          localStorage.getItem("refresh_token");

        const { data } = await axios.post<{
          access: string;
        }>(`${BASE_URL}/api/v1/auth/refresh/`, {
          refresh,
        });

        localStorage.setItem("access_token", data.access);

        if (original.headers) {
          original.headers.Authorization = `Bearer ${data.access}`;
        }

        return client(original);
      } catch (refreshError) {
        localStorage.clear();
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default client;