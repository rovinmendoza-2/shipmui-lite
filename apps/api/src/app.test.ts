import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { createApp, parseCorsOrigins } from "./app.js";
import { prisma } from "./lib/prisma.js";

const app = createApp();

async function resetDatabase() {
  await prisma.item.deleteMany();
  await prisma.user.deleteMany();
}

async function registerUser(email: string, name = "Test User") {
  const agent = request.agent(app);
  const res = await agent.post("/api/auth/register").send({ name, email, password: "Password123" });
  expect(res.status).toBe(201);
  return { agent, user: res.body.user as { id: string; email: string } };
}

beforeAll(async () => {
  await prisma.$connect();
});

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await resetDatabase();
  await prisma.$disconnect();
});

describe("health & errors", () => {
  it("reports API and database health", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.database).toBe("up");
  });

  it("returns 404 with a structured error for unknown routes", async () => {
    const res = await request(app).get("/api/does-not-exist");
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("NOT_FOUND");
  });

  it("sets security headers", async () => {
    const res = await request(app).get("/api/does-not-exist");
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-powered-by"]).toBeUndefined();
  });

  it("rejects malformed JSON bodies", async () => {
    const res = await request(app).post("/api/auth/login").set("content-type", "application/json").send("{not json");
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("INVALID_JSON");
  });

  it("parses comma-separated CORS origins", () => {
    expect(parseCorsOrigins("http://a.com/, https://b.com")).toEqual(["http://a.com", "https://b.com"]);
  });
});

describe("auth", () => {
  it("registers a user and sets an httpOnly cookie", async () => {
    const res = await request(app).post("/api/auth/register").send({ name: "Ada Lovelace", email: "ADA@example.com", password: "Password123" });
    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe("ada@example.com");
    expect(res.body.user.passwordHash).toBeUndefined();
    const cookie = (res.headers["set-cookie"] as unknown as string[]).join(";");
    expect(cookie).toContain("shipmui_lite_token=");
    expect(cookie).toContain("HttpOnly");
  });

  it("rejects duplicate emails", async () => {
    await registerUser("dup@example.com");
    const res = await request(app).post("/api/auth/register").send({ name: "Other", email: "dup@example.com", password: "Password123" });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("EMAIL_TAKEN");
  });

  it("validates registration input with shared Zod schemas", async () => {
    const res = await request(app).post("/api/auth/register").send({ name: "A", email: "bad", password: "short" });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    expect(Array.isArray(res.body.error.details)).toBe(true);
  });

  it("logs in with correct credentials and rejects wrong ones", async () => {
    await registerUser("login@example.com");
    const ok = await request(app).post("/api/auth/login").send({ email: "login@example.com", password: "Password123" });
    expect(ok.status).toBe(200);
    expect(ok.body.user.email).toBe("login@example.com");

    const bad = await request(app).post("/api/auth/login").send({ email: "login@example.com", password: "WrongPass1" });
    expect(bad.status).toBe(401);
    expect(bad.body.error.code).toBe("INVALID_CREDENTIALS");
  });

  it("returns the current user from the session cookie", async () => {
    const { agent } = await registerUser("me@example.com");
    const res = await agent.get("/api/auth/me");
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe("me@example.com");
  });

  it("accepts a Bearer token", async () => {
    const res = await request(app).post("/api/auth/register").send({ name: "Bearer", email: "bearer@example.com", password: "Password123" });
    const cookie = (res.headers["set-cookie"] as unknown as string[])[0] ?? "";
    const token = /shipmui_lite_token=([^;]+)/.exec(cookie)?.[1] ?? "";
    const me = await request(app).get("/api/auth/me").set("Authorization", `Bearer ${token}`);
    expect(me.status).toBe(200);
  });

  it("rejects unauthenticated requests and invalid tokens", async () => {
    const anon = await request(app).get("/api/auth/me");
    expect(anon.status).toBe(401);
    expect(anon.body.error.code).toBe("UNAUTHORIZED");

    const invalid = await request(app).get("/api/auth/me").set("Authorization", "Bearer not-a-jwt");
    expect(invalid.status).toBe(401);
    expect(invalid.body.error.code).toBe("TOKEN_INVALID");
  });

  it("logs out by clearing the cookie", async () => {
    const { agent } = await registerUser("logout@example.com");
    const res = await agent.post("/api/auth/logout");
    expect(res.status).toBe(204);
    const me = await agent.get("/api/auth/me");
    expect(me.status).toBe(401);
  });
});

