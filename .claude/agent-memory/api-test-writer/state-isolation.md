---
name: In-memory state isolation pattern
description: How to isolate module-level in-memory state (users array, nextId) between test describe blocks
type: project
---

Routes in this project (e.g. `src/routes/users.ts`) store state in module-level variables (`let users: User[] = []`, `let nextId = 1`) with no exported reset function.

**Pattern used:** `jest.isolateModules()` inside a `freshApp()` helper that re-requires `../app` to get a completely fresh module instance per describe block.

```ts
import type { Express } from 'express';
import supertest from 'supertest';

type RequestAgent = ReturnType<typeof supertest>;

function freshApp(): { app: Express; request: RequestAgent } {
  let app!: Express;
  jest.isolateModules(() => {
    app = require('../app').default as Express;
  });
  return { app, request: supertest(app) };
}
```

Each top-level `describe` block calls `freshApp()` in its `beforeAll`. Tests within the block are sequenced intentionally — state built in earlier tests (e.g. a POST creating user id:1) is relied upon by later tests in the same block.

**Why:** No reset export exists and adding one would modify source files, which is out of scope for the test writer.

**How to apply:** Any route that stores state in module scope without a reset hook should use this pattern. If a reset hook is later added to a route, prefer `beforeEach` reset calls over `isolateModules` for simplicity.
