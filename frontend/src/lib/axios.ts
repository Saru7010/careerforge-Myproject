import axios from "axios";
import { env } from "@/config/env";
import { store } from "@/app/store";
import { setAccessToken, logout } from "@/features/auth/authSlice";

export const api = axios.create({
  baseURL: env.VITE_API_BASE_URL,
  withCredentials: true, // send refreshToken httpOnly cookie
});

api.interceptors.request.use((config) => {
  const token = store.getState().auth.accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
type QueueItem = { resolve: (v: unknown) => void; reject: (e: unknown) => void; original: any };
let queue: QueueItem[] = [];

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;

    // Never intercept the refresh call itself (or requests with no config) —
    // otherwise a failed refresh recurses back into this handler and the
    // original request's promise never resolves or rejects (infinite hang).
    if (!original || original.url === "/auth/refresh") {
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;

      if (isRefreshing) {
        // Queue this request until the in-flight refresh finishes.
        return new Promise((resolve, reject) => {
          queue.push({ resolve, reject, original });
        });
      }

      isRefreshing = true;
      try {
        const { data } = await api.post("/auth/refresh");
        const newToken = data.data.accessToken;
        store.dispatch(setAccessToken(newToken));
        queue.forEach(({ resolve, original: queuedConfig }) => {
          resolve(api(queuedConfig));
        });
        queue = [];
        return api(original);
      } catch (e) {
        queue.forEach(({ reject }) => reject(e));
        queue = [];
        store.dispatch(logout());
        return Promise.reject(e);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  }
);
