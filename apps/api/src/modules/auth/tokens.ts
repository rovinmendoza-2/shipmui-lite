import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";

export const AUTH_COOKIE = "shipmui_lite_token";

export interface AuthTokenPayload {
  sub: string;
}

/** Signs a stateless JWT for the given user id. */
export function signAuthToken(userId: string): string {
  return jwt.sign({}, env.JWT_SECRET, {
    algorithm: "HS256",
    subject: userId,
    expiresIn: env.JWT_TTL_DAYS * 24 * 60 * 60,
  });
}

export function verifyAuthToken(token: string): AuthTokenPayload | null {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET, { algorithms: ["HS256"] });
    if (typeof decoded === "string" || typeof decoded.sub !== "string") return null;
    return { sub: decoded.sub };
  } catch {
    return null;
  }
}
