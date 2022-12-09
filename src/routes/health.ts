import { Router } from "express";
import { config } from "../config";

const router = Router();

const startedAt = new Date();

interface HealthStatus {
  status: "ok" | "degraded" | "down";
  uptime: number;
  environment: string;
  version: string;
  startedAt: string;
  checks: {
    name: string;
    status: "ok" | "warn" | "fail";
    latencyMs?: number;
    message?: string;
  }[];
  timestamp: string;
}

/**
 * GET /health
 *
 * Comprehensive health check endpoint.
 * Reports app uptime, environment, and status of each dependency.
 * Returns 200 if all checks pass, 503 if any critical check fails.
 *
 * Used by:
 *   - Docker HEALTHCHECK directive
 *   - Load balancer health probes
 *   - Kubernetes liveness/readiness probes
 *   - External monitoring (UptimeRobot, Pingdom, etc.)
 */
router.get("/health", async (_req, res) => {
  const now = new Date();
  const uptimeMs = now.getTime() - startedAt.getTime();

  const checks: HealthStatus["checks"] = [];

  // Check 1: Memory usage
  const memUsage = process.memoryUsage();
  const heapUsedMB = Math.round(memUsage.heapUsed / 1024 / 1024);
  const heapTotalMB = Math.round(memUsage.heapTotal / 1024 / 1024);
  const heapPercent = Math.round((memUsage.heapUsed / memUsage.heapTotal) * 100);

  checks.push({
    name: "memory",
    status: heapPercent > 90 ? "warn" : "ok",
    message: `${heapUsedMB}MB / ${heapTotalMB}MB (${heapPercent}%)`,
  });

  // Check 2: Event loop responsiveness
  const loopStart = Date.now();
  await new Promise((resolve) => setImmediate(resolve));
  const loopLatency = Date.now() - loopStart;

  checks.push({
    name: "event-loop",
    status: loopLatency > 100 ? "warn" : "ok",
    latencyMs: loopLatency,
  });

  // TODO: add Redis and Postgres connectivity checks here
  // when those clients are wired up in the application.

  const allOk = checks.every((c) => c.status === "ok");
  const anyFail = checks.some((c) => c.status === "fail");

  const health: HealthStatus = {
    status: anyFail ? "down" : allOk ? "ok" : "degraded",
    uptime: Math.floor(uptimeMs / 1000),
    environment: config.nodeEnv,
    version: process.env.npm_package_version ?? "1.0.0",
    startedAt: startedAt.toISOString(),
    checks,
    timestamp: now.toISOString(),
  };

  const statusCode = health.status === "down" ? 503 : 200;
  res.status(statusCode).json(health);
});

export default router;
