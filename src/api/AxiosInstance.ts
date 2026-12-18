import axios, { InternalAxiosRequestConfig } from "axios";
import store from '../store/store';
import router from '@/router';
import { GET_USER_TOKEN_GETTER, SET_USER_TOKEN_DATA_MUTATION } from "@/store/storeconstant";
import {
  notifyRateLimit,
  storeRateLimitPayload,
} from "@/utils/globalErrorNotifier";

const AxiosInstance = axios.create({
  baseURL: process.env.VUE_APP_API_BASE_URL || 'http://127.0.0.1:8000/api/',
  headers: {
    'Accept': 'application/json',
  }
});

// ✅ Request interceptor — attach token
AxiosInstance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = store.getters[`auth/${GET_USER_TOKEN_GETTER}`];
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = token;
  }

  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  } else {
    config.headers['Content-Type'] = 'application/json';
  }
  return config;
});

// ✅ Response interceptor — logout hanya pada 401, 403 tidak logout
AxiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const requestUrl = String(error.config?.url ?? '');
    const isLoginRequest = requestUrl.includes('users/login');

    if (status === 429) {
      const rateLimitPayload = storeRateLimitPayload(error);
      error.message = rateLimitPayload.message;
      error.isRateLimitHandled = true;
      notifyRateLimit(error);

      if (router.currentRoute.value.path !== '/too-many-requests') {
        await router.replace('/too-many-requests').catch(() => undefined);
      }
    }

    if (status === 401 && !isLoginRequest) {
      localStorage.removeItem('userData');
      localStorage.removeItem('expirationDate');
      store.commit(`auth/${SET_USER_TOKEN_DATA_MUTATION}`, null);

      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    }

    // 403: role tidak cukup. Jangan hapus sesi / redirect. Teruskan error ke UI.
    return Promise.reject(error);
  }
);

export default AxiosInstance;
