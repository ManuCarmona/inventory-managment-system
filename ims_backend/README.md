# Inventory Management System API

Backend API for an Inventory Management System portfolio project.

## Tech Stack

- Node.js
- Express
- TypeScript
- PostgreSQL
- Prisma
- JWT
- Zod
- Swagger

## Current Status

Stage 19: Dedicated test database and stock-flow integration tests.

The project currently includes:

- Express app setup
- TypeScript configuration
- Environment variable validation
- Central API router
- Health check endpoint
- Global error handler
- Prisma schema for the V1 data model
- Prisma Client setup
- JWT authentication
- Protected current-user endpoint
- Role-based authorization middleware
- Protected users endpoints
- Categories endpoints
- Products endpoints
- Batches endpoints
- Warehouses endpoints
- Stock movement endpoints
- Inventory balance endpoint
- Dashboard metrics endpoint
- Swagger UI documentation
- Vitest test setup
- Supertest API integration tests
- Tests for health check, login, current user and protected dashboard access
- Dedicated PostgreSQL test database configuration
- Stock entry/exit integration test with inventory assertions

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run typecheck
npm run test
npm run test:integration
npm run test:watch
npm run db:validate
npm run db:generate
npm run db:migrate
npm run db:deploy
npm run db:seed
npm run db:studio
npm run db:up
npm run db:down
npm run db:logs
```

## Database

The API is configured to use PostgreSQL through Prisma.

Local connection example:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/inventory_management_system?schema=public"
CORS_ORIGIN="http://localhost:5173,http://127.0.0.1:5173"
```

Before running migrations, make sure PostgreSQL is running and that the database exists.

If PostgreSQL is installed locally, create the database:

```sql
CREATE DATABASE inventory_management_system;
```

If you prefer Docker Desktop, start PostgreSQL with:

```bash
npm run db:up
```

This creates a PostgreSQL container with the database `inventory_management_system`.

```bash
npm run db:migrate -- --name init
```

Seed default roles, the main warehouse and a development admin user:

```bash
npm run db:seed
```

Default development admin:

```text
Email: admin@ims.local
Password: Admin123!
```

## Test Database

Integration tests use a separate PostgreSQL database:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/inventory_management_system_test?schema=public"
```

Create the database once in PostgreSQL:

```sql
CREATE DATABASE inventory_management_system_test;
```

Then prepare and run the integration suite:

```bash
npm run test:integration
```

This resets the test schema, runs the seed and executes the API tests.

## Authentication

```http
POST /api/auth/login
```

Request body:

```json
{
  "email": "admin@ims.local",
  "password": "Admin123!"
}
```

```http
GET /api/auth/me
Authorization: Bearer <token>
```

## Users

All users endpoints require a valid JWT.

```http
GET /api/users
Roles: ADMIN, MANAGER
```

```http
GET /api/users/:id
Roles: ADMIN, MANAGER
```

```http
POST /api/users
Roles: ADMIN
```

Request body:

```json
{
  "name": "Operator Demo",
  "email": "operator.demo@ims.local",
  "password": "Operator123!",
  "role": "OPERATOR"
}
```

```http
PATCH /api/users/:id
Roles: ADMIN
```

```http
DELETE /api/users/:id
Roles: ADMIN
```

## Categories

All categories endpoints require a valid JWT.

```http
GET /api/categories
Roles: ADMIN, MANAGER, OPERATOR
```

```http
POST /api/categories
Roles: ADMIN, MANAGER
```

```json
{
  "name": "Medical Supplies",
  "description": "Products used for medical operations"
}
```

```http
PATCH /api/categories/:id
Roles: ADMIN, MANAGER
```

```http
DELETE /api/categories/:id
Roles: ADMIN, MANAGER
```

## Products

All products endpoints require a valid JWT.

```http
GET /api/products
Roles: ADMIN, MANAGER, OPERATOR
```

```http
POST /api/products
Roles: ADMIN, MANAGER
```

```json
{
  "sku": "GLOVES-NITRILE-M",
  "name": "Nitrile Gloves Medium",
  "description": "Box of nitrile gloves, size M",
  "minStock": 25,
  "categoryId": "<category-id>"
}
```

```http
PATCH /api/products/:id
Roles: ADMIN, MANAGER
```

```http
DELETE /api/products/:id
Roles: ADMIN, MANAGER
```

## Batches

All batches endpoints require a valid JWT.

```http
GET /api/batches
GET /api/batches?productId=<product-id>
Roles: ADMIN, MANAGER, OPERATOR
```

```http
POST /api/batches
Roles: ADMIN, MANAGER
```

```json
{
  "productId": "<product-id>",
  "batchNumber": "LOT-2026-A",
  "expirationDate": "2027-12-31T00:00:00.000Z"
}
```

```http
PATCH /api/batches/:id
Roles: ADMIN, MANAGER
```

```http
DELETE /api/batches/:id
Roles: ADMIN, MANAGER
```

## Warehouses

All warehouses endpoints require a valid JWT.

```http
GET /api/warehouses
Roles: ADMIN, MANAGER, OPERATOR
```

```http
POST /api/warehouses
Roles: ADMIN, MANAGER
```

```json
{
  "name": "Secondary Warehouse",
  "location": "West aisle"
}
```

```http
PATCH /api/warehouses/:id
Roles: ADMIN, MANAGER
```

```http
DELETE /api/warehouses/:id
Roles: ADMIN, MANAGER
```

## Stock Movements

All stock movement endpoints require a valid JWT.

```http
GET /api/stock-movements
GET /api/stock-movements?type=IN&productId=<product-id>&warehouseId=<warehouse-id>
Roles: ADMIN, MANAGER, OPERATOR
```

```http
POST /api/stock-movements
Roles: ADMIN, MANAGER, OPERATOR
```

Entry example:

```json
{
  "type": "IN",
  "warehouseId": "<warehouse-id>",
  "reason": "Initial stock receipt",
  "items": [
    {
      "productId": "<product-id>",
      "batchId": "<batch-id>",
      "quantity": 100
    }
  ]
}
```

Exit example:

```json
{
  "type": "OUT",
  "warehouseId": "<warehouse-id>",
  "reason": "Internal usage",
  "items": [
    {
      "productId": "<product-id>",
      "batchId": "<batch-id>",
      "quantity": 30
    }
  ]
}
```

```http
GET /api/stock-movements/:id
Roles: ADMIN, MANAGER, OPERATOR
```

## Inventory

```http
GET /api/inventory
GET /api/inventory?productId=<product-id>&batchId=<batch-id>&warehouseId=<warehouse-id>
Roles: ADMIN, MANAGER, OPERATOR
```

## Dashboard

```http
GET /api/dashboard
Roles: ADMIN, MANAGER, OPERATOR
```

The dashboard returns:

- Summary totals
- Low-stock products
- Stock by category
- Stock by warehouse
- Recent stock movements

## API Documentation

Swagger UI:

```http
GET /api/docs
```

OpenAPI JSON:

```http
GET /api/docs.json
```

## Tests

The backend test suite uses Vitest and Supertest.

```bash
npm run test
```

The regular `npm run test` command expects the test database to already be
prepared. Use `npm run test:integration` when you want a clean test run.

## Health Check

```http
GET /api/health
```

Expected response:

```json
{
  "status": "ok",
  "service": "inventory-management-system-api"
}
```

## Next Stage

The next step is improving reusable frontend form/table components or adding
more backend tests for validation and role permissions.
