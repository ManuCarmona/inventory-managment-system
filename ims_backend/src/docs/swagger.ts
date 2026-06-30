import type { Express } from "express";
import swaggerUi from "swagger-ui-express";

import { openApiDocument } from "./openapi";

export function setupSwagger(app: Express) {
  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openApiDocument));
  app.get("/api/docs.json", (_req, res) => {
    res.json(openApiDocument);
  });
}
