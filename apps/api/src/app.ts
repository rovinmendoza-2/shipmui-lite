import express, { type Express } from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { pinoHttp } from "pino-http";
import { rateLimit } from "express-rate-limit";
import { env, isTest } from "./config/env.js";
import { logger } from "./lib/logger.js";
import { errorHandler, notFoundHandler } from "./middleware/error-handler.js";
import { healthRouter } from "./modules/health/health.routes.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { itemsRouter } from "./modules/items/items.routes.js";

/** Parses a single origin or a comma-separated list of origins (trailing slashes are ignored). */
export function parseCorsOrigins(value: string): string[] {
  return value
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter((origin) => origin.length > 0);
}

export function createApp(): Express {
  const app = express();

  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  app.use(helmet());
  app.use(cors({ origin: parseCorsOrigins(env.CORS_ORIGIN), credentials: true }));
  if (!isTest) app.use(pinoHttp({ logger }));

  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  app.use(
    "/api",
    rateLimit({
      windowMs: 60 * 1000,
      limit: 300,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      skip: () => env.RATE_LIMIT_DISABLED || isTest,
      message: { error: { code: "RATE_LIMITED", message: "Too many requests. Please slow down." } },
    }),
  );

  app.use("/api/health", healthRouter);
  app.use("/api/auth", authRouter);
  app.use("/api/items", itemsRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
