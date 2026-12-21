# Plan: viewer-app (V1)

Spec: [spec/SPEC-viewer-app.md](../spec/SPEC-viewer-app.md)

## Architecture & Components

1. **Dependencies & `shadcn-svelte` Setup**
   - Install `mermaid` and `lucide-svelte`.
   - Initialize `shadcn-svelte` (`npx shadcn-svelte@latest init`) configured for Tailwind v4 (`src/routes/layout.css`), and add needed UI primitives (`button`, `dialog`, `dropdown-menu`, `tabs`, `select`, `switch`, `input`, `label`, `badge`, `tooltip`, `separator`, `sheet`).
   - Configure `src/routes/+layout.ts` with `export const prerender = true;` for `@sveltejs/adapter-static`.

2. **Pure Domain Modules (Unit-Tested with Vitest)**
   - **Themes & Config (`src/lib/mermaid/themes.ts` + `themes.test.ts`)**:
     - Preset theme definitions (`default`, `dark`, `forest`, `neutral`, `base`) and `themeVariables` helpers (`parseMermaidConfig`, `updateThemeConfig`, `mergeThemeVariables`).
   - **Templates (`src/lib/mermaid/templates.ts`)**:
     - Curated plan & architecture starter diagrams (System Architecture, Request Sequence, Deployment Flow, C4 Component, ER Data Model, State Machine).
   - **Mermaid Renderer (`src/lib/mermaid/render.ts`)**:
     - Browser-only lazy/safe `mermaid.initialize` + `mermaid.render` wrapper returning `{ ok: true, svg } | { ok: false, error }` with unique render IDs and clean error normalization.
   - **Export Utilities (`src/lib/export/export.ts` + `export.test.ts`)**:
     - Pure SVG dimension parsing (`parseSvgDimensions`), XML serialization, filename sanitization (`sanitizeFilename`), and browser canvas rasterization (`svgToRasterBlob` for PNG/WebP at `1x`–`4x` with transparent or custom background), plus clipboard helpers (`copyText`, `copyImageBlob`) and download trigger.
   - **Local History Store (`src/lib/history/store.ts` + `store.test.ts`)**:
     - Immutable `localStorage` persistence for recent & saved diagrams (`loadHistory`, `saveHistory`, `addHistoryEntry`, `togglePinEntry`, `removeHistoryEntry`).

3. **UI Components (`src/lib/components/` using `shadcn-svelte`)**
   - **`Toolbar.svelte`**: Brand/title, Split vs. Viewer/Presentation mode toggle, Templates dropdown, Theme selector + Customize button, Share/Copy URL button, Export dialog trigger, History sheet trigger, App light/dark toggle.
   - **`EditorPane.svelte`**: `shadcn-svelte` Tabs (`Code` / `Config`), Auto-sync switch + manual Render button, line-numbered tab-friendly editor, and inline syntax error banner (non-destructive; keeps last valid SVG visible).
   - **`CanvasPane.svelte`**: Interactive pan/zoom viewport (mouse drag + wheel zoom + zoom in/out/fit/reset buttons), optional canvas background preview, Fullscreen/Presentation mode (`Escape` to exit, floating mini-controls).
   - **`ThemeModal.svelte`**: `shadcn-svelte` Dialog for Mermaid preset themes, `themeVariables` color pickers (primary, secondary, background, text, line), and font family.
   - **`ExportModal.svelte`**: `shadcn-svelte` Dialog for choosing format (`SVG`, `PNG`, `WebP`), scale (`1x`–`4x`), background (`Transparent`, `Light`, `Dark`, `Custom`), filename, plus one-click Download, Copy SVG, Copy PNG, and Copy Markdown snippet.
   - **`HistoryDrawer.svelte`**: `shadcn-svelte` Sheet listing saved/recent diagrams with search/filter, pin, load, and delete.

4. **Workspace Orchestration (`src/routes/+page.svelte` & `+layout.svelte`)**
   - Load initial state from `window.location.hash` via `decodeState` (falling back to `DEFAULT_DIAGRAM_STATE`).
   - Reactive debounced auto-sync rendering & `history.replaceState` URL hash updates via `encodeState`.
   - Resizable split-pane layout (desktop horizontal split, mobile stacked) + keyboard shortcuts (`Cmd/Ctrl+Enter` render, `Cmd/Ctrl+Shift+F` presentation mode, `Escape` exit presentation).

## Implementation Order

1. Install `mermaid` and `lucide-svelte`, initialize `shadcn-svelte`, and add UI components.
2. Implement & unit-test pure domain modules (`themes`, `templates`, `export`, `history`) using TDD.
3. Implement `src/lib/mermaid/render.ts`.
4. Build `shadcn-svelte` UI components (`Toolbar`, `EditorPane`, `CanvasPane`, `ThemeModal`, `ExportModal`, `HistoryDrawer`).
5. Wire up `src/routes/+layout.ts`, `+layout.svelte`, and `+page.svelte`.
6. Verify with `npm run test && npm run check && npm run lint && npm run build`, plus real browser verification via dev/preview server.

## Risks & Mitigations

- **Mermaid bundle size & SSR**: `mermaid` touches DOM APIs and cannot run during SSR/prerender. Mitigation: dynamically `import('mermaid')` inside `render.ts` only when `typeof window !== 'undefined'`.
- **SVG-to-PNG/WebP tainted canvas**: ForeignObjects or external font/image URLs in Mermaid SVGs can taint `<canvas>` in some browsers. Mitigation: inline SVG styles, use `htmlLabels: true` / safe SVG `Blob` or `data:image/svg+xml;charset=utf-8` URL, and surface a clear fallback error if canvas export is blocked.
- **`shadcn-svelte` Tailwind v4 compatibility**: Ensure `components.json` points to `src/routes/layout.css` and `vite.config.ts` runes mode compiles generated UI components cleanly.
