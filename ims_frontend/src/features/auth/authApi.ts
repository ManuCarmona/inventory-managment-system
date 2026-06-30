import { apiRequest } from "../../lib/apiClient";
import type { AuthUser, LoginResponse } from "../../types/api";

export function login(email: string, password: string) {
  return apiRequest<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function getCurrentUser(token: string) {
  return apiRequest<{ user: AuthUser }>("/auth/me", {
    token,
  });
}
