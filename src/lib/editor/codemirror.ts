import { basicSetup } from 'codemirror';
import { indentWithTab } from '@codemirror/commands';
import { json } from '@codemirror/lang-json';
import { indentUnit } from '@codemirror/language';
import { Compartment, EditorState, Prec } from '@codemirror/state';
import { EditorView, keymap, placeholder } from '@codemirror/view';
import { mermaidLanguage } from '@mermaid-js/language-service-codemirror';
import { editorTheme } from './theme.js';

export interface CodeEditorOptions {
	value: string;
	mode: 'code' | 'config';
	isDark: boolean;
	onChange: (value: string) => void;
	onRender: () => void;
}

export function createCodeEditor(parent: HTMLElement, initialOptions: CodeEditorOptions) {
	let options = initialOptions;
	let isExternalUpdate = false;
	const theme = new Compartment();
	let states: Partial<Record<CodeEditorOptions['mode'], EditorState>> = {};

	function createState() {
		return EditorState.create({
			doc: options.value,
			extensions: [
				basicSetup,
				options.mode === 'code' ? mermaidLanguage() : json(),
				indentUnit.of('  '),
				EditorState.tabSize.of(2),
				EditorView.lineWrapping,
				theme.of(editorTheme(options.isDark)),
				placeholder(
					options.mode === 'code'
						? 'flowchart TD\n  A[Start] --> B[End]'
						: '{\n  "theme": "default"\n}'
				),
				EditorView.contentAttributes.of({
					'aria-label':
						options.mode === 'code' ? 'Mermaid diagram code' : 'Mermaid JSON configuration',
					spellcheck: 'false',
					autocapitalize: 'off'
				}),
				Prec.highest(
					keymap.of([
						{
							key: 'Mod-Enter',
							run: () => {
								options.onRender();
								return true;
							}
						},
						indentWithTab
					])
				),
				EditorView.updateListener.of((update) => {
					if (update.docChanged && !isExternalUpdate) options.onChange(update.state.doc.toString());
				})
			]
		});
	}

	const view = new EditorView({ parent, state: createState() });

	// Preserve a distinct document, selection, and undo history for each tab.
	function update(nextOptions: CodeEditorOptions) {
		const previousOptions = options;
		options = nextOptions;
		isExternalUpdate = true;
		try {
			if (previousOptions.mode !== options.mode) {
				states = { ...states, [previousOptions.mode]: view.state };
				view.setState(states[options.mode] ?? createState());
			}
			if (view.state.doc.toString() !== options.value) {
				// A template/history/hash load replaces the document, not a user's edit.
				view.setState(createState());
			}
			if (previousOptions.isDark !== options.isDark || previousOptions.mode !== options.mode) {
				view.dispatch({ effects: theme.reconfigure(editorTheme(options.isDark)) });
			}
		} finally {
			isExternalUpdate = false;
		}
	}

	return { view, update, destroy: () => view.destroy() };
}
