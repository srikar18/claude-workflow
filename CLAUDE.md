# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev           # Start server with hot-reload (nodemon + ts-node)
npm run build         # Compile TypeScript to dist/
npm start             # Run compiled output from dist/
npm test              # Run all Jest tests
npm run test:watch    # Run Jest in watch mode
npm run test:coverage # Run Jest with coverage report
```

To run a single test file: `npx jest src/routes/users.test.ts`

## Architecture

This is an Express 5 + TypeScript backend. Entry point is `src/server.ts` which imports the Express app from `src/app.ts` and starts the HTTP listener.

**Request lifecycle** (defined in `src/app.ts`):
1. `express.json()` — parses JSON bodies
2. `morgan('dev')` — logs every request to stdout
3. `/api` router — mounts route handlers under the `/api` prefix
4. `notFoundHandler` — catches any unmatched route, returns 404
5. `errorHandler` — global error handler, returns 500 (or the error's `statusCode`)

**Key conventions:**
- Routes live in `src/routes/` and are aggregated in `src/routes/index.ts`, which is the single import point in `src/app.ts`
- To add a new route file, create it in `src/routes/` and register it in `src/routes/index.ts`
- Middleware lives in `src/middleware/`
- The `AppError` interface in `src/middleware/errorHandler.ts` extends `Error` with an optional `statusCode` — use this when throwing handled errors so the global handler returns the correct HTTP status
- User data is stored in-memory (module-level array in `src/routes/users.ts`) — no database

**Testing:**
- Tests use Jest + Supertest and live alongside route files (`*.test.ts`)
- Because user state is module-scoped, tests use `jest.isolateModules()` via the `freshApp()` helper to get a clean in-memory state per `describe` block — tests within a block are intentionally sequential and share state

## TypeScript config notes

Uses `"module": "CommonJS"`. Express 5 and `@types/express` v5 are installed.
