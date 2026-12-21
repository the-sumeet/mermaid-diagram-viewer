export type MermaidThemeId = 'default' | 'dark' | 'forest' | 'neutral' | 'base';

export interface MermaidThemeVariables {
	primaryColor?: string;
	primaryTextColor?: string;
	primaryBorderColor?: string;
	secondaryColor?: string;
	tertiaryColor?: string;
	lineColor?: string;
	background?: string;
	mainBkg?: string;
	nodeBorder?: string;
	clusterBkg?: string;
	clusterBorder?: string;
	edgeLabelBackground?: string;
	textColor?: string;
	fontFamily?: string;
	[key: string]: string | undefined;
}

export interface MermaidConfigObject {
	theme?: MermaidThemeId;
	themeVariables?: MermaidThemeVariables;
	[key: string]: unknown;
}

export type ParseConfigResult =
	{ ok: true; config: MermaidConfigObject } | { ok: false; error: string };

const DASHBOARD_LIGHT_VARIABLES: MermaidThemeVariables = {
	background: '#ffffff',
	mainBkg: '#f5f5f5',
	primaryColor: '#f5f5f5',
	primaryTextColor: '#0a0a0a',
	primaryBorderColor: '#d4d4d4',
	secondaryColor: '#fafafa',
	tertiaryColor: '#f5f5f5',
	lineColor: '#737373',
	textColor: '#0a0a0a',
	nodeBorder: '#d4d4d4',
	clusterBkg: '#fafafa',
	clusterBorder: '#e5e5e5',
	edgeLabelBackground: '#ffffff',
	fontFamily: 'ui-sans-serif, system-ui, sans-serif'
};

const DASHBOARD_DARK_VARIABLES: MermaidThemeVariables = {
	background: '#0a0a0a',
	mainBkg: '#262626',
	primaryColor: '#262626',
	primaryTextColor: '#fafafa',
	primaryBorderColor: '#404040',
	secondaryColor: '#171717',
	tertiaryColor: '#262626',
	lineColor: '#a3a3a3',
	textColor: '#fafafa',
	nodeBorder: '#404040',
	clusterBkg: '#171717',
	clusterBorder: '#2e2e2e',
	edgeLabelBackground: '#171717',
	fontFamily: 'ui-sans-serif, system-ui, sans-serif'
};

/** Build a Mermaid config derived from the tweakcn dashboard light/dark theme. */
export function getDashboardMermaidConfig(isDarkUi: boolean): MermaidConfigObject {
	return {
		theme: 'base',
		themeVariables: isDarkUi ? { ...DASHBOARD_DARK_VARIABLES } : { ...DASHBOARD_LIGHT_VARIABLES }
	};
}

/** Merge user JSON config (if customized) on top of the tweakcn dashboard theme. */
export function resolveMermaidConfig(configJson: string, isDarkUi: boolean): ParseConfigResult {
	const base = getDashboardMermaidConfig(isDarkUi);
	const parsed = parseMermaidConfig(configJson);
	if (!parsed.ok) {
		return parsed;
	}

	const userConfig = parsed.config;
	const isDefaultStub =
		userConfig.theme === 'default' &&
		!userConfig.themeVariables &&
		Object.keys(userConfig).length <= 1;

	if (isDefaultStub) {
		return { ok: true, config: base };
	}

	return {
		ok: true,
		config: {
			...base,
			...userConfig,
			themeVariables: {
				...(base.themeVariables ?? {}),
				...(userConfig.themeVariables ?? {})
			}
		}
	};
}

export function parseMermaidConfig(configJson: string): ParseConfigResult {
	const trimmed = configJson.trim();
	if (!trimmed) {
		return { ok: true, config: {} };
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
