---
name: Supertest TypeScript type pattern
description: Correct TypeScript type for the supertest agent in this project (supertest v7+)
type: feedback
---

Use `ReturnType<typeof supertest>` as the type for supertest agent variables. Do not use `SuperTest<Test>` imported from `supertest`.

**Why:** In supertest v7+, `supertest(app)` returns `TestAgent<Test>`, which is not assignable to `SuperTest<Test>` due to stricter URL type parameters. `ReturnType<typeof supertest>` always resolves to whatever the installed version actually returns, making it version-agnostic.

**How to apply:** Every test file that stores a supertest agent in a variable should type it as `type RequestAgent = ReturnType<typeof supertest>`.
