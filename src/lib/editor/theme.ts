import { EditorView } from '@codemirror/view';
import { editorHighlighting } from './highlighting.js';

// https://codemirror.net/examples/styling/
export function editorTheme(isDark: boolean) {
	return [
		EditorView.theme(
			{
				'&': {
					height: '100%',
					color: 'var(--foreground)',
					backgroundColor: 'var(--sidebar)',
					fontSize: '12px'
				},
				'&.cm-focused': { outline: 'none' },
				'.cm-scroller': {
					overflow: 'auto',
					fontFamily: 'var(--font-mono, monospace)',
					lineHeight: '24px'
				},
				'.cm-content': { padding: '12px 0', caretColor: 'var(--foreground)' },
				'.cm-line': { padding: '0 12px' },
				'.cm-gutters': {
					backgroundColor: 'var(--sidebar)',
					color: 'var(--muted-foreground)',
					borderRight: '1px solid var(--sidebar-border)'
				},
				'.cm-gutterElement': { padding: '0 8px' },
				'.cm-activeLine, .cm-activeLineGutter': {
					backgroundColor: 'color-mix(in srgb, var(--muted) 45%, transparent)'
				},
				'&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': {
					backgroundColor: 'color-mix(in srgb, var(--primary) 25%, transparent)'
				},
				'.cm-cursor': { borderLeftColor: 'var(--foreground)' },
				'.cm-panels, .cm-tooltip': {
					backgroundColor: 'var(--popover)',
					color: 'var(--popover-foreground)',
					borderColor: 'var(--border)'
				},
				'.cm-search input, .cm-search button': {
					color: 'var(--foreground)',
					backgroundColor: 'var(--background)'
				},
				'.cm-placeholder': { color: 'var(--muted-foreground)' }
			},
			{ dark: isDark }
		),
		editorHighlighting(isDark)
	];
}
