import { apiRequest } from "../../lib/apiClient";
import type { User, UserRole } from "../../types/api";

export type CreateUserPayload = {
  name: string;
  email: string;
  password: string;
  role: UserRole;
};

export type UpdateUserPayload = {
  name?: string;
  role?: UserRole;
  isActive?: boolean;
};

export function listUsers(token: string) {
  return apiRequest<{ users: User[] }>("/users", { token });
}

export function createUser(token: string, payload: CreateUserPayload) {
  return apiRequest<{ user: User }>("/users", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

export function updateUser(token: string, id: string, payload: UpdateUserPayload) {
  return apiRequest<{ user: User }>(`/users/${id}`, {
    method: "PATCH",
    token,
    body: JSON.stringify(payload),
  });
}

export function deactivateUser(token: string, id: string) {
  return apiRequest<{ user: User }>(`/users/${id}`, {
    method: "DELETE",
    token,
  });
}
