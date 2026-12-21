# Tasks: viewer-app (V1)

- [x] Task: Install `mermaid`, `lucide-svelte`, and initialize `shadcn-svelte` UI components
  - Acceptance: `mermaid` and `@lucide/svelte` installed; `shadcn-svelte` initialized with Tailwind v4 and core UI components (`button`, `dialog`, `dropdown-menu`, `tabs`, `select`, `switch`, `input`, `label`, `badge`, `separator`, `sheet`) generated cleanly
  - Verify: `npm run check`
  - Files: `package.json`, `components.json`, `src/routes/layout.css`, `src/lib/components/ui/**`

- [x] Task: Implement & unit-test `themes` and `templates` modules
  - Acceptance: Preset themes (`default`, `dark`, `forest`, `neutral`, `base`), `themeVariables` merge/parse helpers, and 6 architecture/plan starter templates with unit tests passing
  - Verify: `npm run test`
  - Files: `src/lib/mermaid/themes.ts`, `src/lib/mermaid/themes.test.ts`, `src/lib/mermaid/templates.ts`

- [x] Task: Implement & unit-test `export` and `history` modules
  - Acceptance: Pure SVG dimension parsing, filename sanitization, rasterization/clipboard/download helpers, and immutable `localStorage` history store with unit tests passing
  - Verify: `npm run test`
  - Files: `src/lib/export/export.ts`, `src/lib/export/export.test.ts`, `src/lib/history/store.ts`, `src/lib/history/store.test.ts`

- [x] Task: Implement browser-safe Mermaid renderer wrapper
  - Acceptance: Dynamic client-only `mermaid` import, safe `renderDiagram(code, configJson)` returning `{ ok: true, svg } | { ok: false, error }` without throwing
  - Verify: `npm run check`
  - Files: `src/lib/mermaid/render.ts`

- [x] Task: Build `Toolbar`, `EditorPane`, and `CanvasPane` components
  - Acceptance: Split-pane editor (Code/Config tabs, auto-sync, line numbers, error banner) and interactive pan/zoom/fullscreen canvas using `shadcn-svelte` primitives
  - Verify: `npm run check`
  - Files: `src/lib/components/Toolbar.svelte`, `src/lib/components/EditorPane.svelte`, `src/lib/components/CanvasPane.svelte`

- [x] Task: Build `ThemeModal`, `ExportModal`, and `HistoryDrawer` components
  - Acceptance: Visual `themeVariables` customization, SVG/PNG/WebP export (`1x`–`4x`, background options, clipboard actions), and `localStorage` history drawer
  - Verify: `npm run check`
  - Files: `src/lib/components/ThemeModal.svelte`, `src/lib/components/ExportModal.svelte`, `src/lib/components/HistoryDrawer.svelte`

- [x] Task: Wire workspace in `+page.svelte` and verify full build & browser behavior
  - Acceptance: URL hash load/sync, resizable split view, presentation mode, keyboard shortcuts, `npm run test`, `npm run check`, `npm run lint`, and `npm run build` all pass
  - Verify: `npm run test && npm run check && npm run lint && npm run build`
  - Files: `src/routes/+layout.ts`, `src/routes/+layout.svelte`, `src/routes/+page.svelte`
