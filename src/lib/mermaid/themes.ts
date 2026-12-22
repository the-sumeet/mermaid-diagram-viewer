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
	background: '#fdfbf7',
	mainBkg: '#f4efe6',
	primaryColor: '#f4efe6',
	primaryTextColor: '#423c36',
	primaryBorderColor: '#d9ceb8',
	secondaryColor: '#f8f5ef',
	tertiaryColor: '#efe8da',
	lineColor: '#756c63',
	textColor: '#423c36',
	nodeBorder: '#d9ceb8',
	clusterBkg: '#f8f5ef',
	clusterBorder: '#d9ceb8',
	edgeLabelBackground: '#fdfbf7',
	fontFamily: 'Oxanium, ui-sans-serif, system-ui, sans-serif'
};

const DASHBOARD_DARK_VARIABLES: MermaidThemeVariables = {
	background: '#1b1918',
	mainBkg: '#262322',
	primaryColor: '#262322',
	primaryTextColor: '#f5f5f4',
	primaryBorderColor: '#47423e',
	secondaryColor: '#201e1d',
	tertiaryColor: '#2e2a28',
	lineColor: '#a8a29e',
	textColor: '#f5f5f4',
	nodeBorder: '#47423e',
	clusterBkg: '#201e1d',
	clusterBorder: '#47423e',
	edgeLabelBackground: '#262322',
	fontFamily: 'Oxanium, ui-sans-serif, system-ui, sans-serif'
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
