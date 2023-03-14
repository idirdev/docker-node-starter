import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "./server";

describe("GET /", () => {
  it("returns 200 with app info", async () => {
    const res = await request(app).get("/");
    expect(res.status).toBe(200);
    expect(res.body.name).toBe("docker-node-starter");
    expect(res.body.environment).toBeDefined();
    expect(res.body.docs).toBeDefined();
  });

  it("includes version field", async () => {
    const res = await request(app).get("/");
    expect(res.body.version).toBeDefined();
  });
});

describe("GET /health", () => {
  it("returns 200 with health data", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });

  it("includes uptime as a number", async () => {
    const res = await request(app).get("/health");
    expect(typeof res.body.uptime).toBe("number");
    expect(res.body.uptime).toBeGreaterThanOrEqual(0);
  });

  it("includes checks array", async () => {
    const res = await request(app).get("/health");
    expect(res.body.checks).toBeInstanceOf(Array);
    expect(res.body.checks.length).toBeGreaterThan(0);
  });

  it("memory check is present", async () => {
    const res = await request(app).get("/health");
    const memoryCheck = res.body.checks.find((c: { name: string }) => c.name === "memory");
    expect(memoryCheck).toBeDefined();
    expect(memoryCheck.status).toBeDefined();
  });

  it("event-loop check is present", async () => {
    const res = await request(app).get("/health");
    const loopCheck = res.body.checks.find((c: { name: string }) => c.name === "event-loop");
    expect(loopCheck).toBeDefined();
    expect(typeof loopCheck.latencyMs).toBe("number");
  });

  it("includes timestamp", async () => {
    const res = await request(app).get("/health");
    expect(res.body.timestamp).toBeDefined();
    expect(new Date(res.body.timestamp).toISOString()).toBeTruthy();
  });

  it("includes environment", async () => {
    const res = await request(app).get("/health");
    expect(res.body.environment).toBeDefined();
  });

  it("includes startedAt timestamp", async () => {
    const res = await request(app).get("/health");
    expect(res.body.startedAt).toBeDefined();
  });
});

describe("404 handler", () => {
  it("returns 404 JSON for unknown routes", async () => {
    const res = await request(app).get("/nonexistent-route-123");
    expect(res.status).toBe(404);
    expect(res.body.error).toBe("Not Found");
  });
});
