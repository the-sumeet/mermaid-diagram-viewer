import { describe, expect, test } from 'vitest';
import {
	MERMAID_THEMES,
	parseMermaidConfig,
	serializeMermaidConfig,
	updateThemePreset,
	updateThemeVariables
} from './themes';

describe('mermaid themes', () => {
	test('exposes all five Mermaid built-in themes', () => {
		expect(MERMAID_THEMES.map((t) => t.id)).toEqual([
			'default',
			'dark',
			'forest',
			'neutral',
			'base'
		]);
	});

	test('parseMermaidConfig parses valid JSON and falls back cleanly on invalid JSON', () => {
		expect(
			parseMermaidConfig('{"theme":"forest","themeVariables":{"primaryColor":"#10b981"}}')
		).toEqual({
			ok: true,
			config: {
				theme: 'forest',
				themeVariables: { primaryColor: '#10b981' }
			}
		});

		const bad = parseMermaidConfig('{broken');
		expect(bad.ok).toBe(false);
	});

	test('updateThemePreset returns updated JSON without mutating parsed config', () => {
		const initial = '{"theme":"default","themeVariables":{"primaryColor":"#2563eb"}}';
		const updated = updateThemePreset(initial, 'dark');
		const parsed = JSON.parse(updated) as Record<string, unknown>;

		expect(parsed.theme).toBe('dark');
		expect(parsed.themeVariables).toEqual({ primaryColor: '#2563eb' });
	});

	test('updateThemeVariables merges variables and sets theme to base when needed', () => {
		const initial = '{"theme":"default"}';
		const updated = updateThemeVariables(initial, {
			primaryColor: '#0f172a',
			lineColor: '#64748b'
		});
		const parsed = JSON.parse(updated) as {
			theme: string;
			themeVariables: Record<string, string>;
		};

		expect(parsed.theme).toBe('base');
		expect(parsed.themeVariables).toEqual({
			primaryColor: '#0f172a',
			lineColor: '#64748b'
		});
	});

	test('serializeMermaidConfig formats readable JSON', () => {
		const json = serializeMermaidConfig({ theme: 'neutral' });
		expect(json).toContain('"theme": "neutral"');
	});
});
