# Mermaid Diagram Viewer

A free, 100% client-side static Mermaid diagram editor, viewer, and exporter — built as an open-source alternative to Mermaid Live, paired with an agent skill (`mermaid-diagram-viewer`) that turns architecture plans into clickable diagram links.

**Live App:** [https://the-sumeet.github.io/mermaid-diagram-viewer/](https://the-sumeet.github.io/mermaid-diagram-viewer/)

## Features

- **Mermaid Live URL Compatibility**: Opens `#pako:...` and `#base64:...` state hashes seamlessly. You can even swap `mermaid.live` for `the-sumeet.github.io/mermaid-diagram-viewer` on `/edit#pako:...` or `/view#pako:...` links.
- **CodeMirror Editor**: Mermaid syntax highlighting and JSON configuration editing, line numbers, undo/redo, search, two-space indentation, and Cmd/Ctrl + Enter to render. Each tab retains its own edit history.
- **Split Editor & Presentation Mode**: Live auto-sync Mermaid Code + Config JSON editor on the left, interactive pan/zoom/fit/fullscreen canvas on the right, and a distraction-free Viewer/Presentation toggle (`Cmd/Ctrl + Shift + F`, `Esc` to exit).
- **Unified Light & Dark Theme**: Styled with the `tweakcn` Dashboard theme in both Light and Dark modes; Mermaid diagrams automatically adapt to match, while respecting custom colors written directly in Mermaid syntax (`%%{init: ...}%%`) or `Config JSON`.
- **High-Res Exports (No Paywall)**: Download **SVG**, **PNG**, or **WebP** at `1x`–`4x` resolution with transparent, white, dark, or custom backgrounds, or copy SVG, PNG, shareable URLs, and Markdown links in one click.
- **Local History & Starter Templates**: Built-in architecture/plan templates (System Architecture, Auth Sequence, CI/CD Rollout, C4 Container, ER Model, State Machine) plus pinned/recent diagrams stored in `localStorage`.

---

## Companion Skill: `mermaid-diagram-viewer`

The `mermaid-diagram-viewer` skill teaches AI coding agents (Pi, Antigravity, Claude Code, Codex, Cursor, etc.) to generate clickable `mermaid-diagram-viewer` links when explaining plans, architectures, and flows.

Its helper script (`skills/mermaid-diagram-viewer/scripts/generate-link.mjs`) uses only built-in Node.js modules (`node:zlib`, `node:fs`, `node:url`) — **no `npm install` is required** to run the skill.

### Installing

#### Option 1: Claude Code Plugin (Recommended for Claude Code — Automatic Plan Mode Diagrams)

Install as a Claude Code plugin so **both** the skill and the Plan Mode lifecycle hooks (`UserPromptSubmit` + `PostToolUse`) are enabled automatically:

```text
/plugin marketplace add the-sumeet/mermaid-diagram-viewer
/plugin install mermaid-diagram-viewer@mermaid-diagram-viewer
```

The repository, website, plugin, marketplace, and skill all use the name `mermaid-diagram-viewer`.

#### Option 2: `skills` CLI (Pi, Antigravity, Cursor, Codex, etc.)

```sh
# Install globally
npx skills add the-sumeet/mermaid-diagram-viewer -g

# Update later
npx skills update mermaid-diagram-viewer -g -y
```

#### Option 3: Manual Clone & Symlink

```sh
git clone https://github.com/the-sumeet/mermaid-diagram-viewer.git
mkdir -p ~/.agents/skills
ln -sfn "$(pwd)/mermaid-diagram-viewer/skills/mermaid-diagram-viewer" ~/.agents/skills/mermaid-diagram-viewer
```

_(For tools that read `~/.claude/skills/`, symlink to `~/.claude/skills/mermaid-diagram-viewer` as well.)_

### Using with an Agent

- **Claude Code (Plugin)**: When Plan Mode is active, the bundled hooks automatically remind Claude to embed clickable `mermaid-diagram-viewer` links whenever the plan needs visual explanation.
- **Pi / Cursor / Codex (`skills` CLI)**: Agents match against `SKILL.md` whenever you ask for a plan, architecture, or flow. If you want deterministic enforcement in non-plugin agents, add this rule to `~/.config/ai/rules`, `~/.claude/CLAUDE.md`, or `AGENTS.md`:

```markdown
When writing an implementation plan or explaining a non-trivial architecture (multi-file flow, service boundaries, data model, or state machine), use the `mermaid-diagram-viewer` skill to include 1–3 clickable `mermaid-diagram-viewer` links. Skip for trivial single-file or typo changes.
```

Example prompts:

- _"Plan how we should add OAuth + session refresh to this app."_
- _"Use `mermaid-diagram-viewer` to create links for the state machine and database schema."_

### Using the Link Generator CLI Directly

Pass Mermaid syntax via `stdin`, `--code`, or `--file`:

```sh
node ~/.agents/skills/mermaid-diagram-viewer/scripts/generate-link.mjs \
  --markdown \
  --title "System Architecture" <<'EOF'
flowchart LR
  Client([Client]) --> GW[API Gateway]
  GW --> API[Core Service]
  API --> DB[(PostgreSQL)]
EOF
```

#### CLI Options

| Flag               | Description                                            | Default                                                                                |
| ------------------ | ------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| `--code <mermaid>` | Mermaid diagram syntax (or pipe via `stdin`)           | —                                                                                      |
| `--file <path>`    | Read Mermaid syntax from a file                        | —                                                                                      |
| `--markdown`, `-m` | Output `[View <title> Diagram](<url>)`                 | `false`                                                                                |
| `--title <text>`   | Label used with `--markdown`                           | `Architecture`                                                                         |
| `--base-url <url>` | Viewer base URL                                        | `MERMAID_DIAGRAM_VIEWER_URL` or `https://the-sumeet.github.io/mermaid-diagram-viewer/` |
| `--theme <name>`   | `default` \| `dark` \| `forest` \| `neutral` \| `base` | `default`                                                                              |
| `--format <type>`  | `pako` \| `base64`                                     | `pako`                                                                                 |
| `--help`, `-h`     | Show help                                              | —                                                                                      |

#### Using Your Own Hosted Instance

Set `MERMAID_DIAGRAM_VIEWER_URL` in your shell profile so the skill generates links pointing to your own deployment:

```sh
export MERMAID_DIAGRAM_VIEWER_URL="https://diagrams.example.com/"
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

For subpath hosting (such as GitHub Pages under `/mermaid-diagram-viewer`):

```sh
BASE_PATH=/mermaid-diagram-viewer npm run build
```
