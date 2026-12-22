import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { evaluateHookPayload } from './mermaid-diagram-viewer.mjs';

describe('mermaid-diagram-viewer hook', () => {
	test('uses one name for the plugin, marketplace, and bundled skill', () => {
		const readProjectFile = (path: string) =>
			readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
		const plugin = JSON.parse(readProjectFile('.claude-plugin/plugin.json')) as { name: string };
		const marketplace = JSON.parse(readProjectFile('.claude-plugin/marketplace.json')) as {
			name: string;
			plugins: { name: string }[];
		};

		expect(plugin.name).toBe('mermaid-diagram-viewer');
		expect(marketplace.name).toBe('mermaid-diagram-viewer');
		expect(marketplace.plugins[0].name).toBe('mermaid-diagram-viewer');
		const hooks = JSON.parse(readProjectFile('hooks/hooks.json')) as {
			hooks: Record<string, { hooks: { command: string }[] }[]>;
		};
		const eventHooks = Object.values(hooks.hooks);
		const commands = eventHooks.flat().flatMap((entry) => entry.hooks);
		for (const hook of commands) {
			expect(hook.command).toContain('/hooks/mermaid-diagram-viewer.mjs');
		}
		expect(readProjectFile('skills/mermaid-diagram-viewer/SKILL.md')).toContain(
			'name: mermaid-diagram-viewer'
		);
	});
	test('injects Plan Mode reminder on UserPromptSubmit when permission_mode is plan', () => {
		const output = evaluateHookPayload(
			{
				hook_event_name: 'UserPromptSubmit',
				permission_mode: 'plan'
			},
			'/plugin/root'
		);

		expect(output).not.toBeNull();
		expect(output?.hookSpecificOutput.hookEventName).toBe('UserPromptSubmit');
		expect(output?.hookSpecificOutput.additionalContext).toContain(
			'/plugin/root/skills/mermaid-diagram-viewer/scripts/generate-link.mjs'
		);
	});

	test('returns null on UserPromptSubmit outside Plan Mode', () => {
		const output = evaluateHookPayload(
			{
				hook_event_name: 'UserPromptSubmit',
				permission_mode: 'default'
			},
			'/plugin/root'
		);

		expect(output).toBeNull();
	});

	test('reminds on PostToolUse Write to a Claude plan file lacking diagram links', () => {
		const output = evaluateHookPayload(
			{
				hook_event_name: 'PostToolUse',
				permission_mode: 'plan',
				tool_name: 'Write',
				tool_input: {
					file_path: '/Users/dev/.claude/plans/my-feature-plan.md',
					content:
						'# Feature Plan\n\n' +
						'We will update the API gateway, auth middleware, worker queue, and database schema. '.repeat(
							8
						)
				}
			},
			'/plugin/root'
		);

		expect(output).not.toBeNull();
		expect(output?.hookSpecificOutput.hookEventName).toBe('PostToolUse');
		expect(output?.hookSpecificOutput.additionalContext).toContain('mermaid-diagram-viewer');
	});

	test.each(['mermaid-diagram-viewer', 'plan-diagram-viewer'])(
		'returns null on PostToolUse when plan already includes a %s link',
		(viewerName) => {
			const output = evaluateHookPayload(
				{
					hook_event_name: 'PostToolUse',
					permission_mode: 'plan',
					tool_name: 'Write',
					tool_input: {
						file_path: '/Users/dev/.claude/plans/my-feature-plan.md',
						content:
							`# Feature Plan\n\n[View Architecture Diagram](https://the-sumeet.github.io/${viewerName}/#pako:abc)\n` +
							'Details '.repeat(60)
					}
				},
				'/plugin/root'
			);

			expect(output).toBeNull();
		}
	);

	test('returns null on PostToolUse for non-plan files', () => {
		const output = evaluateHookPayload(
			{
				hook_event_name: 'PostToolUse',
				permission_mode: 'default',
				tool_name: 'Write',
				tool_input: {
					file_path: '/Users/dev/project/src/app.ts',
					content: 'export const x = 1;\n'.repeat(30)
				}
			},
			'/plugin/root'
		);

		expect(output).toBeNull();
	});
});
