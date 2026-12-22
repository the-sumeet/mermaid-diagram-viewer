#!/usr/bin/env node
import { readFileSync, realpathSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const MIN_PLAN_LENGTH_FOR_DIAGRAM = 250;

/**
 * @typedef {object} HookToolInput
 * @property {string} [file_path]
 * @property {string} [content]
 */

/**
 * @typedef {object} HookPayload
 * @property {string} [hook_event_name]
 * @property {string} [permission_mode]
 * @property {string} [tool_name]
 * @property {HookToolInput} [tool_input]
 */

/**
 * @typedef {object} HookOutput
 * @property {{ hookEventName: string; additionalContext: string }} hookSpecificOutput
 */

/**
 * Evaluate a Claude Code hook payload and return diagram guidance when Plan Mode is active.
 * @param {HookPayload} payload
 * @param {string} pluginRoot
 * @returns {HookOutput | null}
 */
export function evaluateHookPayload(payload, pluginRoot) {
	const scriptPath = `${pluginRoot}/skills/mermaid-diagram-viewer/scripts/generate-link.mjs`;

	if (payload.hook_event_name === 'UserPromptSubmit' && payload.permission_mode === 'plan') {
		return {
			hookSpecificOutput: {
				hookEventName: 'UserPromptSubmit',
				additionalContext:
					'Plan Mode is active. If this plan needs visual explanation (multiple components, API/request flows, state transitions, or data models), invoke the `mermaid-diagram-viewer` skill or run `node "' +
					scriptPath +
					'" --markdown --title "<Title>"` and embed 1–3 clickable `mermaid-diagram-viewer` links in the plan. Skip only for trivial single-file or typo changes.'
			}
		};
	}

	if (payload.hook_event_name === 'PostToolUse') {
		const filePath = payload.tool_input?.file_path ?? '';
		const isPlanFile =
			filePath.includes('/.claude/plans/') || filePath.includes('\\.claude\\plans\\');
		if (!isPlanFile && payload.permission_mode !== 'plan') {
			return null;
		}
		if (!isPlanFile) {
			return null;
		}

		const content = readPlanContent(payload.tool_input);
		if (
			content.length < MIN_PLAN_LENGTH_FOR_DIAGRAM ||
			content.includes('mermaid-diagram-viewer') ||
			content.includes('plan-diagram-viewer') ||
			content.includes('mermaid.live')
		) {
			return null;
		}

		return {
			hookSpecificOutput: {
				hookEventName: 'PostToolUse',
				additionalContext:
					'This plan file does not yet include a clickable diagram link. If the plan introduces or changes multi-component architecture, request/event flows, state transitions, or data models, run `node "' +
					scriptPath +
					'" --markdown --title "<Title>"` and add 1–3 `mermaid-diagram-viewer` links to the plan before exiting Plan Mode.'
			}
		};
	}

	return null;
}

/**
 * @param {HookToolInput | undefined} toolInput
 * @returns {string}
 */
function readPlanContent(toolInput) {
	if (typeof toolInput?.content === 'string' && toolInput.content.length > 0) {
		return toolInput.content;
	}
	if (typeof toolInput?.file_path === 'string' && toolInput.file_path.length > 0) {
		try {
			return readFileSync(toolInput.file_path, 'utf8');
		} catch {
			return '';
		}
	}
	return '';
}

/**
 * @param {string} raw
 * @returns {HookPayload | null}
 */
function parseHookPayload(raw) {
	/** @type {unknown} */
	const parsed = JSON.parse(raw);
	if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
		return null;
	}
	return /** @type {HookPayload} */ (parsed);
}

function runHook() {
	try {
		const raw = readFileSync(0, 'utf8').trim();
		if (!raw) return;
		const payload = parseHookPayload(raw);
		if (!payload) return;
		const fallbackRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
		const pluginRoot = process.env.CLAUDE_PLUGIN_ROOT || fallbackRoot;
		const result = evaluateHookPayload(payload, pluginRoot);
		if (result) {
			console.log(JSON.stringify(result));
		}
	} catch {
		// Never block user prompts or tool execution on malformed hook input
	}
}

const isDirectExecution =
	typeof process.argv[1] === 'string' &&
	import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href;

if (isDirectExecution) {
	runHook();
}
