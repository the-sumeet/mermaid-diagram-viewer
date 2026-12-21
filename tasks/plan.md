# Plan: link-skill (V1)

Spec: [spec/SPEC-link-skill.md](../spec/SPEC-link-skill.md)

## Architecture & Components

1. **Link Generator CLI (`skills/plan-diagram-link/scripts/generate-link.mjs`)**
   - Pure ESM `.mjs` script using `pako` (`deflate`) so it runs directly with `node` without a build step, even when invoked via symlink from `~/.agents/skills/plan-diagram-link`.
   - Exports pure helpers (`parseCliArgs`, `encodeDiagramHash`, `buildDiagramUrl`, `formatLinkOutput`) for Vitest unit testing.
   - Supports `--code`, `--file`, `stdin`, `--base-url` (defaults to `process.env.PLAN_DIAGRAM_VIEWER_URL || 'https://the-sumeet.github.io/plan-diagram-viewer/'`), `--theme`, `--format`, `--markdown`, `--title`, and `--help`.

2. **Unit Tests (`skills/plan-diagram-link/scripts/generate-link.test.ts`)**
   - TDD tests verifying `#pako:` and `#base64:` output decodes cleanly via `decodeState` from `src/lib/url-codec/index.js`.
   - Tests CLI argument parsing, Markdown formatting, theme/base-url options, and validation errors.

3. **Companion Agent Skill (`skills/plan-diagram-link/SKILL.md`)**
   - YAML frontmatter (`name: plan-diagram-link`, `description: ...`).
   - Clear instructions for agents on choosing diagram types for plans, writing valid Mermaid syntax, and invoking `generate-link.mjs` to print clickable links.

4. **Global Installation**
   - Symlink `~/.agents/skills/plan-diagram-link` → `/Users/sumeet/Projects/plan-diagram-viewer/skills/plan-diagram-link`.
