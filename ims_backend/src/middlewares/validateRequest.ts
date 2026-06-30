import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { ZodError } from "zod";

import { HttpError } from "../utils/httpError";

export const validateRequest =
  (schema: ZodType): RequestHandler =>
  (req, _res, next) => {
    try {
      const parsedRequest = schema.parse({
        body: req.body,
        params: req.params,
        query: req.query,
      }) as {
        body?: unknown;
        params?: Record<string, unknown>;
        query?: Record<string, unknown>;
      };

      if ("body" in parsedRequest) {
        req.body = parsedRequest.body;
      }

      if ("params" in parsedRequest) {
        Object.assign(req.params, parsedRequest.params);
      }

      if ("query" in parsedRequest) {
        Object.assign(req.query, parsedRequest.query);
      }

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        next(new HttpError(400, "Invalid request data"));
        return;
      }

      next(error);
    }
  };
