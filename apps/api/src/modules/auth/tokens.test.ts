import { describe, expect, it } from "vitest";
import jwt from "jsonwebtoken";
import { signAuthToken, verifyAuthToken } from "./tokens.js";

describe("auth tokens", () => {
  it("round-trips the user id", () => {
    const token = signAuthToken("user_123");
    expect(verifyAuthToken(token)).toEqual({ sub: "user_123" });
  });

  it("rejects tampered tokens", () => {
    const token = signAuthToken("user_123");
    expect(verifyAuthToken(token.slice(0, -2) + "xx")).toBeNull();
    expect(verifyAuthToken("not-a-jwt")).toBeNull();
  });

  it("rejects tokens signed with another secret", () => {
    const forged = jwt.sign({}, "another-secret-that-is-also-long-enough-000", { subject: "user_123", algorithm: "HS256" });
    expect(verifyAuthToken(forged)).toBeNull();
  });

  it("rejects expired tokens", () => {
    const expired = jwt.sign({}, process.env.JWT_SECRET!, { subject: "user_123", algorithm: "HS256", expiresIn: -10 });
    expect(verifyAuthToken(expired)).toBeNull();
  });
});
