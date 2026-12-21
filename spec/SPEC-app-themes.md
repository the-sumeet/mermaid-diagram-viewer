# Spec Delta: App UI Themes (tweakcn)

Status: implemented

Extends: [SPEC-viewer-app.md](./SPEC-viewer-app.md)

## Objective

Add full **App UI Theme** support powered by presets from [tweakcn](https://tweakcn.com) (`jnsahaj/tweakcn`) so users can style the entire `plan-diagram-viewer` application (toolbar, editor, panels, modals, accents, and surfaces) in both Light and Dark modes.

## Current Behavior

- [src/routes/layout.css](../src/routes/layout.css) defines a single `zinc` `:root` (light) and `.dark` palette.
- [src/routes/+page.svelte](../src/routes/+page.svelte) only toggles `.dark` on `document.documentElement` via `isDarkUi`.
- [src/lib/components/ThemeModal.svelte](../src/lib/components/ThemeModal.svelte) only customizes Mermaid diagram themes (`default`, `dark`, `forest`, `neutral`, `base`), `themeVariables`, and `canvasBackground`.

## New Behavior

1. **tweakcn Theme Presets** (`src/lib/theme/tweakcn-presets.ts`):
   - Include `default` (Zinc) plus curated presets from `jnsahaj/tweakcn` (`utils/theme-presets.ts`), each with authentic `light` and `dark` token maps (`background`, `foreground`, `card`, `card-foreground`, `popover`, `popover-foreground`, `primary`, `primary-foreground`, `secondary`, `secondary-foreground`, `muted`, `muted-foreground`, `accent`, `accent-foreground`, `destructive`, `destructive-foreground`, `border`, `input`, `ring`, `radius`):
     - `default` — Default (Zinc)
     - `modern-minimal` — Modern Minimal
     - `catppuccin` — Catppuccin
     - `supabase` — Supabase
     - `graphite` — Graphite
     - `t3-chat` — T3 Chat
     - `twitter` — Twitter
     - `amethyst-haze` — Amethyst Haze
     - `cosmic-night` — Cosmic Night
     - `amber-minimal` — Amber Minimal
     - `kodama-grove` — Kodama Grove
2. **Runtime Application & Persistence** (`src/lib/theme/app-theme.ts`):
   - `applyAppTheme(themeId, isDark, targetEl)` applies `.dark` class and sets/clears `--<token>` CSS custom properties on `document.documentElement.style` cleanly.
   - Persist `appTheme` (`plan-diagram-viewer:app-theme`) and `isDarkUi` (`plan-diagram-viewer:dark-ui`) in `localStorage`.
3. **UI Controls**:
   - Update [ThemeModal.svelte](../src/lib/components/ThemeModal.svelte) with an **App Theme (tweakcn)** section (Light/Dark toggle + preset cards with live color preview dots) alongside the **Diagram Theme** controls.
   - Keep the quick Light/Dark toggle button in [Toolbar.svelte](../src/lib/components/Toolbar.svelte).

## Success Criteria

- Selecting any `tweakcn` preset immediately updates all `shadcn-svelte` components, toolbar, editor, borders, and accent colors in both Light and Dark modes.
- Selected `appTheme` and `isDarkUi` persist across page reloads via `localStorage`.
- Existing Mermaid diagram themes, `themeVariables`, URL hash encoding (`url-codec`), and exports remain unchanged and fully functional.
- Unit tests in `src/lib/theme/app-theme.test.ts`, `npm run check`, `npm run lint`, and `npm run build` all pass.

## Boundaries

- **Always:** Drive all app theming through `shadcn-svelte` CSS custom properties so no component needs hardcoded color overrides.
- **Ask first:** Adding external theme runtime packages.
- **Never:** Break Mermaid diagram theme independence.
