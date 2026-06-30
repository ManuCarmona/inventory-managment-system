import { Router } from "express";

import { authRouter } from "../modules/auth/auth.routes";
import { batchesRouter } from "../modules/batches/batches.routes";
import { categoriesRouter } from "../modules/categories/categories.routes";
import { dashboardRouter } from "../modules/dashboard/dashboard.routes";
import { healthRouter } from "../modules/health/health.routes";
import { inventoryRouter } from "../modules/inventory/inventory.routes";
import { productsRouter } from "../modules/products/products.routes";
import { stockMovementsRouter } from "../modules/stock-movements/stockMovements.routes";
import { usersRouter } from "../modules/users/users.routes";
import { warehousesRouter } from "../modules/warehouses/warehouses.routes";

export const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/batches", batchesRouter);
apiRouter.use("/categories", categoriesRouter);
apiRouter.use("/dashboard", dashboardRouter);
apiRouter.use("/health", healthRouter);
apiRouter.use("/inventory", inventoryRouter);
apiRouter.use("/products", productsRouter);
apiRouter.use("/stock-movements", stockMovementsRouter);
apiRouter.use("/users", usersRouter);
apiRouter.use("/warehouses", warehousesRouter);
