import { apiRequest } from "../../lib/apiClient";
import type { Dashboard } from "../../types/api";

export function getDashboard(token: string) {
  return apiRequest<{ dashboard: Dashboard }>("/dashboard", {
    token,
  });
}
