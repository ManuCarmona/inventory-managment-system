import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { App } from "./App";
import { getCurrentUser, login } from "../features/auth/authApi";
import { getDashboard } from "../features/dashboard/dashboardApi";

vi.mock("../features/auth/authApi", () => ({
  getCurrentUser: vi.fn(),
  login: vi.fn(),
}));

vi.mock("../features/dashboard/dashboardApi", () => ({
  getDashboard: vi.fn(),
}));

const mockedGetCurrentUser = vi.mocked(getCurrentUser);
const mockedLogin = vi.mocked(login);
const mockedGetDashboard = vi.mocked(getDashboard);

const dashboardResponse = {
  dashboard: {
    summary: {
      activeProducts: 3,
      activeCategories: 2,
      activeWarehouses: 1,
      totalStockUnits: 42,
      lowStockProducts: 0,
      recentMovements: 1,
    },
    lowStockProducts: [],
    stockByCategory: [
      {
        categoryId: "category-1",
        categoryName: "Hardware",
        quantity: 42,
      },
    ],
    stockByWarehouse: [
      {
        warehouseId: "warehouse-1",
        warehouseName: "Main Warehouse",
        quantity: 42,
      },
    ],
    recentMovements: [
      {
        id: "movement-1",
        type: "IN" as const,
        reason: "Initial stock",
        createdAt: "2026-06-29T00:00:00.000Z",
        user: {
          id: "user-1",
          name: "Admin User",
          email: "admin@ims.local",
        },
        warehouse: {
          id: "warehouse-1",
          name: "Main Warehouse",
        },
        items: [
          {
            quantity: 42,
            product: {
              id: "product-1",
              sku: "SKU-001",
              name: "Laptop",
            },
            batch: {
              id: "batch-1",
              batchNumber: "BATCH-001",
            },
          },
        ],
      },
    ],
  },
};

describe("App routing and authentication", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    mockedGetDashboard.mockResolvedValue(dashboardResponse);
  });

  it("logs in and redirects the user to the dashboard route", async () => {
    mockedLogin.mockResolvedValue({
      token: "admin-token",
      user: {
        id: "user-1",
        name: "Admin User",
        email: "admin@ims.local",
        role: "ADMIN",
      },
    });
    mockedGetCurrentUser.mockResolvedValue({
      user: {
        id: "user-1",
        name: "Admin User",
        email: "admin@ims.local",
        role: "ADMIN",
      },
    });

    render(
      <MemoryRouter initialEntries={["/catalog"]}>
        <App />
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));

    expect(await screen.findByRole("heading", { name: "Dashboard" })).toBeVisible();
    expect(await screen.findByText("Admin User - ADMIN")).toBeVisible();
    expect(localStorage.getItem("ims_token")).toBe("admin-token");
  });

  it("redirects operators away from the users route after loading their session", async () => {
    localStorage.setItem("ims_token", "operator-token");
    mockedGetCurrentUser.mockResolvedValue({
      user: {
        id: "user-2",
        name: "Operator User",
        email: "operator@ims.local",
        role: "OPERATOR",
      },
    });

    render(
      <MemoryRouter initialEntries={["/users"]}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getAllByText("Loading session")[0]).toBeVisible();

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Dashboard" })).toBeVisible();
    });
    expect(screen.getByText("Operator User - OPERATOR")).toBeVisible();
  });
});
