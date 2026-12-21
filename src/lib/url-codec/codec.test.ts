import { describe, expect, test } from 'vitest';
import { deflate } from 'pako';
import { buildDiagramUrl, decodeState, encodeState } from './codec';
import type { DiagramState } from './types';

function toBase64Url(bytes: Uint8Array): string {
	const base64 = Buffer.from(bytes).toString('base64');
	return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

describe('url-codec', () => {
	const sampleState: DiagramState = {
		code: 'flowchart TD\n  A[User Request] --> B[Spec]\n  B --> C[Plan]',
		mermaid: '{"theme":"dark"}',
		autoSync: true,
		updateDiagram: true,
		panZoom: true,
		editorMode: 'code'
	};

	test('round-trips DiagramState using pako format by default', () => {
		const hash = encodeState(sampleState);

		expect(hash.startsWith('#pako:')).toBe(true);
		const payload = hash.slice('#pako:'.length);
		expect(payload).not.toMatch(/[+/=]/);

		const result = decodeState(hash);
		expect(result).toEqual({
			ok: true,
			format: 'pako',
			state: sampleState
		});
	});

	test('round-trips DiagramState using base64 format', () => {
		const hash = encodeState(sampleState, 'base64');

		expect(hash.startsWith('#base64:')).toBe(true);

		const result = decodeState(hash);
		expect(result).toEqual({
			ok: true,
			format: 'base64',
			state: sampleState
		});
	});

	test('preserves multi-byte Unicode and emoji characters in code', () => {
		const unicodeState: DiagramState = {
			code: 'flowchart LR\n  A["🚀 Deploy — café résumé"] --> B["日本語テスト"]',
			mermaid: '{"theme":"forest"}'
		};

		const pakoResult = decodeState(encodeState(unicodeState, 'pako'));
		const base64Result = decodeState(encodeState(unicodeState, 'base64'));

		expect(pakoResult).toEqual({ ok: true, format: 'pako', state: unicodeState });
		expect(base64Result).toEqual({ ok: true, format: 'base64', state: unicodeState });
	});

	test('decodes Mermaid Live compatible pako and base64 payloads with or without leading #', () => {
		const mermaidLiveJson = JSON.stringify({
			code: 'sequenceDiagram\n  Alice->>Bob: Hi',
			mermaid: '{"theme":"default"}',
			autoSync: true,
			rough: false,
			updateDiagram: true
		});

		const deflated = deflate(new TextEncoder().encode(mermaidLiveJson), { level: 9 });
		const pakoHashNoPrefix = `pako:${toBase64Url(deflated)}`;
		const base64Hash = `#base64:${Buffer.from(mermaidLiveJson, 'utf8').toString('base64')}`;

		const decodedPako = decodeState(pakoHashNoPrefix);
		const decodedBase64 = decodeState(base64Hash);

		expect(decodedPako.ok).toBe(true);
		if (decodedPako.ok) {
			expect(decodedPako.format).toBe('pako');
			expect(decodedPako.state.code).toBe('sequenceDiagram\n  Alice->>Bob: Hi');
		}

		expect(decodedBase64.ok).toBe(true);
		if (decodedBase64.ok) {
			expect(decodedBase64.format).toBe('base64');
			expect(decodedBase64.state.mermaid).toBe('{"theme":"default"}');
		}
	});

	test('does not mutate the input state object during encodeState', () => {
		const original: DiagramState = {
			code: 'graph TD\n  A-->B',
			mermaid: '{"theme":"neutral"}',
			pan: { x: 10, y: 20 }
		};
		const snapshot = structuredClone(original);

		encodeState(original, 'pako');
		encodeState(original, 'base64');

		expect(original).toEqual(snapshot);
	});

	test('buildDiagramUrl appends encoded hash and replaces any existing fragment', () => {
		const url = buildDiagramUrl('https://diagrams.example.com/', sampleState);
		expect(url.startsWith('https://diagrams.example.com/#pako:')).toBe(true);

		const replaced = buildDiagramUrl(
			'https://diagrams.example.com/view#old-fragment',
			sampleState,
			'base64'
		);
		expect(replaced.startsWith('https://diagrams.example.com/view#base64:')).toBe(true);
		expect(replaced).not.toContain('old-fragment');
	});

	test.each([
		['empty string', ''],
		['bare hash', '#'],
		['unsupported prefix', '#json:{"code":"a"}'],
		['empty pako payload', '#pako:'],
		['empty base64 payload', '#base64:'],
		['invalid base64 chars', '#base64:!!!not-base64!!!'],
		['corrupt zlib stream', '#pako:AAAA'],
		[
			'invalid JSON inside base64',
			`#base64:${Buffer.from('{not-json', 'utf8').toString('base64')}`
		],
		[
			'non-object JSON inside base64',
			`#base64:${Buffer.from('[1,2,3]', 'utf8').toString('base64')}`
		],
		['missing code field', `#base64:${Buffer.from('{"mermaid":"{}"}', 'utf8').toString('base64')}`]
	])('returns { ok: false, error } for %s without throwing', (_label, badHash) => {
		const result = decodeState(badHash);
		expect(result.ok).toBe(false);
		if (!result.ok) {
			expect(result.error.length).toBeGreaterThan(0);
		}
	});
});
