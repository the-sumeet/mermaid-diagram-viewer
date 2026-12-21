import { describe, expect, test } from 'vitest';
import {
	applyAppTheme,
	isValidAppThemeId,
	loadAppThemePrefs,
	saveAppThemePrefs,
	type ThemeTargetElement
} from './app-theme';
import { APP_THEME_PRESETS } from './tweakcn-presets';

function createMockRoot(): ThemeTargetElement & {
	classes: Set<string>;
	vars: Map<string, string>;
} {
	const classes = new Set<string>();
	const vars = new Map<string, string>();
	return {
		classes,
		vars,
		classList: {
			toggle: (token: string, force?: boolean) => {
				if (force === undefined) {
					if (classes.has(token)) {
						classes.delete(token);
						return false;
					}
					classes.add(token);
					return true;
				}
				if (force) classes.add(token);
				else classes.delete(token);
				return force;
			}
		},
		style: {
			setProperty: (prop: string, value: string) => vars.set(prop, value),
			removeProperty: (prop: string) => {
				const prev = vars.get(prop) ?? '';
				vars.delete(prop);
				return prev;
			}
		}
	};
}

function createMemoryStorage(initial: Record<string, string> = {}) {
	const map = new Map<string, string>(Object.entries(initial));
	return {
		getItem: (k: string) => map.get(k) ?? null,
		setItem: (k: string, v: string) => {
			map.set(k, v);
		}
	};
}

describe('app-theme (tweakcn)', () => {
	test('every preset defines both light and dark styles', () => {
		expect(APP_THEME_PRESETS.length).toBe(11);
		for (const preset of APP_THEME_PRESETS) {
			expect(preset.styles.light.background).toBeTruthy();
			expect(preset.styles.dark.background).toBeTruthy();
		}
	});

	test('applyAppTheme applies light and dark tweakcn tokens and clears on default', () => {
		const root = createMockRoot();

		applyAppTheme('catppuccin', false, root);
		expect(root.classes.has('dark')).toBe(false);
		expect(root.vars.get('--background')).toBeTruthy();
		expect(root.vars.get('--primary')).toBeTruthy();

		applyAppTheme('catppuccin', true, root);
		expect(root.classes.has('dark')).toBe(true);
		const darkBg = root.vars.get('--background');
		expect(darkBg).toBeTruthy();

		applyAppTheme('default', false, root);
		expect(root.classes.has('dark')).toBe(false);
		expect(root.vars.size).toBe(0);
	});

	test('isValidAppThemeId validates preset ids', () => {
		expect(isValidAppThemeId('supabase')).toBe(true);
		expect(isValidAppThemeId('modern-minimal')).toBe(true);
		expect(isValidAppThemeId('nonexistent')).toBe(false);
	});

	test('loadAppThemePrefs and saveAppThemePrefs persist and recover safely', () => {
		const storage = createMemoryStorage();
		expect(loadAppThemePrefs(storage)).toEqual({ themeId: 'default', isDark: false });

		saveAppThemePrefs('cosmic-night', true, storage);
		expect(loadAppThemePrefs(storage)).toEqual({ themeId: 'cosmic-night', isDark: true });

		const invalidStorage = createMemoryStorage({
			'plan-diagram-viewer:app-theme': 'unknown-theme',
			'plan-diagram-viewer:dark-ui': 'true'
		});
		expect(loadAppThemePrefs(invalidStorage)).toEqual({ themeId: 'default', isDark: true });
	});
});
