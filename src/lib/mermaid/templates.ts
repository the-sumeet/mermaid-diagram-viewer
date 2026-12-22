export interface DiagramTemplate {
	id: string;
	title: string;
	category: 'Architecture' | 'Flow' | 'Data' | 'Lifecycle';
	description: string;
	code: string;
}

export const DIAGRAM_TEMPLATES: readonly DiagramTemplate[] = [
	{
		id: 'system-architecture',
		title: 'System Architecture',
		category: 'Architecture',
		description: 'Edge, API gateway, services, cache, and primary database',
		code: `flowchart LR
  Client([Web / Mobile Client]) --> CDN[CDN / Edge Proxy]
  CDN --> GW[API Gateway]
  GW --> Auth[Auth Service]
  GW --> Core[Core API]
  Core --> Cache[(Redis Cache)]
  Core --> DB[(PostgreSQL)]
  Core --> Queue[[Event Queue]]
  Queue --> Worker[Async Worker]`
	},
	{
		id: 'request-sequence',
		title: 'Auth & Request Sequence',
		category: 'Flow',
		description: 'Token verification, cache lookup, and database fallback',
		code: `sequenceDiagram
  autonumber
  actor User
  participant App as Web App
  participant API as API Server
  participant Cache as Redis
  participant DB as PostgreSQL

  User->>App: Open Dashboard
  App->>API: GET /v1/projects (Bearer JWT)
  API->>Cache: GET projects:user_123
  alt Cache Hit
    Cache-->>API: Cached JSON
  else Cache Miss
    API->>DB: SELECT * FROM projects
    DB-->>API: Rows
    API->>Cache: SETEX projects:user_123 300s
  end
  API-->>App: 200 OK`
	},
	{
		id: 'deployment-pipeline',
		title: 'CI/CD & Rollout Plan',
		category: 'Flow',
		description: 'Build, test gates, canary rollout, and rollback path',
		code: `flowchart TD
  PR[Pull Request] --> Checks{Lint + Unit + E2E}
  Checks -- Pass --> Build[Build Static Bundle]
  Checks -- Fail --> Fix[Fix & Push]
  Build --> Staging[Deploy Staging]
  Staging --> Canary[Canary 10% Traffic]
  Canary --> Metrics{Error Rate < 0.1%?}
  Metrics -- Yes --> Prod[Promote 100% Production]
  Metrics -- No --> Rollback[Instant Rollback]`
	},
	{
		id: 'c4-container',
		title: 'C4 Container View',
		category: 'Architecture',
		description: 'High-level container boundaries and external integrations',
		code: `C4Container
  title Mermaid Diagram Platform — Container Diagram

  Person(dev, "Developer", "Creates and shares architecture plans")
  System_Boundary(platform, "Diagram Viewer") {
    Container(spa, "Static Web App", "SvelteKit + Mermaid", "Renders, themes, and exports diagrams")
    Container(codec, "URL State Codec", "TypeScript + pako", "Encodes/decodes #pako hashes")
  }
  System_Ext(git, "Docs / PRs", "Markdown links pointing to diagram URLs")

  Rel(dev, spa, "Edits & exports", "HTTPS")
  Rel(spa, codec, "Serializes state")
  Rel(dev, git, "Pastes shareable link")`
	},
	{
		id: 'er-model',
		title: 'Domain Data Model (ER)',
		category: 'Data',
		description: 'Core entities, foreign keys, and cardinalities',
		code: `erDiagram
  WORKSPACE ||--o{ PROJECT : contains
  PROJECT ||--o{ DIAGRAM : owns
  DIAGRAM ||--o{ REVISION : tracks
  USER ||--o{ REVISION : authors

  PROJECT {
    uuid id PK
    string slug
    string title
  }
  DIAGRAM {
    uuid id PK
    string title
    string mermaid_code
    jsonb theme_config
  }`
	},
	{
		id: 'state-lifecycle',
		title: 'Job State Machine',
		category: 'Lifecycle',
		description: 'Async task states with retries and terminal states',
		code: `stateDiagram-v2
  [*] --> Queued
  Queued --> Running : worker_claimed
  Running --> Succeeded : completed
  Running --> Retrying : transient_error
  Retrying --> Running : backoff_elapsed
  Retrying --> Failed : max_attempts_reached
  Succeeded --> [*]
  Failed --> [*]`
	}
] as const;
