import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { decodeState } from '../../../src/lib/url-codec/index.js';
import {
	buildDiagramUrl,
	DEFAULT_BASE_URL,
	encodeDiagramHash,
	formatLinkOutput,
	parseCliArgs
} from './generate-link.mjs';

describe('generate-link', () => {
	test('defaults to the renamed Mermaid Diagram Viewer website', () => {
		expect(DEFAULT_BASE_URL).toBe('https://the-sumeet.github.io/mermaid-diagram-viewer/');
		expect(buildDiagramUrl({ code: 'flowchart LR\n  A --> B' })).toMatch(
			/^https:\/\/the-sumeet\.github\.io\/mermaid-diagram-viewer\/#pako:/
		);
	});
	test.each([
		{
			viewerUrl: 'https://diagrams.example.com/',
			legacyUrl: 'https://legacy.example.com/',
			expectedUrl: 'https://diagrams.example.com/'
		},
		{
			viewerUrl: '',
			legacyUrl: 'https://legacy.example.com/',
			expectedUrl: 'https://legacy.example.com/'
		}
	])(
		'uses the renamed environment variable with legacy fallback: $expectedUrl',
		({ viewerUrl, legacyUrl, expectedUrl }) => {
			const scriptPath = fileURLToPath(new URL('./generate-link.mjs', import.meta.url));
			const output = execFileSync(
				process.execPath,
				[scriptPath, '--code', 'flowchart LR\n  A --> B'],
				{
					encoding: 'utf8',
					env: {
						...process.env,
						MERMAID_DIAGRAM_VIEWER_URL: viewerUrl,
						PLAN_DIAGRAM_VIEWER_URL: legacyUrl
					}
				}
			);

			expect(output.trim()).toMatch(`${expectedUrl}#pako:`);
		}
	);

	test('encodeDiagramHash produces #pako: and #base64: hashes compatible with url-codec', () => {
		const code = 'flowchart LR\n  A[Client] --> B[API]';
		const pakoHash = encodeDiagramHash({ code, theme: 'dark', format: 'pako' });
		const base64Hash = encodeDiagramHash({ code, theme: 'forest', format: 'base64' });

		expect(pakoHash.startsWith('#pako:')).toBe(true);
		expect(base64Hash.startsWith('#base64:')).toBe(true);

		const decodedPako = decodeState(pakoHash);
		expect(decodedPako.ok).toBe(true);
		if (decodedPako.ok) {
			expect(decodedPako.state.code).toBe(code);
			expect(JSON.parse(decodedPako.state.mermaid)).toEqual({ theme: 'dark' });
		}

		const decodedBase64 = decodeState(base64Hash);
		expect(decodedBase64.ok).toBe(true);
		if (decodedBase64.ok) {
			expect(decodedBase64.state.code).toBe(code);
			expect(JSON.parse(decodedBase64.state.mermaid)).toEqual({ theme: 'forest' });
		}
	});

	test('buildDiagramUrl attaches hash to default GitHub Pages base URL and strips old fragments', () => {
		const url = buildDiagramUrl({
			code: 'sequenceDiagram\n  A->>B: Ping',
			baseUrl: `${DEFAULT_BASE_URL}#stale`
		});

		expect(url.startsWith(`${DEFAULT_BASE_URL}#pako:`)).toBe(true);
		expect(url).not.toContain('stale');
	});

	test('formatLinkOutput returns raw URL or Markdown link when requested', () => {
		const url = 'https://the-sumeet.github.io/mermaid-diagram-viewer/#pako:abc';
		expect(formatLinkOutput(url, { markdown: false, title: 'System' })).toBe(url);
		expect(formatLinkOutput(url, { markdown: true, title: 'System Architecture' })).toBe(
			'[View System Architecture Diagram](https://the-sumeet.github.io/mermaid-diagram-viewer/#pako:abc)'
		);
	});

	test('parseCliArgs parses flags cleanly', () => {
		const parsed = parseCliArgs([
			'--code',
			'graph TD\nA-->B',
			'--theme',
			'neutral',
			'--format',
			'base64',
			'--markdown',
			'--title',
			'Rollout'
		]);

		expect(parsed).toMatchObject({
			code: 'graph TD\nA-->B',
			theme: 'neutral',
			format: 'base64',
			markdown: true,
			title: 'Rollout'
		});
	});

	test('encodeDiagramHash throws on empty code or invalid theme', () => {
		expect(() => encodeDiagramHash({ code: '   ' })).toThrow(/empty/i);
		expect(() => encodeDiagramHash({ code: 'graph TD\nA-->B', theme: 'neon' })).toThrow(/theme/i);
	});
});