describe("items", () => {
  it("requires authentication", async () => {
    for (const call of [request(app).get("/api/items"), request(app).post("/api/items").send({ title: "Nope" })]) {
      const res = await call;
      expect(res.status).toBe(401);
    }
  });

  it("creates, reads, updates and deletes an item", async () => {
    const { agent } = await registerUser("crud@example.com");

    const created = await agent.post("/api/items").send({ title: "Write docs" });
    expect(created.status).toBe(201);
    expect(created.body.item).toMatchObject({ title: "Write docs", status: "BACKLOG", priority: "MEDIUM" });
    const id = created.body.item.id as string;

    const fetched = await agent.get(`/api/items/${id}`);
    expect(fetched.status).toBe(200);
    expect(fetched.body.item.id).toBe(id);

    const updated = await agent.patch(`/api/items/${id}`).send({ status: "DONE", priority: "HIGH" });
    expect(updated.status).toBe(200);
    expect(updated.body.item).toMatchObject({ status: "DONE", priority: "HIGH" });

    const deleted = await agent.delete(`/api/items/${id}`);
    expect(deleted.status).toBe(204);

    const missing = await agent.get(`/api/items/${id}`);
    expect(missing.status).toBe(404);
  });

  it("validates item input", async () => {
    const { agent } = await registerUser("validate@example.com");
    const res = await agent.post("/api/items").send({ title: "x" });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");

    const created = await agent.post("/api/items").send({ title: "Valid title" });
    const empty = await agent.patch(`/api/items/${created.body.item.id}`).send({});
    expect(empty.status).toBe(400);
  });

  it("lists with search, status filter and pagination", async () => {
    const { agent } = await registerUser("list@example.com");
    await agent.post("/api/items").send({ title: "Alpha report", status: "DONE" });
    await agent.post("/api/items").send({ title: "Beta report" });
    await agent.post("/api/items").send({ title: "Gamma task", description: "mentions alpha" });

    const all = await agent.get("/api/items");
    expect(all.body.pagination.total).toBe(3);

    const search = await agent.get("/api/items").query({ search: "alpha" });
    expect(search.body.pagination.total).toBe(2);

    const done = await agent.get("/api/items").query({ status: "DONE" });
    expect(done.body.data).toHaveLength(1);
    expect(done.body.data[0].title).toBe("Alpha report");

    const paged = await agent.get("/api/items").query({ page: 2, pageSize: 2 });
    expect(paged.body.data).toHaveLength(1);
    expect(paged.body.pagination.totalPages).toBe(2);
  });

  it("isolates items between users", async () => {
    const alice = await registerUser("alice@example.com", "Alice");
    const bob = await registerUser("bob@example.com", "Bob");

    const created = await alice.agent.post("/api/items").send({ title: "Alice private item" });
    const id = created.body.item.id as string;

    const bobList = await bob.agent.get("/api/items");
    expect(bobList.body.pagination.total).toBe(0);

    expect((await bob.agent.get(`/api/items/${id}`)).status).toBe(404);
    expect((await bob.agent.patch(`/api/items/${id}`).send({ status: "DONE" })).status).toBe(404);
    expect((await bob.agent.delete(`/api/items/${id}`)).status).toBe(404);

    const stillThere = await alice.agent.get(`/api/items/${id}`);
    expect(stillThere.status).toBe(200);
    expect(stillThere.body.item.status).toBe("BACKLOG");
  });
});
