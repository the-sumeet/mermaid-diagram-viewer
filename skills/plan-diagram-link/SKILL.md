---
name: plan-diagram-link
description: Use automatically whenever Plan Mode is active or when designing an implementation plan, scoping architecture, designing system architecture, breaking work into steps before editing code, or explaining non-trivial multi-component flows, data models, or state transitions (skip for trivial single-file or typo changes) to generate clickable plan-diagram-viewer (and Mermaid Live-compatible) URLs for Mermaid architecture, sequence, flow, ER, and state diagrams. 
---

# Plan Diagram Link

Generate shareable `#pako:` diagram URLs pointing to `https://the-sumeet.github.io/plan-diagram-viewer/` (or `PLAN_DIAGRAM_VIEWER_URL`) so implementation plans and architectural explanations include interactive, clickable diagrams instead of text-only descriptions or raw Mermaid blocks alone.

## When to Use (and When to Skip)

**Use when the plan needs visual explanation:**

- Touches multiple modules, services, or boundaries (`flowchart`, `C4Container`)
- Introduces or changes an API, auth, async job, or request/event flow (`sequenceDiagram`)
- Modifies database schemas or entity relationships (`erDiagram`)
- Defines a lifecycle or retry/approval state machine (`stateDiagram-v2`)

**Skip when:**

- The change is a trivial single-file edit, copy tweak, config bump, or obvious one-line fix.

## How to Generate a Link

Run `scripts/generate-link.mjs` **relative to the directory containing this `SKILL.md`** (for example `~/.claude/skills/plan-diagram-link/scripts/generate-link.mjs` or `~/.agents/skills/plan-diagram-link/scripts/generate-link.mjs`). It uses only built-in Node.js modules — no `npm install` needed:

```sh
SKILL_DIR="$(dirname "$(readlink -f ~/.claude/skills/plan-diagram-link/SKILL.md 2>/dev/null || readlink -f ~/.agents/skills/plan-diagram-link/SKILL.md)")"

node "$SKILL_DIR/scripts/generate-link.mjs" \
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

- `--markdown`, `-m`: Outputs `[View <title> Diagram](<url>)` ready to paste into Markdown plans or replies
- `--title "<name>"`: Label used in the Markdown link (e.g., `"Auth Request Sequence"`)
- `--theme <name>`: `default` (recommended), `dark`, `forest`, `neutral`, or `base`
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
