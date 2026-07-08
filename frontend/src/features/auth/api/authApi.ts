import { api } from "@/lib/axios";
import type { AuthResponse, User, ApiEnvelope } from "../types";

export const authApi = {
  register: (payload: any) =>
    api.post<ApiEnvelope<AuthResponse>>("/auth/register", payload),
  login: (payload: any) =>
    api.post<ApiEnvelope<AuthResponse>>("/auth/login", payload),
  me: () => api.get<ApiEnvelope<User>>("/auth/me"),
  logout: () => api.post<ApiEnvelope<void>>("/auth/logout"),
};
