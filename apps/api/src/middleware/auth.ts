import type { NextFunction, Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { unauthorized } from "../lib/errors.js";
import { AUTH_COOKIE, verifyAuthToken } from "../modules/auth/tokens.js";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

/** Reads the JWT from the httpOnly cookie, or from an `Authorization: Bearer` header for API clients. */
export function readAuthToken(req: Request): string | null {
  const cookies = req.cookies as Record<string, string | undefined> | undefined;
  const cookieToken = cookies?.[AUTH_COOKIE];
  if (cookieToken) return cookieToken;
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) return header.slice(7).trim() || null;
  return null;
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const token = readAuthToken(req);
  if (!token) throw unauthorized();

  const payload = verifyAuthToken(token);
  if (!payload) throw unauthorized("Invalid or expired token", "TOKEN_INVALID");

  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user) throw unauthorized("Invalid or expired token", "TOKEN_INVALID");

  req.user = { id: user.id, email: user.email, name: user.name, createdAt: user.createdAt };
  next();
}

export function currentUser(req: Request): AuthUser {
  if (!req.user) throw unauthorized();
  return req.user;
}
