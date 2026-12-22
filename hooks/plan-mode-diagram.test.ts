import { describe, expect, test } from 'vitest';
import { evaluateHookPayload } from './plan-mode-diagram.mjs';

describe('plan-mode-diagram hook', () => {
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
			'/plugin/root/skills/plan-diagram-link/scripts/generate-link.mjs'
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
		expect(output?.hookSpecificOutput.additionalContext).toContain('plan-diagram-viewer');
	});

	test('returns null on PostToolUse when plan already includes a plan-diagram-viewer link', () => {
		const output = evaluateHookPayload(
			{
				hook_event_name: 'PostToolUse',
				permission_mode: 'plan',
				tool_name: 'Write',
				tool_input: {
					file_path: '/Users/dev/.claude/plans/my-feature-plan.md',
					content:
						'# Feature Plan\n\n[View Architecture Diagram](https://the-sumeet.github.io/plan-diagram-viewer/#pako:abc)\n' +
						'Details '.repeat(60)
				}
			},
			'/plugin/root'
		);

		expect(output).toBeNull();
	});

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
