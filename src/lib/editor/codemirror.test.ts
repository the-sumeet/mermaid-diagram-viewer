// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from 'vitest';
import { undo } from '@codemirror/commands';
import { EditorView } from '@codemirror/view';
import { createCodeEditor, type CodeEditorOptions } from './codemirror.js';

const options = (): CodeEditorOptions => ({
	value: 'flowchart LR\n  A --> B',
	mode: 'code',
	isDark: false,
	onChange: vi.fn(),
	onRender: vi.fn()
});

const editors: ReturnType<typeof createCodeEditor>[] = [];
afterEach(() => {
	for (const editor of editors) editor.destroy();
	document.body.replaceChildren();
});

function setup(initial = options()) {
	const parent = document.createElement('div');
	document.body.append(parent);
	const editor = createCodeEditor(parent, initial);
	editors.push(editor);
	return { editor, initial };
}

describe('CodeMirror editor', () => {
	test('mounts an accessible Mermaid input and reports user edits', () => {
		const { editor, initial } = setup();
		expect(editor.view.contentDOM.getAttribute('aria-label')).toBe('Mermaid diagram code');
		editor.view.dispatch({ changes: { from: 0, to: 9, insert: 'graph' } });
		expect(initial.onChange).toHaveBeenCalledWith('graph LR\n  A --> B');
	});

	test('synchronizes external documents without emitting another input event', () => {
		const { editor, initial } = setup();
		editor.update({ ...initial, value: 'sequenceDiagram\n  A->>B: Hello' });
		expect(editor.view.state.doc.toString()).toBe('sequenceDiagram\n  A->>B: Hello');
		expect(initial.onChange).not.toHaveBeenCalled();
	});

	test('keeps undo history on parent echoes and separate histories for both tabs', () => {
		const { editor, initial } = setup();
		editor.view.dispatch({
			changes: { from: editor.view.state.doc.length, insert: '\n  B --> C' }
		});
		const editedCode = editor.view.state.doc.toString();
		editor.update({ ...initial, value: editedCode });
		editor.update({ ...initial, mode: 'config', value: '{"theme":"dark"}' });
		expect(editor.view.contentDOM.getAttribute('aria-label')).toBe('Mermaid JSON configuration');
		editor.update({ ...initial, value: editedCode });
		expect(undo(editor.view)).toBe(true);
		expect(editor.view.state.doc.toString()).toBe(initial.value);
	});

	test('updates dark mode and uses the latest callback', () => {
		const { editor, initial } = setup();
		const onChange = vi.fn();
		editor.update({ ...initial, isDark: true, onChange });
		expect(editor.view.state.facet(EditorView.darkTheme)).toBe(true);
		editor.view.dispatch({ changes: { from: 0, insert: '%% comment\n' } });
		expect(onChange).toHaveBeenCalledOnce();
		expect(initial.onChange).not.toHaveBeenCalled();
	});

	test('renders with Ctrl+Enter and removes the editor on destroy', () => {
		const { editor, initial } = setup();
		editor.view.contentDOM.dispatchEvent(
			new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true })
		);
		expect(initial.onRender).toHaveBeenCalledOnce();
		editor.destroy();
		expect(document.querySelector('.cm-editor')).toBeNull();
	});
});
