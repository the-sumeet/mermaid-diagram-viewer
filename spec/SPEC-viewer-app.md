# Spec: viewer-app — V1

Module id: `viewer-app` (see [capability-map.md](./capability-map.md))

Depends on: `url-codec` ([SPEC-url-codec.md](./SPEC-url-codec.md))

## Objective

Build a fast, self-contained, 100% client-side static SvelteKit web application that replaces Mermaid Live with zero paywalls and a clean, developer-friendly UX for viewing, editing, theming, and exporting Mermaid diagrams (especially software architecture and plan diagrams).

### User Stories

- As a developer opening a diagram link (`#pako:...` or `#base64:...`), I immediately see the rendered diagram alongside the editor, and can toggle into a distraction-free **Viewer / Presentation** mode with one click or shortcut.
- As an author, I can write/edit Mermaid syntax (or JSON config) with live auto-sync, clear inline syntax error messages (preserving the last valid SVG), and architecture-focused starter templates.
- As a user customizing appearance, I can switch Mermaid preset themes (`default`, `dark`, `forest`, `neutral`, `base`), edit `themeVariables` (primary/secondary colors, font, background) visually or via JSON, and toggle app light/dark UI mode.
- As a user exporting a diagram, I can download **SVG**, **PNG**, or **WebP** at selectable scales (`1x`, `2x`, `3x`, `4x`) with transparent or custom background color, or copy SVG / PNG / shareable URL / Markdown snippet to the clipboard in one click.
- As a repeat user, my recent diagrams and saved snippets persist locally in `localStorage` so I can revisit or organize them without an account.

## Tech Stack

- SvelteKit 3.x + Svelte 5.x (runes: `$state`, `$derived`, `$effect`)
- `@sveltejs/adapter-static` (root static hosting)
- Tailwind CSS v4 (`@tailwindcss/vite`) + `shadcn-svelte` UI primitives
- TypeScript 6.x (`strict: true`)
- `mermaid` (client-side diagram rendering)
- `@lucide/svelte` (or `lucide-svelte`, via `shadcn-svelte` icon setup)
- `src/lib/url-codec` (URL hash state encode/decode)
- `vitest` (unit tests for pure helpers, export utilities, templates, history store)

## Commands

```sh
npm run dev            # vite dev
npm run build          # vite build (outputs static bundle to build/)
npm run preview        # vite preview
npm run check          # svelte-kit sync && svelte-check --tsconfig ./tsconfig.json
npm run lint           # prettier --check . && eslint .
npm run test           # vitest run
```

## Project Structure

```text
src/
  lib/
    url-codec/         # Shared URL hash codec (already implemented)
    mermaid/
      render.ts        # Safe Mermaid initialization & SVG rendering wrapper
      themes.ts        # Preset themes + themeVariables schema/defaults
      templates.ts     # Architecture & plan diagram starter templates
    export/
      export.ts        # SVG serialization, Canvas rasterization (PNG/WebP, scale, bg), clipboard helpers
      export.test.ts   # Unit tests for export helpers
    history/
      store.ts         # localStorage recent/saved diagrams store (immutable updates)
      store.test.ts    # Unit tests for history store
    components/
      Toolbar.svelte   # Top bar: mode toggle, templates, theme picker, share, export menu, UI theme
      EditorPane.svelte# Code / Config tabs, auto-sync toggle, syntax error banner
      CanvasPane.svelte# Interactive pan/zoom SVG viewport, zoom controls, fullscreen/presentation
      ThemeModal.svelte# Visual themeVariables & background customization drawer/popover
      ExportModal.svelte# Format (SVG/PNG/WebP), scale (1x-4x), background, copy actions
      HistoryDrawer.svelte # Saved & recent diagrams list
  routes/
    +layout.svelte     # App shell & global styles
    +layout.ts         # Prerender = true for static adapter
    +page.svelte       # Main split editor + preview workspace & URL hash sync
```

