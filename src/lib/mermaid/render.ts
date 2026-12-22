import { resolveMermaidConfig } from './themes';

export type RenderResult = { ok: true; svg: string } | { ok: false; error: string };

export interface BoxRect {
	x: number;
	y: number;
	width: number;
	height: number;
}

const FONT_READY_TIMEOUT_MS = 800;
const LABEL_PADDING_X = 20;
const LABEL_PADDING_Y = 10;

let renderCounter = 0;

/** Expand a centered rect to cover text dimensions plus padding, preserving its center. */
export function expandRectForText(
	rect: BoxRect,
	textSize: { width: number; height: number },
	padX = LABEL_PADDING_X,
	padY = LABEL_PADDING_Y
): BoxRect {
	const targetWidth = Math.max(rect.width, Math.ceil(textSize.width + padX));
	const targetHeight = Math.max(rect.height, Math.ceil(textSize.height + padY));
	const centerX = rect.x + rect.width / 2;
	const centerY = rect.y + rect.height / 2;
	return {
		x: Number((centerX - targetWidth / 2).toFixed(2)),
		y: Number((centerY - targetHeight / 2).toFixed(2)),
		width: Number(targetWidth.toFixed(2)),
		height: Number(targetHeight.toFixed(2))
	};
}

/** Expand an SVG viewBox if any adjusted label rect extends past its current bounds. */
export function expandViewBoxToFit(viewBox: BoxRect, bounds: BoxRect[]): BoxRect {
	let minX = viewBox.x;
	let minY = viewBox.y;
	let maxX = viewBox.x + viewBox.width;
	let maxY = viewBox.y + viewBox.height;

	for (const box of bounds) {
		minX = Math.min(minX, box.x - 4);
		minY = Math.min(minY, box.y - 4);
		maxX = Math.max(maxX, box.x + box.width + 4);
		maxY = Math.max(maxY, box.y + box.height + 4);
	}

	return {
		x: Number(minX.toFixed(2)),
		y: Number(minY.toFixed(2)),
		width: Number((maxX - minX).toFixed(2)),
		height: Number((maxY - minY).toFixed(2))
	};
}

function waitForFontsReady(): Promise<void> {
	if (typeof document === 'undefined' || !('fonts' in document)) {
		return Promise.resolve();
	}
	return Promise.race([
		document.fonts.ready.then(() => undefined),
		new Promise<void>((resolve) => setTimeout(resolve, FONT_READY_TIMEOUT_MS))
	]);
}

function parseRectAttributes(rectEl: SVGRectElement): BoxRect | null {
	const x = Number.parseFloat(rectEl.getAttribute('x') ?? '');
	const y = Number.parseFloat(rectEl.getAttribute('y') ?? '');
	const width = Number.parseFloat(rectEl.getAttribute('width') ?? '');
	const height = Number.parseFloat(rectEl.getAttribute('height') ?? '');
	if (![x, y, width, height].every(Number.isFinite) || width <= 0 || height <= 0) {
		return null;
	}
	return { x, y, width, height };
}

function fitGroupRectToText(
	group: Element,
	rectEl: SVGRectElement,
	textEl: SVGTextElement,
	expandedViewBoxBounds: BoxRect[]
) {
	if (typeof textEl.getBBox !== 'function') return;
	const textBox = textEl.getBBox();
	const currentRect = parseRectAttributes(rectEl);
	if (!currentRect || textBox.width <= 0) return;

	const nextRect = expandRectForText(currentRect, textBox);
	if (nextRect.width === currentRect.width && nextRect.height === currentRect.height) return;

	rectEl.setAttribute('x', String(nextRect.x));
	rectEl.setAttribute('y', String(nextRect.y));
	rectEl.setAttribute('width', String(nextRect.width));
	rectEl.setAttribute('height', String(nextRect.height));

	const transform = group.getAttribute('transform') ?? '';
	const translateMatch = /translate\(\s*([-\d.]+)\s*[,\s]\s*([-\d.]+)\s*\)/.exec(transform);
	const offsetX = translateMatch ? Number.parseFloat(translateMatch[1]) : 0;
	const offsetY = translateMatch ? Number.parseFloat(translateMatch[2]) : 0;
	if (Number.isFinite(offsetX) && Number.isFinite(offsetY)) {
		expandedViewBoxBounds.push({
			x: nextRect.x + offsetX,
			y: nextRect.y + offsetY,
			width: nextRect.width,
			height: nextRect.height
		});
	}
}

/** Measure rendered SVG labels in the live DOM and expand enclosing rects if text overflows. */
export function fitSvgLabelBoxes(svgMarkup: string): string {
	if (typeof document === 'undefined' || !document.body) {
		return svgMarkup;
	}

	const host = document.createElement('div');
	host.setAttribute('aria-hidden', 'true');
	host.style.cssText =
		'position:fixed;left:-99999px;top:-99999px;visibility:hidden;pointer-events:none;';
	host.innerHTML = svgMarkup;
	document.body.appendChild(host);

	try {
		const svgEl = host.querySelector('svg');
		if (!svgEl) return svgMarkup;

		const expandedBounds: BoxRect[] = [];

		for (const group of svgEl.querySelectorAll('g.edgeLabel')) {
			const rectEl = group.querySelector<SVGRectElement>(':scope > rect');
			const textEl = group.querySelector<SVGTextElement>(':scope > text');
			if (rectEl && textEl) {
				fitGroupRectToText(group, rectEl, textEl, expandedBounds);
			}
		}

		for (const group of svgEl.querySelectorAll('g.node')) {
			const rectEl = group.querySelector<SVGRectElement>(':scope > rect');
			const textEl = group.querySelector<SVGTextElement>(':scope > text');
			if (rectEl && textEl) {
				fitGroupRectToText(group, rectEl, textEl, expandedBounds);
			}
		}

		if (expandedBounds.length > 0) {
			const rawViewBox = (svgEl.getAttribute('viewBox') ?? '')
				.trim()
				.split(/[\s,]+/)
				.map(Number.parseFloat);
			if (rawViewBox.length === 4 && rawViewBox.every(Number.isFinite)) {
				const nextViewBox = expandViewBoxToFit(
					{
						x: rawViewBox[0],
						y: rawViewBox[1],
						width: rawViewBox[2],
						height: rawViewBox[3]
					},
					expandedBounds
				);
				svgEl.setAttribute(
					'viewBox',
					`${nextViewBox.x} ${nextViewBox.y} ${nextViewBox.width} ${nextViewBox.height}`
				);
				if (svgEl.style.maxWidth) {
					svgEl.style.maxWidth = `${nextViewBox.width}px`;
				}
			}
		}

		return svgEl.outerHTML;
	} finally {
		host.remove();
	}
}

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
		await waitForFontsReady();
		const { default: mermaid } = await import('mermaid');
		mermaid.initialize({
			startOnLoad: false,
			securityLevel: 'strict',
			...resolvedConfig.config
		});

		const renderId = `mermaid-diagram-viewer-${++renderCounter}`;
		const { svg } = await mermaid.render(renderId, trimmedCode);
		return { ok: true, svg: fitSvgLabelBoxes(svg) };
	} catch (err) {
		const message = err instanceof Error ? err.message : String(err);
		return { ok: false, error: cleanMermaidError(message) };
	}
}

function cleanMermaidError(message: string): string {
	return message.replace(/\s+at\s+\S+.*$/gm, '').trim() || 'Syntax error in Mermaid diagram';
}
