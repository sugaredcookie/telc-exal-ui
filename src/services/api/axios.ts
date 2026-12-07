import axios, { AxiosError } from 'axios';
import type {  AxiosResponse, AxiosRequestHeaders } from 'axios';

import { useErrorStore } from '../../store/errorStore';
import { parseErrorMessage } from './errorParser';
import { getToken, clearTokensByType, getCurrentUserType } from '../auth/tokenService';

// In dev use the Vite proxy (relative `/api`) to avoid CORS; in prod use remote URL
const baseURL = `${import.meta.env.VITE_API_URL}`;

// Create axios instance with default config
const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    Accept: 'application/json',
  },
});

// Debug: log the baseURL being used
console.log('[Axios] Using baseURL:', baseURL, '(DEV mode:', import.meta.env.VITE_API_URL, ')');

// Request interceptor - automatically adds token to all requests
apiClient.interceptors.request.use(
  (config) => {
    console.log('[Axios Request]', config.method?.toUpperCase(), config.url);
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // If using ngrok in dev, add ngrok bypass header to avoid the browser warning page
    try {
      const apiUrl = (import.meta.env.VITE_API_URL ?? '') as string;
      if (apiUrl.includes('ngrok')) {
        config.headers = {
          ...(config.headers as unknown as Record<string, string> | undefined),
          'ngrok-skip-browser-warning': '69420',
        } as unknown as AxiosRequestHeaders;
      }
    } catch {
      // ignore if import.meta isn't available in some environments
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
// // let isRefreshing = false;
// type QueueItem = { resolve: (token: string | null) => void; reject: (err: unknown) => void };
// let failedQueue: QueueItem[] = [];

// const processQueue = (error: unknown, token: string | null = null) => {
//   failedQueue.forEach((prom) => {
//     if (error) {
//       prom.reject(error);
//     } else {
//       prom.resolve(token);
//     }
//   });
//   failedQueue = [];
// };

// Response interceptor
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error: AxiosError) => {
    // If 400 or 409 error -> extract message consistently using helpers
    if (error.response && (error.response.status === 409 || error.response.status === 400)) {
      const errorStore = useErrorStore.getState();
      const data = error?.response?.data ?? error?.response;
      const msg = parseErrorMessage(data);
      console.error('[Axios Error 400/409] Full response data:', data);
      console.error('[Axios Error] Parsed message:', msg);
      errorStore.setError(msg);
    }

    // Handle 401 Unauthorized - Only redirect if it's not a login/admin-login page
    // Since tokens now have long expiration (1 year), 401 usually means invalid token or server-side revocation
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      const isLoginPage = currentPath.includes('/login') || currentPath.includes('/admin/login');
      
      // Only redirect if not already on login page
      if (!isLoginPage) {
        const userType = getCurrentUserType();
        
        if (userType) {
          clearTokensByType(userType);
          window.location.href = userType === 'admin' ? '/admin/login' : '/login';
        }
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
