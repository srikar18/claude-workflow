---
name: AppError and errorHandler response shape
description: How AppError thrown in routes maps to HTTP responses via the global errorHandler
type: project
---

`AppError` is defined in `src/middleware/errorHandler.ts` as `Error & { statusCode?: number }`.

**errorHandler behaviour** (`src/middleware/errorHandler.ts`):
- If `statusCode` is set and not 500: responds with `{ error: err.message }` and that status.
- If `statusCode` is 500 or absent: responds with `{ error: "Internal Server Error" }` and status 500 (hides real message, logs to stderr).

**Common AppError codes thrown by users route:**
- `404` — user not found (GET/:id, PUT/:id, DELETE/:id)
- `400` — missing/invalid body fields (POST, PUT)
- `201` is a success status set directly on `res`, not via AppError.

**notFoundHandler** (unmatched routes): `{ error: "Route METHOD /path not found" }` with status 404.

**How to apply:** When asserting on error responses, use `toMatchObject({ error: '<exact message from source>' })`. For 500s, assert `{ error: 'Internal Server Error' }`. Never assert the real error message for 500-class errors.
