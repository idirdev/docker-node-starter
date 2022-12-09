/**
 * Application configuration.
 * Reads from environment variables with sensible defaults.
 * In Docker, these are set via docker-compose.yml environment blocks.
 */

export interface AppConfig {
  /** Server port */
  port: number;
  /** Node environment */
  nodeEnv: "development" | "production" | "test";
  /** Redis connection URL */
  redisUrl: string;
  /** PostgreSQL connection URL */
  databaseUrl: string;
  /** Log level */
  logLevel: "error" | "warn" | "info" | "debug";
}

function getEnvOrDefault(key: string, fallback: string): string {
  return process.env[key] ?? fallback;
}

function parsePort(value: string): number {
  const port = parseInt(value, 10);
  if (isNaN(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid port: ${value}`);
  }
  return port;
}

export function loadConfig(): AppConfig {
  const nodeEnv = getEnvOrDefault("NODE_ENV", "development") as AppConfig["nodeEnv"];

  return {
    port: parsePort(getEnvOrDefault("PORT", "3000")),
    nodeEnv,
    redisUrl: getEnvOrDefault("REDIS_URL", "redis://localhost:6379"),
    databaseUrl: getEnvOrDefault(
      "DATABASE_URL",
      "postgresql://appuser:apppass@localhost:5432/appdb"
    ),
    logLevel: getEnvOrDefault("LOG_LEVEL", nodeEnv === "production" ? "info" : "debug") as AppConfig["logLevel"],
  };
}

export const config = loadConfig();
