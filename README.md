# Plan Diagram Viewer

A free, 100% client-side static Mermaid diagram editor, viewer, and exporter — built as an open-source alternative to Mermaid Live, paired with an agent skill (`plan-diagram-link`) that turns architecture plans into clickable diagram links.

**Live App:** [https://the-sumeet.github.io/plan-diagram-viewer/](https://the-sumeet.github.io/plan-diagram-viewer/)

## Features

- **Mermaid Live URL Compatibility**: Opens `#pako:...` and `#base64:...` state hashes seamlessly. You can even swap `mermaid.live` for `the-sumeet.github.io/plan-diagram-viewer` on `/edit#pako:...` or `/view#pako:...` links.
- **Split Editor & Presentation Mode**: Live auto-sync Mermaid Code + Config JSON editor on the left, interactive pan/zoom/fit/fullscreen canvas on the right, and a distraction-free Viewer/Presentation toggle (`Cmd/Ctrl + Shift + F`, `Esc` to exit).
- **Unified Light & Dark Theme**: Styled with the `tweakcn` Dashboard theme in both Light and Dark modes; Mermaid diagrams automatically adapt to match, while respecting custom colors written directly in Mermaid syntax (`%%{init: ...}%%`) or `Config JSON`.
- **High-Res Exports (No Paywall)**: Download **SVG**, **PNG**, or **WebP** at `1x`–`4x` resolution with transparent, white, dark, or custom backgrounds, or copy SVG, PNG, shareable URLs, and Markdown links in one click.
- **Local History & Starter Templates**: Built-in architecture/plan templates (System Architecture, Auth Sequence, CI/CD Rollout, C4 Container, ER Model, State Machine) plus pinned/recent diagrams stored in `localStorage`.

---

## Companion Skill: `plan-diagram-link`

The `plan-diagram-link` skill teaches AI coding agents (Pi, Antigravity, Claude Code, Codex, Cursor, etc.) to generate clickable `plan-diagram-viewer` links when explaining plans, architectures, and flows.

Its helper script (`skills/plan-diagram-link/scripts/generate-link.mjs`) uses only built-in Node.js modules (`node:zlib`, `node:fs`, `node:url`) — **no `npm install` is required** to run the skill.

### Installing

#### Option 1: Claude Code Plugin (Recommended for Claude Code — Automatic Plan Mode Diagrams)

Install as a Claude Code plugin so **both** the skill and the Plan Mode lifecycle hooks (`UserPromptSubmit` + `PostToolUse`) are enabled automatically:

```text
/plugin marketplace add the-sumeet/plan-diagram-viewer
/plugin install plan-diagram-link@plan-diagram-viewer
```

#### Option 2: `skills` CLI (Pi, Antigravity, Cursor, Codex, etc.)

```sh
# Install globally
npx skills add the-sumeet/plan-diagram-viewer -g

# Update later
npx skills update plan-diagram-link -g -y
```

#### Option 3: Manual Clone & Symlink

```sh
git clone https://github.com/the-sumeet/plan-diagram-viewer.git
mkdir -p ~/.agents/skills
ln -sfn "$(pwd)/plan-diagram-viewer/skills/plan-diagram-link" ~/.agents/skills/plan-diagram-link
```

_(For tools that read `~/.claude/skills/`, symlink to `~/.claude/skills/plan-diagram-link` as well.)_

### Using with an Agent

- **Claude Code (Plugin)**: When Plan Mode is active, the bundled hooks automatically remind Claude to embed clickable `plan-diagram-viewer` links whenever the plan needs visual explanation.
- **Pi / Cursor / Codex (`skills` CLI)**: Agents match against `SKILL.md` whenever you ask for a plan, architecture, or flow. If you want deterministic enforcement in non-plugin agents, add this rule to `~/.config/ai/rules`, `~/.claude/CLAUDE.md`, or `AGENTS.md`:

```markdown
When writing an implementation plan or explaining a non-trivial architecture (multi-file flow, service boundaries, data model, or state machine), use the `plan-diagram-link` skill to include 1–3 clickable `plan-diagram-viewer` links. Skip for trivial single-file or typo changes.
```

Example prompts:

- _"Plan how we should add OAuth + session refresh to this app."_
- _"Use `plan-diagram-link` to create links for the state machine and database schema."_

### Using the Link Generator CLI Directly

Pass Mermaid syntax via `stdin`, `--code`, or `--file`:

```sh
node ~/.agents/skills/plan-diagram-link/scripts/generate-link.mjs \
  --markdown \
  --title "System Architecture" <<'EOF'
flowchart LR
  Client([Client]) --> GW[API Gateway]
  GW --> API[Core Service]
  API --> DB[(PostgreSQL)]
EOF
```

#### CLI Options

| Flag               | Description                                            | Default                                                                          |
| ------------------ | ------------------------------------------------------ | -------------------------------------------------------------------------------- |
| `--code <mermaid>` | Mermaid diagram syntax (or pipe via `stdin`)           | —                                                                                |
| `--file <path>`    | Read Mermaid syntax from a file                        | —                                                                                |
| `--markdown`, `-m` | Output `[View <title> Diagram](<url>)`                 | `false`                                                                          |
| `--title <text>`   | Label used with `--markdown`                           | `Architecture`                                                                   |
| `--base-url <url>` | Viewer base URL                                        | `PLAN_DIAGRAM_VIEWER_URL` or `https://the-sumeet.github.io/plan-diagram-viewer/` |
| `--theme <name>`   | `default` \| `dark` \| `forest` \| `neutral` \| `base` | `default`                                                                        |
| `--format <type>`  | `pako` \| `base64`                                     | `pako`                                                                           |
| `--help`, `-h`     | Show help                                              | —                                                                                |

#### Using Your Own Hosted Instance

Set `PLAN_DIAGRAM_VIEWER_URL` in your shell profile so the skill generates links pointing to your own deployment:

```sh
export PLAN_DIAGRAM_VIEWER_URL="https://diagrams.example.com/"
```

---

## Local Development & Self-Hosting

```sh
npm install
npm run dev            # Start local dev server
npm run test           # Run Vitest unit tests
npm run check          # Typecheck Svelte & TypeScript
npm run lint           # Prettier + ESLint
npm run build          # Build static site into build/
```

For subpath hosting (such as GitHub Pages under `/plan-diagram-viewer`):

```sh
BASE_PATH=/plan-diagram-viewer npm run build
```
