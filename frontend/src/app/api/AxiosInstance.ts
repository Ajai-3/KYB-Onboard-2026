import { API_ERROR_MESSAGES } from "@/app/api/errorMessages";
import { API_ROUTES } from "@/app/api/apiRoutes";
import axios, {
  AxiosError,
  type AxiosInstance,
  type AxiosResponse,
  AxiosHeaders,
  type InternalAxiosRequestConfig,
} from "axios";
import { store } from "../redux/store";
import { logout, setAccessToken } from "../redux/slices/authSlice";
import { HttpStatus } from "@/constants/HttpStatus";

declare module "axios" {
  export interface InternalAxiosRequestConfig {
    _retry?: boolean;
    _noRetry?: boolean;
  }
}

const configuredBaseURL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";
const baseURL = configuredBaseURL;

const apiClient: AxiosInstance = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

const refreshClient = axios.create({
  baseURL,
  withCredentials: true,
});

  

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const state = store.getState();
    const token = state.auth.accessToken || null;

    if (!config.headers) {
      config.headers = new AxiosHeaders();
    }

    if (token) {
      config.headers.set("Authorization", `Bearer ${token}`);
    }

    console.log(`➡️ ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error: AxiosError) => Promise.reject(error),
);

apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    console.log(`✅ ${response.status} ${response.config.url}`);
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config;
    const status = error.response?.status ?? HttpStatus.INTERNAL_SERVER_ERROR;
    const responseMessage = (
      error.response?.data as { message?: unknown } | undefined
    )?.message;
    const message =
      status === HttpStatus.NOT_FOUND ||
      status >= HttpStatus.INTERNAL_SERVER_ERROR ||
      (typeof responseMessage === "string" &&
        responseMessage.toLowerCase() === API_ERROR_MESSAGES.INTERNAL_SERVER_ERROR)
        ? API_ERROR_MESSAGES.REQUEST_FAILED
        : typeof responseMessage === "string"
          ? responseMessage
          : API_ERROR_MESSAGES.REQUEST_FAILED;

    if (!originalRequest) {
      return Promise.reject({ status, message });
    }

    const authEndpoints = [API_ROUTES.AUTH_LOGIN, API_ROUTES.AUTH_REGISTER, API_ROUTES.AUTH_VERIFY, API_ROUTES.AUTH_LOGOUT, API_ROUTES.AUTH_REFRESH];
    const authEndpoint = authEndpoints.some((endpoint) => (originalRequest.url ?? "").endsWith(endpoint));

    if (
      error.response?.status === HttpStatus.UNAUTHORIZED &&
      !authEndpoint &&
      !originalRequest._retry &&
      !originalRequest._noRetry
    ) {
      originalRequest._retry = true;

      try {
        const refreshResponse = await refreshClient.post(API_ROUTES.AUTH_REFRESH);

        const data = refreshResponse.data;
        const newToken = data?.data?.accessToken || data?.accessToken;

        if (!newToken) throw new Error("No accessToken returned from refresh");

        store.dispatch(setAccessToken(newToken));

        console.log("newToken:", newToken);

        if (!originalRequest.headers) {
          originalRequest.headers = new AxiosHeaders();
        }
        originalRequest.headers.set("Authorization", `Bearer ${newToken}`);

        return apiClient(originalRequest);
      } catch (refreshError) {
        console.error("Refresh token failed:", refreshError);
        store.dispatch(logout());
        // if (window.location.pathname !== '/auth/sign-in') {
        //   window.location.href = '/auth/sign-in';
        // }
        return Promise.reject({
          status: HttpStatus.UNAUTHORIZED,
          message: API_ERROR_MESSAGES.REQUEST_FAILED,
        });
      }
    }

    console.error(`❌`, error.response?.data || error.message);

    return Promise.reject({
      status,
      message,
      fullError: error.response,
    });
  },
);

export default apiClient;


