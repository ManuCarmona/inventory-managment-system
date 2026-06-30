import request from "supertest";

import { app } from "../app";

async function loginAsAdmin() {
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: "admin@ims.local",
      password: "Admin123!",
    })
    .expect(200);

  expect(response.body).toEqual(
    expect.objectContaining({
      token: expect.any(String),
      user: expect.objectContaining({
        email: "admin@ims.local",
        role: "ADMIN",
      }),
    }),
  );

  return response.body.token as string;
}

describe("API integration", () => {
  it("returns health status", async () => {
    const response = await request(app).get("/api/health").expect(200);

    expect(response.body).toEqual({
      status: "ok",
      service: "inventory-management-system-api",
    });
  });

  it("rejects invalid login credentials", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "admin@ims.local",
        password: "wrong-password",
      })
      .expect(401);

    expect(response.body).toEqual({
      message: "Invalid email or password",
    });
  });

  it("logs in and returns the current authenticated user", async () => {
    const token = await loginAsAdmin();

    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);

    expect(response.body.user).toEqual(
      expect.objectContaining({
        email: "admin@ims.local",
        role: "ADMIN",
      }),
    );
  });

  it("protects dashboard data when no token is provided", async () => {
    const response = await request(app).get("/api/dashboard").expect(401);

    expect(response.body).toEqual({
      message: "Authentication token is required",
    });
  });

  it("returns dashboard data for an authenticated admin", async () => {
    const token = await loginAsAdmin();

    const response = await request(app)
      .get("/api/dashboard")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);

    expect(response.body.dashboard).toEqual(
      expect.objectContaining({
        summary: expect.objectContaining({
          activeProducts: expect.any(Number),
          activeCategories: expect.any(Number),
          activeWarehouses: expect.any(Number),
          totalStockUnits: expect.any(Number),
          lowStockProducts: expect.any(Number),
          recentMovements: expect.any(Number),
        }),
        lowStockProducts: expect.any(Array),
        recentMovements: expect.any(Array),
        stockByCategory: expect.any(Array),
        stockByWarehouse: expect.any(Array),
      }),
    );
  });

  it("updates inventory when stock enters and exits a warehouse", async () => {
    const token = await loginAsAdmin();
    const suffix = Date.now();

    const categoryResponse = await request(app)
      .post("/api/categories")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: `Test Category ${suffix}`,
        description: "Created by integration tests",
      })
      .expect(201);

    const productResponse = await request(app)
      .post("/api/products")
      .set("Authorization", `Bearer ${token}`)
      .send({
        sku: `TEST-SKU-${suffix}`,
        name: `Test Product ${suffix}`,
        minStock: 5,
        categoryId: categoryResponse.body.category.id,
      })
      .expect(201);

    const batchResponse = await request(app)
      .post("/api/batches")
      .set("Authorization", `Bearer ${token}`)
      .send({
        productId: productResponse.body.product.id,
        batchNumber: `TEST-BATCH-${suffix}`,
      })
      .expect(201);

    const warehouseResponse = await request(app)
      .post("/api/warehouses")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: `Test Warehouse ${suffix}`,
        location: "Integration test location",
      })
      .expect(201);

    const movementItem = {
      productId: productResponse.body.product.id,
      batchId: batchResponse.body.batch.id,
    };

    await request(app)
      .post("/api/stock-movements")
      .set("Authorization", `Bearer ${token}`)
      .send({
        type: "IN",
        warehouseId: warehouseResponse.body.warehouse.id,
        reason: "Integration test entry",
        items: [
          {
            ...movementItem,
            quantity: 10,
          },
        ],
      })
      .expect(201);

    const inventoryAfterEntry = await request(app)
      .get("/api/inventory")
      .query({
        productId: movementItem.productId,
        batchId: movementItem.batchId,
        warehouseId: warehouseResponse.body.warehouse.id,
      })
      .set("Authorization", `Bearer ${token}`)
      .expect(200);

    expect(inventoryAfterEntry.body.inventory[0]).toEqual(
      expect.objectContaining({
        quantity: 10,
      }),
    );

    await request(app)
      .post("/api/stock-movements")
      .set("Authorization", `Bearer ${token}`)
      .send({
        type: "OUT",
        warehouseId: warehouseResponse.body.warehouse.id,
        reason: "Integration test exit",
        items: [
          {
            ...movementItem,
            quantity: 3,
          },
        ],
      })
      .expect(201);

    const inventoryAfterExit = await request(app)
      .get("/api/inventory")
      .query({
        productId: movementItem.productId,
        batchId: movementItem.batchId,
        warehouseId: warehouseResponse.body.warehouse.id,
      })
      .set("Authorization", `Bearer ${token}`)
      .expect(200);

    expect(inventoryAfterExit.body.inventory[0]).toEqual(
      expect.objectContaining({
        quantity: 7,
      }),
    );

    const insufficientStockResponse = await request(app)
      .post("/api/stock-movements")
      .set("Authorization", `Bearer ${token}`)
      .send({
        type: "OUT",
        warehouseId: warehouseResponse.body.warehouse.id,
        reason: "Integration test invalid exit",
        items: [
          {
            ...movementItem,
            quantity: 99,
          },
        ],
      })
      .expect(400);

    expect(insufficientStockResponse.body).toEqual({
      message: "Insufficient stock",
    });
  });
});
