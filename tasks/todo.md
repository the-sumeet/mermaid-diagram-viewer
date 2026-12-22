# Tasks: App UI Themes (tweakcn)

- [x] Task: Extract `tweakcn` light/dark presets into `src/lib/theme/tweakcn-presets.ts`
  - Acceptance: 11 presets (`default` + 10 `tweakcn` presets) each with `light` and `dark` token maps
  - Verify: `npm run check`
  - Files: `src/lib/theme/tweakcn-presets.ts`

- [x] Task: Implement & unit-test `src/lib/theme/app-theme.ts`
  - Acceptance: `applyAppTheme`, `loadAppThemePrefs`, `saveAppThemePrefs` tested in `app-theme.test.ts`
  - Verify: `npm run test`
  - Files: `src/lib/theme/app-theme.ts`, `src/lib/theme/app-theme.test.ts`

- [x] Task: Update `ThemeModal.svelte` and `src/routes/+page.svelte`
  - Acceptance: Switching app theme or light/dark mode updates all UI tokens immediately and persists in `localStorage`
  - Verify: `npm run test && npm run check && npm run lint && BASE_PATH=/mermaid-diagram-viewer npm run build`
  - Files: `src/lib/components/ThemeModal.svelte`, `src/routes/+page.svelte`, `spec/SPEC-app-themes.md`
