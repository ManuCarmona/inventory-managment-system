export const openApiDocument = {
  openapi: "3.0.3",
  info: {
    title: "Inventory Management System API",
    version: "1.0.0",
    description:
      "REST API for managing users, products, batches, warehouses, stock movements and inventory balances.",
  },
  servers: [
    {
      url: "http://localhost:4000/api",
      description: "Local development server",
    },
  ],
  tags: [
    { name: "Auth" },
    { name: "Users" },
    { name: "Categories" },
    { name: "Products" },
    { name: "Batches" },
    { name: "Warehouses" },
    { name: "Stock Movements" },
    { name: "Inventory" },
    { name: "Dashboard" },
    { name: "Health" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      ErrorResponse: {
        type: "object",
        properties: {
          message: { type: "string", example: "Invalid request data" },
        },
      },
      LoginRequest: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", example: "admin@ims.local" },
          password: { type: "string", example: "Admin123!" },
        },
      },
      AuthUser: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          name: { type: "string", example: "Admin User" },
          email: { type: "string", example: "admin@ims.local" },
          role: { type: "string", example: "ADMIN" },
        },
      },
      LoginResponse: {
        type: "object",
        properties: {
          token: { type: "string" },
          user: { $ref: "#/components/schemas/AuthUser" },
        },
      },
      CategoryInput: {
        type: "object",
        required: ["name"],
        properties: {
          name: { type: "string", example: "Medical Supplies" },
          description: {
            type: "string",
            example: "Products used for medical operations",
          },
        },
      },
      ProductInput: {
        type: "object",
        required: ["sku", "name", "categoryId"],
        properties: {
          sku: { type: "string", example: "GLOVES-NITRILE-M" },
          name: { type: "string", example: "Nitrile Gloves Medium" },
          description: {
            type: "string",
            example: "Box of nitrile gloves, size M",
          },
          minStock: { type: "integer", minimum: 0, example: 25 },
          categoryId: { type: "string", format: "uuid" },
        },
      },
      BatchInput: {
        type: "object",
        required: ["productId", "batchNumber"],
        properties: {
          productId: { type: "string", format: "uuid" },
          batchNumber: { type: "string", example: "LOT-2026-A" },
          expirationDate: {
            type: "string",
            format: "date-time",
            example: "2027-12-31T00:00:00.000Z",
          },
        },
      },
      WarehouseInput: {
        type: "object",
        required: ["name"],
        properties: {
          name: { type: "string", example: "Secondary Warehouse" },
          location: { type: "string", example: "West aisle" },
        },
      },
      UserCreateInput: {
        type: "object",
        required: ["name", "email", "password", "role"],
        properties: {
          name: { type: "string", example: "Operator Demo" },
          email: { type: "string", example: "operator.demo@ims.local" },
          password: { type: "string", example: "Operator123!" },
          role: {
            type: "string",
            enum: ["ADMIN", "MANAGER", "OPERATOR"],
            example: "OPERATOR",
          },
        },
      },
      StockMovementInput: {
        type: "object",
        required: ["type", "warehouseId", "items"],
        properties: {
          type: {
            type: "string",
            enum: ["IN", "OUT", "ADJUSTMENT"],
            example: "IN",
          },
          warehouseId: { type: "string", format: "uuid" },
          reason: { type: "string", example: "Initial stock receipt" },
          items: {
            type: "array",
            minItems: 1,
            items: {
              type: "object",
              required: ["productId", "batchId", "quantity"],
              properties: {
                productId: { type: "string", format: "uuid" },
                batchId: { type: "string", format: "uuid" },
                quantity: { type: "integer", minimum: 0, example: 100 },
              },
            },
          },
        },
      },
    },
    responses: {
      Unauthorized: {
        description: "Authentication token is missing or invalid",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ErrorResponse" },
          },
        },
      },
      Forbidden: {
        description: "Authenticated user does not have enough permissions",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ErrorResponse" },
          },
        },
      },
      NotFound: {
        description: "Resource not found",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ErrorResponse" },
          },
        },
      },
    },
  },
  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Check API health",
        responses: {
          "200": { description: "API is running" },
        },
      },
    },
    "/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Login with email and password",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/LoginRequest" },
            },
          },
        },
        responses: {
          "200": {
            description: "Login successful",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/LoginResponse" },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
        },
      },
    },
    "/auth/me": {
      get: {
        tags: ["Auth"],
        summary: "Get current authenticated user",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Current user" },
          "401": { $ref: "#/components/responses/Unauthorized" },
        },
      },
    },
    "/users": {
      get: {
        tags: ["Users"],
        summary: "List users",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Users list" },
          "403": { $ref: "#/components/responses/Forbidden" },
        },
      },
      post: {
        tags: ["Users"],
        summary: "Create user",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/UserCreateInput" },
            },
          },
        },
        responses: {
          "201": { description: "User created" },
          "403": { $ref: "#/components/responses/Forbidden" },
        },
      },
    },
    "/users/{id}": pathById("Users", "user"),
    "/categories": collectionPath("Categories", "category", "CategoryInput"),
    "/categories/{id}": pathById("Categories", "category"),
    "/products": collectionPath("Products", "product", "ProductInput"),
    "/products/{id}": pathById("Products", "product"),
    "/batches": {
      get: {
        tags: ["Batches"],
        summary: "List batches",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "productId",
            in: "query",
            schema: { type: "string", format: "uuid" },
          },
        ],
        responses: { "200": { description: "Batches list" } },
      },
      post: createPath("Batches", "batch", "BatchInput"),
    },
    "/batches/{id}": pathById("Batches", "batch"),
    "/warehouses": collectionPath("Warehouses", "warehouse", "WarehouseInput"),
    "/warehouses/{id}": pathById("Warehouses", "warehouse"),
    "/stock-movements": {
      get: {
        tags: ["Stock Movements"],
        summary: "List stock movements",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "type",
            in: "query",
            schema: { type: "string", enum: ["IN", "OUT", "ADJUSTMENT"] },
          },
          {
            name: "warehouseId",
            in: "query",
            schema: { type: "string", format: "uuid" },
          },
          {
            name: "productId",
            in: "query",
            schema: { type: "string", format: "uuid" },
          },
        ],
        responses: { "200": { description: "Stock movements list" } },
      },
      post: {
        tags: ["Stock Movements"],
        summary: "Create stock movement and update inventory balance",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/StockMovementInput" },
            },
          },
        },
        responses: {
          "201": { description: "Stock movement created" },
          "400": {
            description:
              "Invalid movement, inactive resource or insufficient stock",
          },
        },
      },
    },
    "/stock-movements/{id}": {
      get: {
        tags: ["Stock Movements"],
        summary: "Get stock movement by id",
        security: [{ bearerAuth: [] }],
        parameters: [idParameter()],
        responses: {
          "200": { description: "Stock movement detail" },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
    },
    "/inventory": {
      get: {
        tags: ["Inventory"],
        summary: "List inventory balances",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "productId",
            in: "query",
            schema: { type: "string", format: "uuid" },
          },
          {
            name: "batchId",
            in: "query",
            schema: { type: "string", format: "uuid" },
          },
          {
            name: "warehouseId",
            in: "query",
            schema: { type: "string", format: "uuid" },
          },
        ],
        responses: { "200": { description: "Inventory balances" } },
      },
    },
    "/dashboard": {
      get: {
        tags: ["Dashboard"],
        summary: "Get inventory dashboard metrics",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description:
              "Summary, low-stock products, stock aggregations and recent movements",
          },
        },
      },
    },
  },
};

