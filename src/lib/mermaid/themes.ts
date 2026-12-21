export type MermaidThemeId = 'default' | 'dark' | 'forest' | 'neutral' | 'base';

export interface MermaidThemePreset {
	id: MermaidThemeId;
	label: string;
	description: string;
}

export interface MermaidThemeVariables {
	primaryColor?: string;
	primaryTextColor?: string;
	primaryBorderColor?: string;
	secondaryColor?: string;
	tertiaryColor?: string;
	lineColor?: string;
	background?: string;
	mainBkg?: string;
	fontFamily?: string;
}

export interface MermaidConfigObject {
	theme?: MermaidThemeId;
	themeVariables?: MermaidThemeVariables;
	[key: string]: unknown;
}

export type ParseConfigResult =
	{ ok: true; config: MermaidConfigObject } | { ok: false; error: string };

export const MERMAID_THEMES: readonly MermaidThemePreset[] = [
	{ id: 'default', label: 'Default', description: 'Balanced classic Mermaid palette' },
	{ id: 'dark', label: 'Dark', description: 'High-contrast dark surface palette' },
	{ id: 'forest', label: 'Forest', description: 'Natural green & earth tones' },
	{ id: 'neutral', label: 'Neutral', description: 'Clean monochrome for docs & print' },
	{ id: 'base', label: 'Custom (Base)', description: 'Full control via themeVariables' }
] as const;

export const DEFAULT_THEME_VARIABLES: Required<MermaidThemeVariables> = {
	primaryColor: '#eef2ff',
	primaryTextColor: '#1e1b4b',
	primaryBorderColor: '#6366f1',
	secondaryColor: '#f8fafc',
	tertiaryColor: '#f1f5f9',
	lineColor: '#475569',
	background: '#ffffff',
	mainBkg: '#eef2ff',
	fontFamily: 'Inter, system-ui, sans-serif'
};

export function parseMermaidConfig(configJson: string): ParseConfigResult {
	const trimmed = configJson.trim();
	if (!trimmed) {
		return { ok: true, config: { theme: 'default' } };
	}
	try {
		const parsed: unknown = JSON.parse(trimmed);
		if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
			return { ok: false, error: 'Mermaid config must be a JSON object' };
		}
		return { ok: true, config: parsed as MermaidConfigObject };
	} catch (err) {
		const message = err instanceof Error ? err.message : 'Invalid JSON';
		return { ok: false, error: message };
	}
}

export function serializeMermaidConfig(config: MermaidConfigObject): string {
	return JSON.stringify(config, null, 2);
}

export function updateThemePreset(configJson: string, theme: MermaidThemeId): string {
	const parsed = parseMermaidConfig(configJson);
	const baseConfig: MermaidConfigObject = parsed.ok ? { ...parsed.config } : {};
	return serializeMermaidConfig({
		...baseConfig,
		theme
	});
}

export function updateThemeVariables(
	configJson: string,
	variables: Partial<MermaidThemeVariables>
): string {
	const parsed = parseMermaidConfig(configJson);
	const baseConfig: MermaidConfigObject = parsed.ok ? { ...parsed.config } : {};
	const nextVariables: MermaidThemeVariables = {
		...(baseConfig.themeVariables ?? {}),
		...variables
	};
	return serializeMermaidConfig({
		...baseConfig,
		theme: 'base',
		themeVariables: nextVariables
	});
}
