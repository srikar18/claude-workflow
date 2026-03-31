---
name: Jest scaffolding details
description: How Jest is configured in this project, including the TS6 peer-dep workaround
type: project
---

Jest config lives in the `"jest"` key of `package.json` (no separate jest.config.ts).

Preset: `ts-jest`. Test environment: `node`. Roots: `["<rootDir>/src"]`. Test match: `["**/*.test.ts"]`.

Transform block (not the deprecated `globals` block):
```json
"transform": {
  "^.+\\.tsx?$": ["ts-jest", {
    "tsconfig": {
      "module": "CommonJS",
      "esModuleInterop": true,
      "strict": true,
      "skipLibCheck": true,
      "types": ["node", "jest"]
    }
  }]
}
```

The `"types": ["node", "jest"]` override in the ts-jest tsconfig is required because the root `tsconfig.json` has `"types": ["node"]` which excludes `@types/jest` globals (`describe`, `it`, `expect`, `jest`, etc.).

**TS6 vs ts-jest peer constraint**: `ts-jest@29.x` declares `peer typescript ">=4.3 <6"` but TypeScript 6 is installed. Install with `--legacy-peer-deps`. It works correctly at runtime.

**Why:** tsconfig.json restricts `types` to `["node"]`; without overriding in ts-jest, all Jest globals are unknown to TypeScript.

**How to apply:** Any time Jest is added to a project that has an explicit `types` array in tsconfig.json, the transform-level tsconfig override must include `"jest"` in types.
