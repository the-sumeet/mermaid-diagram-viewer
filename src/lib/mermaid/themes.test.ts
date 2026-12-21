import { describe, expect, test } from 'vitest';
import { getDashboardMermaidConfig, parseMermaidConfig, resolveMermaidConfig } from './themes';

describe('mermaid dashboard themes', () => {
	test('getDashboardMermaidConfig returns light and dark base themeVariables', () => {
		const light = getDashboardMermaidConfig(false);
		const dark = getDashboardMermaidConfig(true);

		expect(light.theme).toBe('base');
		expect(light.themeVariables?.background).toBe('#ffffff');
		expect(light.themeVariables?.primaryTextColor).toBe('#0a0a0a');

		expect(dark.theme).toBe('base');
		expect(dark.themeVariables?.background).toBe('#0a0a0a');
		expect(dark.themeVariables?.primaryTextColor).toBe('#fafafa');
	});

	test('resolveMermaidConfig applies dashboard theme for default stub config', () => {
		const resolved = resolveMermaidConfig('{"theme":"default"}', true);
		expect(resolved.ok).toBe(true);
		if (resolved.ok) {
			expect(resolved.config.theme).toBe('base');
			expect(resolved.config.themeVariables?.mainBkg).toBe('#262626');
		}
	});

	test('resolveMermaidConfig preserves explicit user overrides in Config JSON', () => {
		const resolved = resolveMermaidConfig(
			'{"theme":"forest","themeVariables":{"primaryColor":"#10b981"}}',
			false
		);
		expect(resolved.ok).toBe(true);
		if (resolved.ok) {
			expect(resolved.config.theme).toBe('forest');
			expect(resolved.config.themeVariables?.primaryColor).toBe('#10b981');
			expect(resolved.config.themeVariables?.background).toBe('#ffffff');
		}
	});

	test('parseMermaidConfig rejects invalid JSON cleanly', () => {
		const bad = parseMermaidConfig('{broken');
		expect(bad.ok).toBe(false);
	});
});
