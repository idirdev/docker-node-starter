# Docker Node Starter

Production-grade Dockerized Node.js application with multi-stage builds, Redis, and PostgreSQL.

## Features

- **Multi-stage Dockerfile** -- separate build and runtime stages for minimal image size
- **Non-root user** -- runs as `appuser:appgroup` (UID 1001)
- **dumb-init** -- proper PID 1 signal handling (no zombie processes)
- **Graceful shutdown** -- drains connections on SIGTERM/SIGINT
- **Health checks** -- memory, event loop, and dependency monitoring
- **Docker Compose** -- app + Redis 7 + PostgreSQL 16 with health-gated startup
- **Dev overrides** -- volume mounts for live reload via `docker-compose.dev.yml`

## Quick Start

```bash
# Production stack
docker compose up --build -d

# Development with live reload
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build

# Stop and remove volumes
docker compose down -v
```

## Dockerfile Best Practices

| Practice                 | Implementation                                       |
|--------------------------|------------------------------------------------------|
| Multi-stage builds       | 3 stages: deps, builder, runner                      |
| Minimal base image       | `node:20-alpine`                                     |
| Non-root user            | `appuser` (UID 1001) created in final stage          |
| PID 1 handling           | `dumb-init` as entrypoint                            |
| Layer caching            | `package.json` copied before source code             |
| .dockerignore            | Excludes node_modules, .git, docs, compose files     |
| HEALTHCHECK              | Built-in wget probe on `/health`                     |
| npm cache cleanup        | `npm cache clean --force` after install              |
| Production-only deps     | `npm ci --omit=dev` in deps stage                    |

## Endpoints

| Method | Path     | Description          |
|--------|----------|----------------------|
| GET    | /        | App info             |
| GET    | /health  | Comprehensive health |

## Project Structure

```
src/
  server.ts        # Express app + graceful shutdown
  config.ts        # Environment-based configuration
  routes/
    health.ts      # Health check with memory + event loop checks
scripts/
  healthcheck.ts   # Standalone CLI health probe
Dockerfile         # Multi-stage production build
docker-compose.yml # Production stack (app + redis + postgres)
docker-compose.dev.yml  # Dev overrides (volumes, debug port)
```

## License

MIT

---

## 🇫🇷 Français

Application Node.js dockerisée de qualité production avec builds multi-étapes, Redis et PostgreSQL.

### Fonctionnalités

- **Dockerfile multi-étapes** — Étapes de build et d'exécution séparées pour une image minimale
- **Utilisateur non-root** — Exécution sous `appuser:appgroup` (UID 1001)
- **dumb-init** — Gestion correcte du signal PID 1 (pas de processus zombies)
- **Arrêt gracieux** — Drainage des connexions sur SIGTERM/SIGINT
- **Health checks** — Surveillance de la mémoire, de la boucle d'événements et des dépendances
- **Docker Compose** — Application + Redis 7 + PostgreSQL 16 avec démarrage conditionnel
- **Surcharges dev** — Montages de volumes pour le rechargement en direct

### Démarrage rapide

```bash
# Stack de production
docker compose up --build -d

# Développement avec rechargement en direct
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
```
