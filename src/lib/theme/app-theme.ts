import {
	APP_THEME_PRESETS,
	APP_THEME_TOKEN_KEYS,
	type AppThemeId,
	type AppThemePreset
} from './tweakcn-presets';

const APP_THEME_STORAGE_KEY = 'plan-diagram-viewer:app-theme';
const DARK_UI_STORAGE_KEY = 'plan-diagram-viewer:dark-ui';

export interface ThemeTargetElement {
	classList: {
		toggle(token: string, force?: boolean): boolean;
	};
	style: {
		setProperty(property: string, value: string): void;
		removeProperty(property: string): string;
	};
}

export interface StorageLike {
	getItem(key: string): string | null;
	setItem(key: string, value: string): void;
}

const PRESET_MAP = new Map<AppThemeId, AppThemePreset>(
	APP_THEME_PRESETS.map((preset) => [preset.id, preset])
);

export function isValidAppThemeId(value: string): value is AppThemeId {
	return PRESET_MAP.has(value as AppThemeId);
}

export function applyAppTheme(
	themeId: AppThemeId,
	isDark: boolean,
	target: ThemeTargetElement | undefined = defaultTarget()
): void {
	if (!target) return;

	target.classList.toggle('dark', isDark);

	if (themeId === 'default') {
		for (const key of APP_THEME_TOKEN_KEYS) {
			target.style.removeProperty(`--${key}`);
		}
		return;
	}

	const preset = PRESET_MAP.get(themeId);
	if (!preset) return;

	const tokens = isDark ? preset.styles.dark : preset.styles.light;
	for (const key of APP_THEME_TOKEN_KEYS) {
		const value = tokens[key];
		if (value) {
			target.style.setProperty(`--${key}`, value);
		} else {
			target.style.removeProperty(`--${key}`);
		}
	}
}

export function loadAppThemePrefs(storage: StorageLike | undefined = defaultStorage()): {
	themeId: AppThemeId;
	isDark: boolean;
} {
	if (!storage) return { themeId: 'default', isDark: false };
	try {
		const rawTheme = storage.getItem(APP_THEME_STORAGE_KEY) ?? 'default';
		const isDark = storage.getItem(DARK_UI_STORAGE_KEY) === 'true';
		return {
			themeId: isValidAppThemeId(rawTheme) ? rawTheme : 'default',
			isDark
		};
	} catch {
		return { themeId: 'default', isDark: false };
	}
}

export function saveAppThemePrefs(
	themeId: AppThemeId,
	isDark: boolean,
	storage: StorageLike | undefined = defaultStorage()
): void {
	if (!storage) return;
	try {
		storage.setItem(APP_THEME_STORAGE_KEY, themeId);
		storage.setItem(DARK_UI_STORAGE_KEY, String(isDark));
	} catch {
		// Ignore storage quota errors cleanly
	}
}

function defaultTarget(): ThemeTargetElement | undefined {
	return typeof document !== 'undefined' ? document.documentElement : undefined;
}

function defaultStorage(): StorageLike | undefined {
	return typeof window !== 'undefined' ? window.localStorage : undefined;
}
