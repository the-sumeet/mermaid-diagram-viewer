---
name: plan-diagram-link
description: Generate clickable plan-diagram-viewer (and Mermaid Live-compatible) URLs from Mermaid architecture, sequence, flow, ER, or state diagrams. Use when presenting an architecture, implementation plan, or system flow to the user.
---

# Plan Diagram Link

Generate shareable `#pako:` diagram URLs pointing to `https://the-sumeet.github.io/plan-diagram-viewer/` (or `PLAN_DIAGRAM_VIEWER_URL`) instead of pasting raw Mermaid blocks alone or relying on Mermaid Live's paywalled UI.

## When to Use

- Explaining a system architecture, service boundary, or component dependency graph in a plan or summary
- Visualizing request/auth sequences, state machines, CI/CD rollout pipelines, or ER data models
- Whenever multiple diagrams help clarify different aspects of a plan (e.g., high-level architecture + detailed request sequence)

## How to Generate a Link

Run the bundled script (`scripts/generate-link.mjs` relative to this skill directory) and pass Mermaid syntax via stdin, `--code`, or `--file`:

```sh
node ~/.agents/skills/plan-diagram-link/scripts/generate-link.mjs \
  --markdown \
  --title "System Architecture" \
  --theme default <<'EOF'
flowchart LR
  Client([Client]) --> GW[API Gateway]
  GW --> API[Core Service]
  API --> DB[(PostgreSQL)]
EOF
```

### Useful Flags

- `--markdown`, `-m`: Outputs `[View <title> Diagram](<url>)` ready to paste into Markdown or terminal replies
- `--title "<name>"`: Label used in the Markdown link (e.g., `"Auth Request Sequence"`)
- `--theme <name>`: `default` (recommended for docs), `dark`, `forest`, `neutral`, or `base`
- `--base-url <url>`: Override the viewer URL (defaults to `PLAN_DIAGRAM_VIEWER_URL` or `https://the-sumeet.github.io/plan-diagram-viewer/`)
- `--file <path>`: Read Mermaid syntax from an existing `.mmd` file

## Choosing the Right Diagram Type

- **System / Component Architecture**: `flowchart LR` / `flowchart TD` or `C4Container`
- **API / Auth / Event Flows**: `sequenceDiagram`
- **Data Models**: `erDiagram`
- **Async Jobs / Lifecycle**: `stateDiagram-v2`

## Mermaid Syntax Tips

- Quote node labels containing spaces, parentheses, or slashes: `A["API Gateway (v2)"]`
- Keep node labels concise (2–5 words) so diagrams stay readable on first load
- For complex plans, generate 2–3 focused diagrams (e.g., Architecture + Sequence + Data Model) rather than one overcrowded graph
