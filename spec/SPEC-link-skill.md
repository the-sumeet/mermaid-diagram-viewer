# Spec: link-skill — V1

Module id: `link-skill` (see [capability-map.md](./capability-map.md))

Depends on: `url-codec` ([SPEC-url-codec.md](./SPEC-url-codec.md))

## Objective

Create a companion agent skill (`SKILL.md`) and a lightweight Node.js CLI helper in this repository that encodes Mermaid diagrams (architecture, sequence, flow, C4, ER, state) into shareable `plan-diagram-viewer` URLs (and optionally Mermaid Live-compatible `#pako:` URLs) so coding agents can print clickable architecture diagram links directly in plans, PRs, and terminal summaries.

### User Stories

- As a developer reading an implementation plan or architecture summary from an AI agent, I get a clickable link that opens the exact Mermaid diagram in `plan-diagram-viewer` without copy-pasting code manually.
- As an AI agent following the skill, I can choose the right Mermaid diagram type(s) for a plan, pass the Mermaid syntax (via stdin, `--file`, or `--code`) to the link-generator script, and print clean Markdown links.

## Tech Stack

- Agent Skill format (`SKILL.md` with YAML frontmatter `name`, `description`)
- Node.js 24+ (runs TypeScript directly or via `node --experimental-strip-types` / compiled JS, importing `src/lib/url-codec`)
- `vitest` (unit tests for CLI argument parsing & URL generation)

## Commands

```sh
node skills/plan-diagram-link/scripts/generate-link.mjs --help
npm run test
npm run lint
```

## Project Structure

```text
skills/
  plan-diagram-link/
    SKILL.md                    # Agent instructions: when/how to draw plan diagrams & print links
    scripts/
      generate-link.mjs         # CLI script (reads stdin / --file / --code, outputs URL or Markdown link)
      generate-link.test.ts     # Unit tests for link generation & CLI options
```

## Code Style

- Zero-build ESM `.mjs` or TypeScript helper that uses `pako` / `url-codec` logic cleanly without mutating inputs.
- Supports configurable `--base-url` (defaults to `process.env.PLAN_DIAGRAM_VIEWER_URL || 'https://the-sumeet.github.io/plan-diagram-viewer/'`), `--theme` (`default|dark|forest|neutral|base`), `--format` (`pako|base64`), `--markdown` (`[View <title> Diagram](<url>)`), and `--title`.

## Testing Strategy

- Unit tests in `skills/plan-diagram-link/scripts/generate-link.test.ts` verifying:
  - Encoding Mermaid code into `#pako:` and `#base64:` URLs that round-trip via `decodeState` from `src/lib/url-codec`.
  - `--theme`, `--base-url`, `--markdown`, `--title` flag handling.
  - Clear non-zero exit / error message on empty input.

## Boundaries

- **Always:** Produce `#pako:` URLs compatible with both `plan-diagram-viewer` and Mermaid Live; validate non-empty Mermaid input; keep `SKILL.md` concise and actionable.
- **Ask first:** Changing the default `--base-url` to a specific hosted domain; installing the skill globally outside this repo (e.g., `~/.agents/skills/`).
- **Never:** Hardcode private tokens or internal URLs; modify `url-codec` contract.

## Success Criteria

- `SKILL.md` clearly guides agents on selecting diagram types (System Architecture, Sequence, Flowchart, ER, State) and printing clickable links.
- Running the script with Mermaid code via stdin or `--code` / `--file` outputs a valid URL whose hash decodes cleanly in `plan-diagram-viewer` and `decodeState`.
- All unit tests, `npm run check`, and `npm run lint` pass.

## Out of Scope (Deferred)

- Automatic headless browser screenshot capture from the CLI (V2).
- Installing into `~/.agents/skills/` without explicit user confirmation (ask first).

## Open Questions

1. **Default Base URL**: What default `--base-url` should the skill use when `PLAN_DIAGRAM_VIEWER_URL` is not set? (e.g., `http://localhost:4173` for local `vite preview`, a hosted domain you already have, or `https://mermaid.live/edit` as fallback?)
2. **Skill Installation**: Once built in `skills/plan-diagram-link/`, would you also like me to symlink/install it into `~/.agents/skills/plan-diagram-link` so Pi / Antigravity discovers it globally across all projects?