## Code Style

- Svelte 5 runes (`$state`, `$derived`, `$effect`), no legacy `export let` or `$:` reactive statements.
- Immutable state updates everywhere (copy arrays/objects instead of mutating in place).
- Pure TypeScript modules for rendering, export math, themes, templates, and storage so they are unit-testable without mounting Svelte components.
- Small focused components (<300 lines) and functions (<50 lines) with early returns.

Example:

```typescript
export function addHistoryEntry(
	entries: readonly HistoryEntry[],
	entry: HistoryEntry,
	maxEntries = 30
): HistoryEntry[] {
	const filtered = entries.filter((item) => item.id !== entry.id);
	return [entry, ...filtered].slice(0, maxEntries);
}
```

## Testing Strategy

- **Unit tests (`vitest`)**:
  - `src/lib/mermaid/themes.test.ts`: Theme config merging & JSON validation.
  - `src/lib/export/export.test.ts`: SVG dimension parsing, scale/background calculations, filename sanitization.
  - `src/lib/history/store.test.ts`: `localStorage` load/save, deduplication, max-entry cap, corrupt storage recovery.
- **Type & build verification**:
  - `npm run check` (0 errors, 0 warnings)
  - `npm run lint` (Prettier + ESLint clean)
  - `npm run build` (static build succeeds cleanly)
- **Browser / visual verification**:
  - Verify split view, `#pako:` URL load, pan/zoom, theme switching, and SVG/PNG export in a real browser.

## Boundaries

- **Always:** Sync state changes to `window.location.hash` via `encodeState` without cluttering browser history (`history.replaceState`); preserve the last valid rendered SVG when Mermaid syntax has an error; sanitize SVG before rasterizing; run `npm run test && npm run check && npm run lint && npm run build`.
- **Ask first:** Adding new npm dependencies (e.g., `mermaid`, icon library like `lucide-svelte`, or CodeMirror if needed); changing `url-codec` contract.
- **Never:** Send diagram code to any external server; require login/paywall for any feature; mutate `localStorage` or state arrays in place.

## Success Criteria

- Opening a `#pako:...` or `#base64:...` URL renders the diagram immediately in split view with no console errors.
- Editing Mermaid code or JSON config updates the diagram live (when Auto-sync is on) and shows clear line/error feedback without blanking the canvas on syntax errors.
- Switching between `default`, `dark`, `forest`, `neutral`, and `base` themes plus editing `themeVariables` updates the rendered SVG immediately and persists in the URL hash.
- Pan, zoom (wheel + buttons), fit-to-screen, reset, and **Presentation / Fullscreen** mode work smoothly on large architecture diagrams.
- Exporting **SVG**, **PNG**, and **WebP** (at `1x`–`4x` with transparent or custom background) produces valid downloadable files, and Copy URL / Copy SVG / Copy PNG work.
- Recent/saved diagrams persist in `localStorage` and can be reopened or deleted; starter templates cover common plan/architecture diagrams (System Architecture, Sequence, Flowchart, C4/Component, ER).
- `npm run build` produces a working static site in `build/`.

## Out of Scope (Deferred)

- Hand-drawn (`roughjs`) look & ELK layout engine (`@mermaid-js/layout-elk`) — V2.
- Collaborative real-time editing / cloud sync — V2.
- Monaco editor — deferred. CodeMirror 6 is approved for the Code and Config tabs, loaded client-side with Mermaid syntax highlighting and JSON language support, independent tab histories, theme-aware styling, search, indentation, and Cmd/Ctrl + Enter rendering.

## Open Questions

None — approved with `mermaid`, `shadcn-svelte`, and CodeMirror 6. Use Mermaid's official `mermaidLanguage()` highlighting-only extension; rendering remains the source of syntax errors. See https://codemirror.net/examples/config/ and https://github.com/mermaid-js/mermaid/tree/develop/packages/language-service-codemirror.
