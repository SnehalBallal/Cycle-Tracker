# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## CycleTrack App

A bike ride tracking app for daily cyclists. Features:
- Ride tracking with live GPS simulation on Leaflet map
- Ride history and summaries
- Bike garage with mileage tracking per bike
- Dashboard with total distance, saddle time, avg speed, calories burned
- Weekly activity chart (Recharts)
- Personal records (longest ride, fastest speed, most calories)
- Stats analytics page

### Artifact
- `artifacts/cycletrack` — React + Vite frontend served at `/`
- `artifacts/api-server` — Express 5 backend served at `/api`

### Database Tables
- `bikes` — bike registry with mileage tracking
- `rides` — ride records with GPS route points (JSONB)

### API Routes
- `GET/POST /api/bikes` — list/create bikes
- `GET/PUT/DELETE /api/bikes/:id` — bike CRUD
- `GET/POST /api/rides` — list/create rides
- `GET/PUT/DELETE /api/rides/:id` — ride CRUD
- `GET /api/stats/dashboard` — dashboard summary
- `GET /api/stats/weekly` — 7-day ride stats
- `GET /api/stats/personal-records` — personal bests
