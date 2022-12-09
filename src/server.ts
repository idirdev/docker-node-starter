import express from "express";
import { config } from "./config";
import healthRouter from "./routes/health";

const app = express();

// ---------------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------------
app.use(express.json({ limit: "1mb" }));

// Request logging
app.use((req, _res, next) => {
  if (config.logLevel === "debug") {
    const ts = new Date().toISOString();
    console.log(`[${ts}] ${req.method} ${req.url}`);
  }
  next();
});

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
app.use(healthRouter);

app.get("/", (_req, res) => {
  res.json({
    name: "docker-node-starter",
    version: process.env.npm_package_version ?? "1.0.0",
    environment: config.nodeEnv,
    docs: "GET /health for status",
  });
});

// ---------------------------------------------------------------------------
// 404 fallback
// ---------------------------------------------------------------------------
app.use((_req, res) => {
  res.status(404).json({ error: "Not Found" });
});

// ---------------------------------------------------------------------------
// Global error handler
// ---------------------------------------------------------------------------
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("[ERROR]", err.message, err.stack);
  res.status(500).json({
    error: config.nodeEnv === "production" ? "Internal Server Error" : err.message,
  });
});

// ---------------------------------------------------------------------------
// Start server
// ---------------------------------------------------------------------------
const server = app.listen(config.port, () => {
  console.log(`Server started on port ${config.port} [${config.nodeEnv}]`);
  console.log(`Health check: http://localhost:${config.port}/health`);
});

// Graceful shutdown
function gracefulShutdown(signal: string) {
  console.log(`\n${signal} received, shutting down gracefully...`);

  server.close(() => {
    console.log("HTTP server closed.");
    // Close DB / Redis connections here
    process.exit(0);
  });

  // Force kill after 15s if connections are hanging
  setTimeout(() => {
    console.error("Could not close connections in time, forcefully shutting down.");
    process.exit(1);
  }, 15_000);
}

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

export default app;
