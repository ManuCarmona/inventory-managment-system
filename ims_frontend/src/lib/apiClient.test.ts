import { afterEach, describe, expect, it, vi } from "vitest";

import { apiRequest } from "./apiClient";

describe("apiRequest", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("sends JSON requests with authorization when a token is provided", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ ok: true }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await apiRequest("/products", {
      method: "POST",
      token: "test-token",
      body: JSON.stringify({ name: "Laptop" }),
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:4000/api/products",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ name: "Laptop" }),
      }),
    );

    const requestOptions = fetchMock.mock.calls[0][1] as RequestInit;
    const headers = requestOptions.headers as Headers;

    expect(headers.get("Authorization")).toBe("Bearer test-token");
    expect(headers.get("Content-Type")).toBe("application/json");
  });

  it("throws the API error message when a request fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        json: () => Promise.resolve({ message: "Invalid credentials" }),
      }),
    );

    await expect(apiRequest("/auth/login")).rejects.toThrow("Invalid credentials");
  });
});
