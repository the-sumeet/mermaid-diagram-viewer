import { deflate, inflate } from 'pako';
import {
	DEFAULT_MERMAID_CONFIG,
	type DecodeResult,
	type DiagramState,
	type EncodeFormat
} from './types';

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder('utf-8', { fatal: true });

function bytesToBase64(bytes: Uint8Array): string {
	let binary = '';
	const chunkSize = 0x8000;
	for (let i = 0; i < bytes.length; i += chunkSize) {
		binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
	}
	return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array | null {
	if (!base64 || base64.length % 4 === 1 || !/^[A-Za-z0-9+/]*={0,2}$/.test(base64)) {
		return null;
	}
	try {
		const binary = atob(base64);
		const bytes = new Uint8Array(binary.length);
		for (let i = 0; i < binary.length; i++) {
			bytes[i] = binary.charCodeAt(i);
		}
		return bytes;
	} catch {
		return null;
	}
}

function bytesToBase64Url(bytes: Uint8Array): string {
	return bytesToBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(base64Url: string): Uint8Array | null {
	if (!base64Url || !/^[A-Za-z0-9\-_]*={0,2}$/.test(base64Url)) {
		return null;
	}
	const standard = base64Url.replace(/-/g, '+').replace(/_/g, '/');
	const padLength = (4 - (standard.length % 4)) % 4;
	return base64ToBytes(standard + '='.repeat(padLength));
}

function parseDiagramState(jsonText: string): DiagramState | null {
	let parsed: unknown;
	try {
		parsed = JSON.parse(jsonText);
	} catch {
		return null;
	}
	if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
		return null;
	}
	const record = parsed as Record<string, unknown>;
	if (typeof record.code !== 'string') {
		return null;
	}
	const mermaid =
		typeof record.mermaid === 'string'
			? record.mermaid
			: typeof record.mermaid === 'object' && record.mermaid !== null
				? JSON.stringify(record.mermaid)
				: DEFAULT_MERMAID_CONFIG;

	return buildNormalizedState(record, record.code, mermaid);
}

function buildNormalizedState(
	record: Record<string, unknown>,
	code: string,
	mermaid: string
): DiagramState {
	const state: DiagramState = { code, mermaid };
	if (typeof record.autoSync === 'boolean') state.autoSync = record.autoSync;
	if (typeof record.updateDiagram === 'boolean') state.updateDiagram = record.updateDiagram;
	if (typeof record.rough === 'boolean') state.rough = record.rough;
	if (typeof record.panZoom === 'boolean') state.panZoom = record.panZoom;
	if (record.editorMode === 'code' || record.editorMode === 'config') {
		state.editorMode = record.editorMode;
	}
	if (typeof record.zoom === 'number' && Number.isFinite(record.zoom)) {
		state.zoom = record.zoom;
	}
	if (isValidPoint(record.pan)) {
		state.pan = { x: record.pan.x, y: record.pan.y };
	}
	return state;
}

function isValidPoint(value: unknown): value is { x: number; y: number } {
	if (typeof value !== 'object' || value === null) return false;
	const pt = value as Record<string, unknown>;
	return (
		typeof pt.x === 'number' &&
		Number.isFinite(pt.x) &&
		typeof pt.y === 'number' &&
		Number.isFinite(pt.y)
	);
}

function decodePakoPayload(payload: string): DecodeResult {
	if (!payload) {
		return { ok: false, error: 'Empty pako payload' };
	}
	const compressed = base64UrlToBytes(payload);
	if (!compressed) {
		return { ok: false, error: 'Invalid base64url in pako payload' };
	}
	let jsonText: string;
	try {
		const inflated = inflate(compressed);
		jsonText = textDecoder.decode(inflated);
	} catch {
		return { ok: false, error: 'Failed to decompress pako payload' };
	}
	const state = parseDiagramState(jsonText);
	if (!state) {
		return { ok: false, error: 'Invalid diagram state JSON in pako payload' };
	}
	return { ok: true, state, format: 'pako' };
}

function decodeBase64Payload(payload: string): DecodeResult {
	if (!payload) {
		return { ok: false, error: 'Empty base64 payload' };
	}
	const bytes = base64ToBytes(payload);
	if (!bytes) {
		return { ok: false, error: 'Invalid base64 payload' };
	}
	let jsonText: string;
	try {
		jsonText = textDecoder.decode(bytes);
	} catch {
		return { ok: false, error: 'Invalid UTF-8 in base64 payload' };
	}
	const state = parseDiagramState(jsonText);
	if (!state) {
		return { ok: false, error: 'Invalid diagram state JSON in base64 payload' };
	}
	return { ok: true, state, format: 'base64' };
}

/** Encode a `DiagramState` into a Mermaid Live-compatible URL hash (`#pako:...` or `#base64:...`). */
export function encodeState(state: DiagramState, format: EncodeFormat = 'pako'): string {
	const json = JSON.stringify(state);
	const utf8Bytes = textEncoder.encode(json);
	if (format === 'base64') {
		return `base64:${bytesToBase64(utf8Bytes)}`.replace(/^/, '#');
	}
	const deflated = deflate(utf8Bytes, { level: 9 });
	return `#pako:${bytesToBase64Url(deflated)}`;
}

/** Decode a URL hash (`#pako:...` or `#base64:...`) into a `DiagramState` without throwing. */
export function decodeState(hash: string): DecodeResult {
	const normalized = hash.startsWith('#') ? hash.slice(1) : hash;
	if (!normalized) {
		return { ok: false, error: 'Empty URL hash' };
	}
	if (normalized.startsWith('pako:')) {
		return decodePakoPayload(normalized.slice('pako:'.length));
	}
	if (normalized.startsWith('base64:')) {
		return decodeBase64Payload(normalized.slice('base64:'.length));
	}
	return { ok: false, error: 'Unsupported hash prefix; expected #pako: or #base64:' };
}

/** Build a full viewer URL by attaching the encoded `DiagramState` hash to `baseUrl`. */
export function buildDiagramUrl(
	baseUrl: string,
	state: DiagramState,
	format: EncodeFormat = 'pako'
): string {
	const hashIndex = baseUrl.indexOf('#');
	const cleanBase = hashIndex === -1 ? baseUrl : baseUrl.slice(0, hashIndex);
	return `${cleanBase}${encodeState(state, format)}`;
}
