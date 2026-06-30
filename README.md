# Inventory Management System

Full stack inventory management web app built as a portfolio project for a Junior Full Stack Developer role.

The system manages products, categories, batches, warehouses, stock movements, users, roles and dashboard metrics. It includes authentication, role-based authorization, API documentation and automated tests.

## Tech Stack

### Frontend

- React
- TypeScript
- Vite
- React Router
- Vitest
- React Testing Library

### Backend

- Node.js
- Express
- TypeScript
- PostgreSQL
- Prisma
- JWT
- Zod
- Swagger
- Vitest
- Supertest

## Features

- JWT login
- Role-based navigation and protected routes
- Dashboard with inventory metrics
- Product and category management
- Warehouse and batch management
- Stock entries, exits and adjustments
- Inventory balance tracking
- User management by role
- Swagger API documentation
- Frontend unit/integration tests
- Backend API integration tests with a dedicated test database

## Project Structure

```text
IMS/
  ims_backend/    Express + Prisma + PostgreSQL API
  ims_frontend/   React + TypeScript + Vite app
```

## Screenshots

Add a dashboard screenshot or short GIF here after running the app locally or deploying it.

```text
docs/screenshots/dashboard.png
```

## Getting Started

### 1. Backend

```bash
cd ims_backend
npm install
```

Create `.env` from `.env.example` and configure:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/inventory_management_system?schema=public"
CORS_ORIGIN="http://localhost:5173,http://127.0.0.1:5173"
JWT_SECRET="development-secret"
JWT_EXPIRES_IN="1d"
```

Run Prisma and seed:

```bash
npm run db:migrate -- --name init
npm run db:seed
npm run dev
```

Backend URL:

```text
http://localhost:4000/api
```

Swagger docs:

```text
http://localhost:4000/api/docs
```

### 2. Frontend

```bash
cd ims_frontend
npm install
```

Create `.env` from `.env.example` and configure:

```env
VITE_API_URL=http://localhost:4000/api
```

Run the app:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## Default Development User

```text
Email: admin@ims.local
Password: Admin123!
```

## Tests

### Backend

```bash
cd ims_backend
npm run test
npm run test:integration
npm run typecheck
npm run build
```

### Frontend

```bash
cd ims_frontend
npm run test
npm run lint
npm run build
```

## Deployment Plan

- Backend: Railway with PostgreSQL
- Frontend: Vercel

Required production environment variables:

### Backend

```env
NODE_ENV=production
DATABASE_URL=<railway-postgres-url>
CORS_ORIGIN=<vercel-frontend-url>
JWT_SECRET=<strong-production-secret>
JWT_EXPIRES_IN=1d
```

### Frontend

```env
VITE_API_URL=<railway-backend-url>/api
```

## Portfolio Notes

This project demonstrates:

- Full stack architecture
- REST API design
- Relational data modeling
- Authentication and authorization
- Inventory business rules
- Database migrations and seeding
- API documentation
- Frontend routing
- Automated tests
- Deployment-ready environment configuration
