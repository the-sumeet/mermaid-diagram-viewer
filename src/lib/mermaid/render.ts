import { resolveMermaidConfig } from './themes';

export type RenderResult = { ok: true; svg: string } | { ok: false; error: string };

let renderCounter = 0;

export async function renderMermaidDiagram(
	code: string,
	configJson: string,
	isDarkUi = false
): Promise<RenderResult> {
	if (typeof window === 'undefined') {
		return { ok: false, error: 'Mermaid rendering is only available in the browser' };
	}

	const trimmedCode = code.trim();
	if (!trimmedCode) {
		return { ok: false, error: 'Diagram code is empty' };
	}

	const resolvedConfig = resolveMermaidConfig(configJson, isDarkUi);
	if (!resolvedConfig.ok) {
		return { ok: false, error: `Invalid Mermaid config JSON: ${resolvedConfig.error}` };
	}

	try {
		const { default: mermaid } = await import('mermaid');
		mermaid.initialize({
			startOnLoad: false,
			securityLevel: 'strict',
			...resolvedConfig.config
		});

		const renderId = `plan-diagram-${++renderCounter}`;
		const { svg } = await mermaid.render(renderId, trimmedCode);
		return { ok: true, svg };
	} catch (err) {
		const message = err instanceof Error ? err.message : String(err);
		return { ok: false, error: cleanMermaidError(message) };
	}
}

function cleanMermaidError(message: string): string {
	return message.replace(/\s+at\s+\S+.*$/gm, '').trim() || 'Syntax error in Mermaid diagram';
}
