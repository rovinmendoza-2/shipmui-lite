import { Router, type Request, type Response } from "express";
import { prisma } from "../../lib/prisma.js";

export const healthRouter: Router = Router();

healthRouter.get("/", async (_req: Request, res: Response) => {
  let database: "up" | "down" = "up";
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    database = "down";
  }
  res.status(database === "up" ? 200 : 503).json({
    status: database === "up" ? "ok" : "degraded",
    database,
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  });
});
