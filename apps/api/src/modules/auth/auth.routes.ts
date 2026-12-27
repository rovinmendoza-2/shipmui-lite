import { Router, type CookieOptions, type Request, type Response } from "express";
import { rateLimit } from "express-rate-limit";
import {
  loginSchema,
  registerSchema,
  type AuthResponseDto,
  type LoginInput,
  type RegisterInput,
  type UserDto,
} from "@shipmui/shared";
import type { User } from "../../generated/prisma/client.js";
import { prisma } from "../../lib/prisma.js";
import { env, isProduction, isTest } from "../../config/env.js";
import { conflict, unauthorized } from "../../lib/errors.js";
import { hashPassword, verifyPassword } from "../../lib/password.js";
import { validate } from "../../middleware/validate.js";
import { currentUser, requireAuth } from "../../middleware/auth.js";
import { AUTH_COOKIE, signAuthToken } from "./tokens.js";

export const authRouter: Router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => env.RATE_LIMIT_DISABLED || isTest,
  message: { error: { code: "RATE_LIMITED", message: "Too many attempts. Please try again later." } },
});

export function toUserDto(user: Pick<User, "id" | "email" | "name" | "createdAt">): UserDto {
  return { id: user.id, email: user.email, name: user.name, createdAt: user.createdAt.toISOString() };
}

function cookieOptions(): CookieOptions {
  return { httpOnly: true, sameSite: "lax", secure: env.COOKIE_SECURE || isProduction, path: "/" };
}

function setAuthCookie(res: Response, userId: string) {
  res.cookie(AUTH_COOKIE, signAuthToken(userId), {
    ...cookieOptions(),
    maxAge: env.JWT_TTL_DAYS * 24 * 60 * 60 * 1000,
  });
}

authRouter.post("/register", authLimiter, validate(registerSchema), async (req: Request, res: Response) => {
  const input = req.body as RegisterInput;
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw conflict("An account with this email already exists", "EMAIL_TAKEN");

  const user = await prisma.user.create({
    data: { email: input.email, name: input.name, passwordHash: await hashPassword(input.password) },
  });
  setAuthCookie(res, user.id);
  const body: AuthResponseDto = { user: toUserDto(user) };
  res.status(201).json(body);
});

authRouter.post("/login", authLimiter, validate(loginSchema), async (req: Request, res: Response) => {
  const input = req.body as LoginInput;
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user || !(await verifyPassword(input.password, user.passwordHash))) {
    throw unauthorized("Invalid email or password", "INVALID_CREDENTIALS");
  }
  setAuthCookie(res, user.id);
  const body: AuthResponseDto = { user: toUserDto(user) };
  res.json(body);
});

authRouter.get("/me", requireAuth, (req: Request, res: Response) => {
  const body: AuthResponseDto = { user: toUserDto(currentUser(req)) };
  res.json(body);
});

authRouter.post("/logout", (_req: Request, res: Response) => {
  res.clearCookie(AUTH_COOKIE, cookieOptions());
  res.status(204).send();
});
