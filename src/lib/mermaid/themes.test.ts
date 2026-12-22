import { describe, expect, test } from 'vitest';
import { getDashboardMermaidConfig, parseMermaidConfig, resolveMermaidConfig } from './themes';

describe('mermaid dashboard themes', () => {
	test('getDashboardMermaidConfig returns light and dark base themeVariables', () => {
		const light = getDashboardMermaidConfig(false);
		const dark = getDashboardMermaidConfig(true);

		expect(light.theme).toBe('base');
		expect(light.themeVariables?.background).toBe('#fdfbf7');
		expect(light.themeVariables?.primaryTextColor).toBe('#423c36');

		expect(dark.theme).toBe('base');
		expect(dark.themeVariables?.background).toBe('#1b1918');
		expect(dark.themeVariables?.primaryTextColor).toBe('#f5f5f4');
	});

	test('resolveMermaidConfig applies dashboard theme for default stub config', () => {
		const resolved = resolveMermaidConfig('{"theme":"default"}', true);
		expect(resolved.ok).toBe(true);
		if (resolved.ok) {
			expect(resolved.config.theme).toBe('base');
			expect(resolved.config.themeVariables?.mainBkg).toBe('#262322');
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
			expect(resolved.config.themeVariables?.background).toBe('#fdfbf7');
		}
	});

	test('parseMermaidConfig rejects invalid JSON cleanly', () => {
		const bad = parseMermaidConfig('{broken');
		expect(bad.ok).toBe(false);
	});
});
