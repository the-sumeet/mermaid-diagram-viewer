# Plan: App UI Themes (tweakcn)

Spec: [spec/SPEC-app-themes.md](../spec/SPEC-app-themes.md)

## Components

1. **tweakcn Presets (`src/lib/theme/tweakcn-presets.ts`)**:
   - Authentic `light` and `dark` token maps extracted from `jnsahaj/tweakcn` (`utils/theme-presets.ts`) for `modern-minimal`, `catppuccin`, `supabase`, `graphite`, `t3-chat`, `twitter`, `amethyst-haze`, `cosmic-night`, `amber-minimal`, and `kodama-grove`, plus `default` (Zinc).
2. **Theme Applier & Persistence (`src/lib/theme/app-theme.ts` + `app-theme.test.ts`)**:
   - Pure `applyAppTheme(themeId, isDark, target)` that toggles `.dark` and applies/clears `--<token>` CSS variables on `target.style`.
   - `loadAppThemePrefs` / `saveAppThemePrefs` with safe `localStorage` fallback.
3. **UI Integration (`ThemeModal.svelte` & `+page.svelte`)**:
   - Add **App Theme (tweakcn)** selector + Light/Dark toggle inside `ThemeModal.svelte` with color swatch previews.
   - Wire `appThemeId` state in `+page.svelte` so both `Toolbar.svelte`'s Light/Dark button and `ThemeModal.svelte` keep `applyAppTheme` in sync.