function collectionPath(tag: string, resource: string, schemaName: string) {
  return {
    get: {
      tags: [tag],
      summary: `List ${resource}s`,
      security: [{ bearerAuth: [] }],
      responses: {
        "200": { description: `${resource}s list` },
      },
    },
    post: createPath(tag, resource, schemaName),
  };
}

function createPath(tag: string, resource: string, schemaName: string) {
  return {
    tags: [tag],
    summary: `Create ${resource}`,
    security: [{ bearerAuth: [] }],
    requestBody: {
      required: true,
      content: {
        "application/json": {
          schema: { $ref: `#/components/schemas/${schemaName}` },
        },
      },
    },
    responses: {
      "201": { description: `${resource} created` },
      "403": { $ref: "#/components/responses/Forbidden" },
    },
  };
}

function pathById(tag: string, resource: string) {
  return {
    get: {
      tags: [tag],
      summary: `Get ${resource} by id`,
      security: [{ bearerAuth: [] }],
      parameters: [idParameter()],
      responses: {
        "200": { description: `${resource} detail` },
        "404": { $ref: "#/components/responses/NotFound" },
      },
    },
    patch: {
      tags: [tag],
      summary: `Update ${resource}`,
      security: [{ bearerAuth: [] }],
      parameters: [idParameter()],
      responses: {
        "200": { description: `${resource} updated` },
        "403": { $ref: "#/components/responses/Forbidden" },
        "404": { $ref: "#/components/responses/NotFound" },
      },
    },
    delete: {
      tags: [tag],
      summary: `Deactivate ${resource}`,
      security: [{ bearerAuth: [] }],
      parameters: [idParameter()],
      responses: {
        "200": { description: `${resource} deactivated` },
        "403": { $ref: "#/components/responses/Forbidden" },
        "404": { $ref: "#/components/responses/NotFound" },
      },
    },
  };
}

function idParameter() {
  return {
    name: "id",
    in: "path",
    required: true,
    schema: { type: "string", format: "uuid" },
  };
}
