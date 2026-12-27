import { describe, expect, it } from "vitest";
import {
  createItemSchema,
  listItemsQuerySchema,
  loginSchema,
  passwordSchema,
  registerSchema,
  updateItemSchema,
} from "./index.js";

describe("auth schemas", () => {
  it("normalizes emails to lowercase and trims them", () => {
    const parsed = loginSchema.parse({ email: "  Demo@ShipMUI.local ", password: "x" });
    expect(parsed.email).toBe("demo@shipmui.local");
  });

  it("rejects invalid emails", () => {
    expect(loginSchema.safeParse({ email: "not-an-email", password: "x" }).success).toBe(false);
  });

  it("rejects weak passwords", () => {
    expect(passwordSchema.safeParse("short1").success).toBe(false);
    expect(passwordSchema.safeParse("onlyletters").success).toBe(false);
    expect(passwordSchema.safeParse("12345678").success).toBe(false);
    expect(passwordSchema.safeParse("Password123").success).toBe(true);
  });

  it("requires a name on register", () => {
    expect(registerSchema.safeParse({ name: "A", email: "a@example.com", password: "Password123" }).success).toBe(false);
    expect(registerSchema.safeParse({ name: "Ada", email: "a@example.com", password: "Password123" }).success).toBe(true);
  });
});

describe("item schemas", () => {
  it("applies defaults when creating an item", () => {
    const parsed = createItemSchema.parse({ title: "  Write docs  " });
    expect(parsed).toMatchObject({ title: "Write docs", status: "BACKLOG", priority: "MEDIUM" });
  });

  it("rejects titles that are too short", () => {
    expect(createItemSchema.safeParse({ title: "x" }).success).toBe(false);
  });

  it("rejects unknown statuses", () => {
    expect(createItemSchema.safeParse({ title: "Valid title", status: "ARCHIVED" }).success).toBe(false);
  });

  it("requires at least one field when updating", () => {
    expect(updateItemSchema.safeParse({}).success).toBe(false);
    expect(updateItemSchema.safeParse({ status: "DONE" }).success).toBe(true);
  });

  it("coerces pagination query params and treats empty filters as undefined", () => {
    const parsed = listItemsQuerySchema.parse({ page: "2", pageSize: "25", status: "" });
    expect(parsed.page).toBe(2);
    expect(parsed.pageSize).toBe(25);
    expect(parsed.status).toBeUndefined();
  });

  it("caps page size at 100", () => {
    expect(listItemsQuerySchema.safeParse({ pageSize: "500" }).success).toBe(false);
  });
});
