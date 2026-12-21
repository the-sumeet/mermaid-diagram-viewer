# Spec Delta: App & Diagram Theme (tweakcn Dashboard)

Status: implemented

Extends: [SPEC-viewer-app.md](./SPEC-viewer-app.md)

## Objective

Use the single `tweakcn` Dashboard theme (`https://tweakcn.com/editor/theme?p=dashboard`) for both the application UI and the rendered Mermaid diagram (supporting both Light and Dark modes), removing custom theme pickers. Users who want custom diagram colors can specify them directly in Mermaid syntax (e.g. `%%{init: ...}%%` or `Config JSON`).

## Implementation

- **App CSS** ([src/routes/layout.css](../src/routes/layout.css)): Uses the exact `defaultLightThemeStyles` and `defaultDarkThemeStyles` tokens from `jnsahaj/tweakcn/config/theme.ts` (`--radius: 0.625rem`, `--border`, `--input`, `--popover`, `--accent`, etc.).
- **Diagram Theme** ([src/lib/mermaid/themes.ts](../src/lib/mermaid/themes.ts) & [src/lib/mermaid/render.ts](../src/lib/mermaid/render.ts)): `getDashboardMermaidConfig(isDarkUi)` + `resolveMermaidConfig(configJson, isDarkUi)` automatically style Mermaid diagrams to match the active Light/Dark `tweakcn` dashboard palette, while preserving any explicit user overrides in `Config JSON` or Mermaid `%%{init}%%` directives.
- **UI**: Simplified [Toolbar.svelte](../src/lib/components/Toolbar.svelte) and [src/routes/+page.svelte](../src/routes/+page.svelte) to a single Light/Dark mode toggle (`isDarkUi`) that updates both the app and the diagram simultaneously.
