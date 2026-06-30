# Inventory Management System Frontend

React + TypeScript + Vite frontend for the Inventory Management System portfolio project.

## Tech Stack

- React
- TypeScript
- Vite
- CSS

## Current Status

Stage 17: Frontend tests.

The frontend currently includes:

- Vite React TypeScript setup
- Environment-based API URL
- Login screen connected to the backend
- JWT storage in localStorage
- Authenticated dashboard screen
- Dashboard metrics fetched from `/api/dashboard`
- Navigation between dashboard and catalog
- Categories list, creation and deactivation
- Products list, creation and deactivation
- Warehouses list and creation
- Batches list and creation
- Inventory balances list
- Stock movement creation
- Recent stock movements list
- Users list for Admin and Manager roles
- User creation for Admin role
- User activation and deactivation for Admin role
- Role-aware navigation
- Feature views split by domain
- Shared UI components for metrics and status badges
- Client-side routes for `/dashboard`, `/catalog`, `/stock` and `/users`
- Role-protected users route
- Vitest test setup
- React Testing Library setup
- Tests for API requests, login flow and protected user route
- Responsive base layout

## Environment

```env
VITE_API_URL=http://localhost:4000/api
```

## Scripts

```bash
npm run dev
npm run build
npm run lint
npm run test
npm run preview
```

## Development

Start the backend first on port `4000`, then run:

```bash
npm run dev
```

Default development credentials:

```text
Email: admin@ims.local
Password: Admin123!
```

## Next Stage

The next step is polishing reusable form and table components or adding backend
integration tests for the API.
