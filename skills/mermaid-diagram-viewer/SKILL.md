---
name: mermaid-diagram-viewer
description: Use automatically whenever Plan Mode is active or when designing an implementation plan, scoping architecture, designing system architecture, breaking work into steps before editing code, or explaining non-trivial multi-component flows, data models, or state transitions (skip for trivial single-file or typo changes) to generate clickable mermaid-diagram-viewer (and Mermaid Live-compatible) URLs for Mermaid architecture, class, sequence, flow, ER, state, and deployment diagrams.
---

# Mermaid Diagram Viewer

Generate shareable `#pako:` diagram URLs pointing to `https://the-sumeet.github.io/mermaid-diagram-viewer/` (or `MERMAID_DIAGRAM_VIEWER_URL`) so implementation plans and architectural explanations include interactive, clickable diagrams instead of text-only descriptions or raw Mermaid blocks alone.

## When to Use (and When to Skip)

**Use when the plan needs visual explanation:**

- Touches multiple modules, services, or boundaries (`flowchart`, `C4Container`)
- Introduces or changes an API, auth, async job, or request/event flow (`sequenceDiagram`)
- Modifies database schemas or entity relationships (`erDiagram`)
- Defines a lifecycle or retry/approval state machine (`stateDiagram-v2`)

**Skip when:**

- The change is a trivial single-file edit, copy tweak, config bump, or obvious one-line fix.

## How to Generate a Link

Run `scripts/generate-link.mjs` **relative to the directory containing this `SKILL.md`** (for example `~/.claude/skills/mermaid-diagram-viewer/scripts/generate-link.mjs` or `~/.agents/skills/mermaid-diagram-viewer/scripts/generate-link.mjs`). It uses only built-in Node.js modules — no `npm install` needed:

```sh
SKILL_DIR="$(dirname "$(readlink -f ~/.claude/skills/mermaid-diagram-viewer/SKILL.md 2>/dev/null || readlink -f ~/.agents/skills/mermaid-diagram-viewer/SKILL.md)")"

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
- `--base-url <url>`: Override the viewer URL (defaults to `MERMAID_DIAGRAM_VIEWER_URL` or `https://the-sumeet.github.io/mermaid-diagram-viewer/`)
- `--file <path>`: Read Mermaid syntax from an existing `.mmd` file

## Choosing the Right Diagram Type

Match the diagram type to what the implementation actually changes instead of defaulting every plan to a generic flowchart:

| Implementation Type                                                     | UML / Design Diagram    | Mermaid Syntax                                             |
| ----------------------------------------------------------------------- | ----------------------- | ---------------------------------------------------------- |
| Domain models, interfaces, class hierarchies, SDK/module contracts      | Class Diagram           | `classDiagram`                                             |
| Multi-module features, service boundaries, monorepo dependencies        | Component Diagram       | `flowchart LR` (`subgraph`) / `C4Container` / `block-beta` |
| Cloud/K8s topology, edge proxies, queues, DBs, rollout targets          | Deployment Diagram      | `C4Deployment` / `architecture-beta` / `flowchart LR`      |
| Database tables, migrations, foreign keys, multi-tenant schemas         | Entity-Relationship     | `erDiagram`                                                |
| API requests, OAuth/JWT auth handshakes, webhooks, cache fallbacks      | Sequence Diagram        | `sequenceDiagram`                                          |
| Order/job lifecycles, approval workflows, retries, UI connection states | State Machine           | `stateDiagram-v2`                                          |
| Branching business logic, ETL pipelines, CI/CD gates & rollbacks        | Activity Diagram        | `flowchart TD` / `flowchart LR`                            |
| Role capabilities, actor interactions, user onboarding journeys         | User Journey / Use Case | `journey` or `flowchart LR` (actor → `subgraph`)           |

### Common Plan Combinations (Pick 1–3)

- **API + DB feature**: `erDiagram` (schema) + `sequenceDiagram` (request/auth/cache/DB flow)
- **Async job / webhook / lifecycle**: `sequenceDiagram` (event delivery) + `stateDiagram-v2` (state transitions & retries)
- **New service or refactor**: `flowchart LR` / `C4Container` (boundaries) + `classDiagram` (interfaces & contracts)
- **Infra / deployment change**: `C4Deployment` or `architecture-beta` (topology) + `flowchart TD` (rollout/rollback path)

## Mermaid Syntax Tips

- Quote node labels containing spaces, parentheses, or slashes: `A["API Gateway (v2)"]`
- Keep node labels concise (2–5 words) so diagrams stay readable on first load
- For complex plans, generate 2–3 focused diagrams (e.g., Architecture + Sequence + Data Model) rather than one overcrowded graph
