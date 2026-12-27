import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import { badRequest } from "../lib/errors.js";

type Source = "body" | "query" | "params";

/**
 * Validates a request segment with a Zod schema and replaces it with the parsed value.
 * Parsed query values are stored on `res.locals.query` because Express 5 exposes `req.query` as a getter.
 */
export function validate(schema: ZodType, source: Source = "body") {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      next(
        badRequest(
          "Validation failed",
          result.error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message })),
          "VALIDATION_ERROR",
        ),
      );
      return;
    }
    if (source === "query") {
      res.locals.query = result.data;
    } else if (source === "body") {
      req.body = result.data;
    } else {
      res.locals.params = result.data;
    }
    next();
  };
}

export function validatedQuery<T>(res: Response): T {
  return res.locals.query as T;
}

/** Express 5 types route params as `string | string[]`; normalize to a single string. */
export function param(req: Request, name: string): string {
  const value = req.params[name];
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}
