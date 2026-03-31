Run `git diff --staged` to see all staged changes. If there are no staged changes, run `git diff` to see unstaged changes instead.

Based on the diff, generate a concise conventional commit message following this format:
`<type>(<scope>): <short description>`

Rules:
- Type must be one of: `feat`, `fix`, `chore`, `refactor`, `docs`, `test`, `style`
- Scope is optional but use it when the change is clearly scoped to one area (e.g. `auth`, `health`, `middleware`)
- Description must be lowercase, imperative tense, no trailing period
- If the change warrants it, add a short body (1-2 sentences max) after a blank line explaining the *why*, not the *what*

Output only the commit message, nothing else.
