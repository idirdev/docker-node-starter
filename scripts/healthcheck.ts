/**
 * Standalone healthcheck script.
 * Can be used as a Docker HEALTHCHECK command or in CI pipelines.
 *
 * Usage:
 *   npx ts-node scripts/healthcheck.ts
 *   node dist/scripts/healthcheck.js          (after build)
 *
 * Exit codes:
 *   0 = healthy
 *   1 = unhealthy or unreachable
 */

import http from "node:http";

const HOST = process.env.HEALTH_HOST ?? "localhost";
const PORT = parseInt(process.env.PORT ?? "3000", 10);
const TIMEOUT_MS = 5000;

interface HealthResponse {
  status: "ok" | "degraded" | "down";
  uptime: number;
  checks: { name: string; status: string }[];
}

function checkHealth(): Promise<void> {
  return new Promise((resolve, reject) => {
    const req = http.get(
      { hostname: HOST, port: PORT, path: "/health", timeout: TIMEOUT_MS },
      (res) => {
        let data = "";
        res.on("data", (chunk: Buffer) => {
          data += chunk.toString();
        });
        res.on("end", () => {
          try {
            const body = JSON.parse(data) as HealthResponse;

            console.log(`Status:      ${body.status}`);
            console.log(`Uptime:      ${body.uptime}s`);

            if (body.checks) {
              console.log("Checks:");
              for (const check of body.checks) {
                console.log(`  - ${check.name}: ${check.status}`);
              }
            }

            if (res.statusCode === 200 && body.status !== "down") {
              resolve();
            } else {
              reject(new Error(`Unhealthy: status=${body.status}, httpCode=${res.statusCode}`));
            }
          } catch (parseError) {
            reject(new Error(`Failed to parse health response: ${parseError}`));
          }
        });
      }
    );

    req.on("error", (err: Error) => {
      reject(new Error(`Connection failed: ${err.message}`));
    });

    req.on("timeout", () => {
      req.destroy();
      reject(new Error(`Health check timed out after ${TIMEOUT_MS}ms`));
    });
  });
}

(async () => {
  try {
    await checkHealth();
    console.log("\nHealth check PASSED");
    process.exit(0);
  } catch (err) {
    console.error(`\nHealth check FAILED: ${(err as Error).message}`);
    process.exit(1);
  }
})();
