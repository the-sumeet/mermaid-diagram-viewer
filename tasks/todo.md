# Tasks: link-skill (V1)

- [x] Task: Write unit tests for `generate-link.mjs` (TDD RED)
  - Acceptance: Tests cover `pako`/`base64` round-trip with `decodeState`, `--theme`, `--base-url`, `--markdown`, `--title`, and validation errors
  - Verify: `npm run test` (fails before `generate-link.mjs` exists)
  - Files: `skills/plan-diagram-link/scripts/generate-link.test.ts`

- [x] Task: Implement `generate-link.mjs` (TDD GREEN)
  - Acceptance: All unit tests pass, CLI works via stdin / `--code` / `--file`, exits non-zero on empty/invalid input
  - Verify: `npm run test`
  - Files: `skills/plan-diagram-link/scripts/generate-link.mjs`

- [x] Task: Write `skills/plan-diagram-link/SKILL.md`
  - Acceptance: Valid frontmatter, clear instructions, accurate CLI examples pointing to `https://the-sumeet.github.io/plan-diagram-viewer/`
  - Verify: `npm run lint`
  - Files: `skills/plan-diagram-link/SKILL.md`

- [x] Task: Symlink global skill, run full checks, and push to `main`
  - Acceptance: `~/.agents/skills/plan-diagram-link` points to repo skill, CLI works via symlink, `test`/`check`/`lint` pass, pushed to GitHub
  - Verify: `npm run format && npm run test && npm run check && npm run lint`
  - Files: `~/.agents/skills/plan-diagram-link`
