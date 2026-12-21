export type RasterFormat = 'png' | 'webp';

export interface RasterExportOptions {
	format: RasterFormat;
	scale: number;
	backgroundColor: string | null;
}

export function parseSvgDimensions(svgMarkup: string): { width: number; height: number } {
	const viewBoxMatch = svgMarkup.match(/viewBox=["']([^"']+)["']/i);
	if (viewBoxMatch) {
		const parts = viewBoxMatch[1]
			.trim()
			.split(/[\s,]+/)
			.map(Number);
		if (parts.length === 4 && Number.isFinite(parts[2]) && Number.isFinite(parts[3])) {
			if (parts[2] > 0 && parts[3] > 0) {
				return { width: Math.ceil(parts[2]), height: Math.ceil(parts[3]) };
			}
		}
	}

	const widthMatch = svgMarkup.match(/\bwidth=["'](\d+(?:\.\d+)?)(?:px)?["']/i);
	const heightMatch = svgMarkup.match(/\bheight=["'](\d+(?:\.\d+)?)(?:px)?["']/i);
	const width = widthMatch ? Math.ceil(Number(widthMatch[1])) : 1200;
	const height = heightMatch ? Math.ceil(Number(heightMatch[1])) : 800;

	return {
		width: width > 0 ? width : 1200,
		height: height > 0 ? height : 800
	};
}

export function sanitizeFilename(name: string, ext: string): string {
	const cleanExt = ext.replace(/^\./, '').toLowerCase();
	const withoutExt = name.trim().replace(new RegExp(`\\.${cleanExt}$`, 'i'), '');
	const slug = withoutExt
		.replace(/[^a-zA-Z0-9_-]+/g, '-')
		.replace(/-+/g, '-')
		.replace(/^-|-$/g, '');
	return `${slug || 'diagram'}.${cleanExt}`;
}

export function prepareSvgForExport(svgMarkup: string, backgroundColor: string | null): string {
	let output = svgMarkup.trim();
	if (!/\bxmlns=/.test(output)) {
		output = output.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
	}
	if (backgroundColor) {
		output = output.replace(/<svg([^>]*)>/i, (_match, attrs: string) => {
			if (/style=/i.test(attrs)) {
				const updatedAttrs = attrs.replace(
					/style=(["'])(.*?)\1/i,
					(_s, q: string, existing: string) =>
						`style=${q}background-color: ${backgroundColor}; ${existing}${q}`
				);
				return `<svg${updatedAttrs}>`;
			}
			return `<svg${attrs} style="background-color: ${backgroundColor};">`;
		});
	}
	return output;
}

export function buildMarkdownSnippet(title: string, url: string): string {
	const cleanTitle = title.trim() || 'Architecture';
	return `[View ${cleanTitle} Diagram](${url})`;
}

export async function svgToRasterBlob(
	svgMarkup: string,
	options: RasterExportOptions
): Promise<Blob> {
	const { width, height } = parseSvgDimensions(svgMarkup);
	const scale = Math.max(1, Math.min(4, options.scale));
	const preparedSvg = prepareSvgForExport(svgMarkup, null);
	const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(preparedSvg)}`;

	const image = await loadImage(dataUrl);
	const canvas = document.createElement('canvas');
	canvas.width = Math.round(width * scale);
	canvas.height = Math.round(height * scale);

	const ctx = canvas.getContext('2d');
	if (!ctx) {
		throw new Error('Canvas 2D context is unavailable');
	}

	if (options.backgroundColor) {
		ctx.fillStyle = options.backgroundColor;
		ctx.fillRect(0, 0, canvas.width, canvas.height);
	}
	ctx.scale(scale, scale);
	ctx.drawImage(image, 0, 0, width, height);

	const mimeType = options.format === 'webp' ? 'image/webp' : 'image/png';
	return new Promise<Blob>((resolve, reject) => {
		canvas.toBlob(
			(blob) => {
				if (blob) {
					resolve(blob);
				} else {
					reject(new Error(`Failed to encode ${options.format.toUpperCase()} image`));
				}
			},
			mimeType,
			0.95
		);
	});
}

function loadImage(src: string): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.onload = () => resolve(img);
		img.onerror = () => reject(new Error('Failed to load SVG into image for rasterization'));
		img.src = src;
	});
}

export function downloadBlob(blob: Blob, filename: string): void {
	const url = URL.createObjectURL(blob);
	const link = document.createElement('a');
	link.href = url;
	link.download = filename;
	document.body.appendChild(link);
	link.click();
	link.remove();
	URL.revokeObjectURL(url);
}

export async function copyText(text: string): Promise<void> {
	await navigator.clipboard.writeText(text);
}

export async function copyImageBlob(blob: Blob): Promise<void> {
	if (typeof ClipboardItem === 'undefined') {
		throw new Error('Clipboard image copy is not supported in this browser');
	}
	await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
}
