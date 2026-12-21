# Spec: url-codec — V1

Module id: `url-codec` (see [capability-map.md](./capability-map.md))

## Objective

Provide a shared, zero-DOM TypeScript module that encodes and decodes diagram state into URL hashes (`#pako:<base64url>` and `#base64:<base64>`) compatible with Mermaid Live's URL format.

Both `viewer-app` (browser) and `link-skill` (Node.js CLI/script) depend on this module as the single source of truth for the URL state contract.

## Tech Stack

- TypeScript 6.x (`strict: true`)
- `pako` + `@types/pako` (zlib deflate/inflate identical in browser and Node.js, matching Mermaid Live's `#pako:` format)
- `vitest` (unit testing)

## Commands

```sh
npm run check          # svelte-kit sync && svelte-check --tsconfig ./tsconfig.json
npm run lint           # prettier --check . && eslint .
npm run test           # vitest run (to be added to package.json)
```

## Project Structure

```text
src/lib/url-codec/
  index.ts             # Public exports (types + encode/decode/buildDiagramUrl)
  types.ts             # DiagramState, DecodeResult, EncodeFormat types & defaults
  codec.ts             # Pure encodeState, decodeState, buildDiagramUrl functions
  codec.test.ts        # Unit tests (round-trip, Mermaid Live compatibility, error cases)
```

## Public Contract

```typescript
export type EncodeFormat = 'pako' | 'base64';

export interface DiagramState {
	code: string;
	mermaid: string; // JSON-serialized Mermaid config (e.g. '{"theme":"default"}')
	autoSync?: boolean;
	updateDiagram?: boolean;
	rough?: boolean;
	panZoom?: boolean;
	pan?: { x: number; y: number };
	zoom?: number;
	editorMode?: 'code' | 'config';
}

export type DecodeResult =
	{ ok: true; state: DiagramState; format: EncodeFormat } | { ok: false; error: string };

export function encodeState(state: DiagramState, format?: EncodeFormat): string;
export function decodeState(hash: string): DecodeResult;
export function buildDiagramUrl(
	baseUrl: string,
	state: DiagramState,
	format?: EncodeFormat
): string;
```

## Code Style

- Pure functions, immutable inputs/outputs (never mutate `state` passed into `encodeState`).
- Explicit error handling with discriminated `DecodeResult` instead of throwing on untrusted URL input.
- Functions under 50 lines, shallow nesting with early returns.

Example:

```typescript
export function decodeState(hash: string): DecodeResult {
	const normalized = hash.startsWith('#') ? hash.slice(1) : hash;
	if (!normalized) {
		return { ok: false, error: 'Empty URL hash' };
	}
	if (normalized.startsWith('pako:')) {
		return decodePakoPayload(normalized.slice('pako:'.length));
	}
	if (normalized.startsWith('base64:')) {
		return decodeBase64Payload(normalized.slice('base64:'.length));
	}
	return { ok: false, error: 'Unsupported hash prefix; expected #pako: or #base64:' };
}
```

## Testing Strategy

- Framework: `vitest` (unit tests co-located in `src/lib/url-codec/codec.test.ts`).
- Minimum 80% coverage on `src/lib/url-codec/`.
- Test cases must cover:
  - Round-trip `encodeState` → `decodeState` for `#pako:` (default) and `#base64:`.
  - Unicode / emoji / multi-line Mermaid diagrams in `code`.
  - Compatibility with real Mermaid Live `#pako:` and `#base64:` fixtures.
  - Malformed input handling: empty hash, unknown prefix, invalid base64, corrupt zlib stream, invalid JSON, missing required `code` string.
  - `buildDiagramUrl` with and without trailing slashes or existing hash on `baseUrl`.

## Boundaries

- **Always:** Validate decoded JSON shape before returning `{ ok: true }`; keep `url-codec` free of browser-only globals (`window`, `document`) so Node.js scripts can import it directly.
- **Ask first:** Adding dependencies (`pako`, `@types/pako`, `vitest`) to `package.json`; changing `DiagramState` required fields.
- **Never:** Mutate caller-provided `DiagramState` objects; silently swallow decode errors.

## Success Criteria

- `encodeState` produces a `#pako:` hash that decodes cleanly in both `decodeState` and Mermaid Live.
- `decodeState` decodes `#pako:` and `#base64:` hashes exported from Mermaid Live without data loss.
- Invalid or truncated hashes return `{ ok: false, error }` without throwing uncaught exceptions.
- `npm run test`, `npm run check`, and `npm run lint` all pass.

## Out of Scope (Deferred)

- Legacy unprefixed JSON-in-hash format from very old Mermaid Live versions (V2 if needed).
- URL shortener service integration (V2).

## Open Questions

None — ready for review.
