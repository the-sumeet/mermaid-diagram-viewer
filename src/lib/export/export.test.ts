import { describe, expect, test } from 'vitest';
import {
	buildMarkdownSnippet,
	parseSvgDimensions,
	prepareSvgForExport,
	sanitizeFilename
} from './export';

describe('export utilities', () => {
	test('parseSvgDimensions extracts dimensions from viewBox', () => {
		const svg = '<svg viewBox="0 0 640.5 320.25"><rect /></svg>';
		expect(parseSvgDimensions(svg)).toEqual({ width: 641, height: 321 });
	});

	test('parseSvgDimensions falls back to width/height attributes or defaults', () => {
		expect(parseSvgDimensions('<svg width="800" height="450"></svg>')).toEqual({
			width: 800,
			height: 450
		});
		expect(parseSvgDimensions('<svg></svg>')).toEqual({ width: 1200, height: 800 });
	});

	test('sanitizeFilename strips unsafe characters and appends extension', () => {
		expect(sanitizeFilename('My Architecture / v1!', 'png')).toBe('My-Architecture-v1.png');
		expect(sanitizeFilename('   ', 'svg')).toBe('diagram.svg');
		expect(sanitizeFilename('system.webp', 'webp')).toBe('system.webp');
	});

	test('prepareSvgForExport adds xmlns and optional background style', () => {
		const raw = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="10"/></svg>';
		const transparent = prepareSvgForExport(raw, null);
		expect(transparent).toContain('xmlns="http://www.w3.org/2000/svg"');

		const withBg = prepareSvgForExport(raw, '#0f172a');
		expect(withBg).toContain('background-color: #0f172a');
	});

	test('buildMarkdownSnippet produces clickable architecture link', () => {
		expect(buildMarkdownSnippet('System Architecture', 'https://example.com/#pako:abc')).toBe(
			'[View System Architecture Diagram](https://example.com/#pako:abc)'
		);
	});
});
