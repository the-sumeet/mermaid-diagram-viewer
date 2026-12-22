#!/usr/bin/env node
import { readFileSync, realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { deflateSync } from 'node:zlib';

export const DEFAULT_BASE_URL =
	process.env.MERMAID_DIAGRAM_VIEWER_URL ||
	process.env.PLAN_DIAGRAM_VIEWER_URL ||
	'https://the-sumeet.github.io/mermaid-diagram-viewer/';

const VALID_THEMES = new Set(['default', 'dark', 'forest', 'neutral', 'base']);
const VALID_FORMATS = new Set(['pako', 'base64']);

/**
 * @param {Uint8Array} bytes
 * @returns {string}
 */
function toBase64Url(bytes) {
	return Buffer.from(bytes)
		.toString('base64')
		.replace(/\+/g, '-')
		.replace(/\//g, '_')
		.replace(/=+$/, '');
}

/**
 * Encode Mermaid code and theme into a `#pako:...` or `#base64:...` URL hash.
 * @param {{ code: string; theme?: string; format?: string }} options
 * @returns {string}
 */
export function encodeDiagramHash({ code, theme = 'default', format = 'pako' }) {
	const normalizedCode = typeof code === 'string' ? code.trim() : '';
	if (!normalizedCode) {
		throw new Error('Mermaid diagram code is empty');
	}
	if (!VALID_THEMES.has(theme)) {
		throw new Error(
			`Invalid theme "${theme}". Expected one of: default, dark, forest, neutral, base`
		);
	}
	if (!VALID_FORMATS.has(format)) {
		throw new Error(`Invalid format "${format}". Expected "pako" or "base64"`);
	}

	const state = {
		code: normalizedCode,
		mermaid: JSON.stringify({ theme }),
		autoSync: true,
		updateDiagram: true,
		panZoom: true,
		editorMode: 'code'
	};
	const utf8Bytes = new TextEncoder().encode(JSON.stringify(state));

	if (format === 'base64') {
		return `#base64:${Buffer.from(utf8Bytes).toString('base64')}`;
	}
	const deflated = deflateSync(utf8Bytes, { level: 9 });
	return `#pako:${toBase64Url(deflated)}`;
}

/**
 * Build a full `mermaid-diagram-viewer` URL from Mermaid code and options.
 * @param {{ code: string; baseUrl?: string; theme?: string; format?: string }} options
 * @returns {string}
 */
export function buildDiagramUrl({
	code,
	baseUrl = DEFAULT_BASE_URL,
	theme = 'default',
	format = 'pako'
}) {
	const hashIndex = baseUrl.indexOf('#');
	const cleanBase = hashIndex === -1 ? baseUrl : baseUrl.slice(0, hashIndex);
	return `${cleanBase}${encodeDiagramHash({ code, theme, format })}`;
}

/**
 * Format the generated URL either as a raw URL or a Markdown link.
 * @param {string} url
 * @param {{ markdown?: boolean; title?: string }} options
 * @returns {string}
 */
export function formatLinkOutput(url, { markdown = false, title = 'Architecture' } = {}) {
	if (!markdown) return url;
	const cleanTitle = title.trim() || 'Architecture';
	return `[View ${cleanTitle} Diagram](${url})`;
}

/**
 * Parse CLI flags into an options object.
 * @param {string[]} argv
 */
export function parseCliArgs(argv) {
	const options = {
		code: '',
		file: '',
		baseUrl: DEFAULT_BASE_URL,
		theme: 'default',
		format: 'pako',
		markdown: false,
		title: 'Architecture',
		help: false
	};

	for (let i = 0; i < argv.length; i++) {
		const arg = argv[i];
		if (arg === '--help' || arg === '-h') {
			options.help = true;
		} else if (arg === '--markdown' || arg === '-m') {
			options.markdown = true;
		} else if (arg === '--code' && i + 1 < argv.length) {
			options.code = argv[++i];
		} else if (arg === '--file' && i + 1 < argv.length) {
			options.file = argv[++i];
		} else if (arg === '--base-url' && i + 1 < argv.length) {
			options.baseUrl = argv[++i];
		} else if (arg === '--theme' && i + 1 < argv.length) {
			options.theme = argv[++i];
		} else if (arg === '--format' && i + 1 < argv.length) {
			options.format = argv[++i];
		} else if (arg === '--title' && i + 1 < argv.length) {
			options.title = argv[++i];
		} else {
			throw new Error(`Unknown or incomplete argument: ${arg}`);
		}
	}

	return options;
}

function readStdin() {
	if (process.stdin.isTTY) return '';
	return readFileSync(0, 'utf8');
}

function printHelp() {
	console.log(`Usage: generate-link.mjs [options]

Options:
  --code <mermaid>     Mermaid diagram syntax (or pipe via stdin)
  --file <path>        Read Mermaid syntax from a file
  --base-url <url>     Viewer base URL (default: ${DEFAULT_BASE_URL})
  --theme <name>       default | dark | forest | neutral | base (default: default)
  --format <type>      pako | base64 (default: pako)
  --markdown, -m       Output as a Markdown link
  --title <text>       Diagram title for --markdown (default: Architecture)
  --help, -h           Show this help`);
}

function runCli() {
	try {
		const opts = parseCliArgs(process.argv.slice(2));
		if (opts.help) {
			printHelp();
			return;
		}
		const sourceCode = opts.file ? readFileSync(opts.file, 'utf8') : opts.code || readStdin();

		const url = buildDiagramUrl({
			code: sourceCode,
			baseUrl: opts.baseUrl,
			theme: opts.theme,
			format: opts.format
		});
		console.log(formatLinkOutput(url, { markdown: opts.markdown, title: opts.title }));
	} catch (err) {
		const message = err instanceof Error ? err.message : String(err);
		console.error(`Error: ${message}`);
		process.exitCode = 1;
	}
}

const isDirectExecution =
	typeof process.argv[1] === 'string' &&
	import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href;

if (isDirectExecution) {
	runCli();
}
