import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags } from '@lezer/highlight';

const LIGHT_COLORS = {
	keyword: '#6f42c1',
	string: '#9a3412',
	number: '#075985',
	comment: '#52634b'
};
const DARK_COLORS = {
	keyword: '#c4a7ff',
	string: '#ffc799',
	number: '#8bd5ff',
	comment: '#a7b8a0'
};

export function editorHighlighting(isDark: boolean) {
	const colors = isDark ? DARK_COLORS : LIGHT_COLORS;
	return syntaxHighlighting(
		HighlightStyle.define([
			{ tag: [tags.keyword, tags.typeName, tags.heading], color: colors.keyword },
			{ tag: [tags.string, tags.labelName], color: colors.string },
			{ tag: [tags.number, tags.bool, tags.null], color: colors.number },
			{ tag: tags.comment, color: colors.comment, fontStyle: 'italic' },
			{
				tag: [tags.variableName, tags.name, tags.operator, tags.punctuation],
				color: 'var(--foreground)'
			}
		])
	);
}
