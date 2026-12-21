<script lang="ts">
	import { Check, Copy, Download } from '@lucide/svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import {
		buildMarkdownSnippet,
		copyImageBlob,
		copyText,
		downloadBlob,
		prepareSvgForExport,
		sanitizeFilename,
		svgToRasterBlob
	} from '#lib/export/export.js';

	interface Props {
		open: boolean;
		svgMarkup: string;
		diagramTitle: string;
		shareUrl: string;
		onOpenChange: (open: boolean) => void;
	}

	let { open, svgMarkup, diagramTitle, shareUrl, onOpenChange }: Props = $props();

	let format = $state<'svg' | 'png' | 'webp'>('png');
	let scale = $state<1 | 2 | 3 | 4>(2);
	let backgroundMode = $state<'transparent' | 'white' | 'dark' | 'custom'>('white');
	let customBg = $state('#ffffff');
	let filename = $state('architecture-diagram');
	let statusMessage = $state<string | null>(null);
	let errorMessage = $state<string | null>(null);
	let isExporting = $state(false);

	$effect(() => {
		if (open) {
			filename = diagramTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'diagram';
			statusMessage = null;
			errorMessage = null;
		}
	});

	const resolvedBg = $derived.by(() => {
		if (backgroundMode === 'transparent') return null;
		if (backgroundMode === 'white') return '#ffffff';
		if (backgroundMode === 'dark') return '#09090b';
		return customBg;
	});

	function showStatus(msg: string) {
		errorMessage = null;
		statusMessage = msg;
		setTimeout(() => {
			statusMessage = null;
		}, 2200);
	}

	async function handleDownload() {
		if (!svgMarkup) return;
		isExporting = true;
		errorMessage = null;
		try {
			const outName = sanitizeFilename(filename, format);
			if (format === 'svg') {
				const prepared = prepareSvgForExport(svgMarkup, resolvedBg);
				downloadBlob(new Blob([prepared], { type: 'image/svg+xml;charset=utf-8' }), outName);
			} else {
				const blob = await svgToRasterBlob(svgMarkup, {
					format,
					scale,
					backgroundColor: resolvedBg
				});
				downloadBlob(blob, outName);
			}
			showStatus(`Downloaded ${outName}`);
		} catch (err) {
			errorMessage = err instanceof Error ? err.message : 'Export failed';
		} finally {
			isExporting = false;
		}
	}

	async function handleCopySvg() {
		if (!svgMarkup) return;
		try {
			await copyText(prepareSvgForExport(svgMarkup, resolvedBg));
			showStatus('Copied SVG markup to clipboard');
		} catch (err) {
			errorMessage = err instanceof Error ? err.message : 'Copy SVG failed';
		}
	}

	async function handleCopyPng() {
		if (!svgMarkup) return;
		isExporting = true;
		errorMessage = null;
		try {
			const blob = await svgToRasterBlob(svgMarkup, {
				format: 'png',
				scale,
				backgroundColor: resolvedBg
			});
			await copyImageBlob(blob);
			showStatus(`Copied ${scale}x PNG to clipboard`);
		} catch (err) {
			errorMessage = err instanceof Error ? err.message : 'Copy PNG failed';
		} finally {
			isExporting = false;
		}
	}

	async function handleCopyMarkdown() {
		try {
			await copyText(buildMarkdownSnippet(diagramTitle, shareUrl));
			showStatus('Copied Markdown link snippet');
		} catch (err) {
			errorMessage = err instanceof Error ? err.message : 'Copy Markdown failed';
		}
	}
</script>

<Dialog.Root {open} {onOpenChange}>
	<Dialog.Content class="max-w-md">
		<Dialog.Header>
			<Dialog.Title>Export Diagram</Dialog.Title>
			<Dialog.Description>
				Download vector SVG or high-DPI PNG/WebP with custom background, or copy directly.
			</Dialog.Description>
		</Dialog.Header>

		<div class="space-y-4 py-2">
			<div class="space-y-1.5">
				<Label for="export-filename" class="text-xs">File name</Label>
				<Input id="export-filename" bind:value={filename} class="h-8 text-sm" />
			</div>

			<div class="space-y-1.5">
				<Label class="text-xs">Format</Label>
				<div class="grid grid-cols-3 gap-2">
					{#each ['svg', 'png', 'webp'] as const as fmt (fmt)}
						<Button
							variant={format === fmt ? 'default' : 'outline'}
							size="sm"
							onclick={() => (format = fmt)}
							class="uppercase"
						>
							{fmt}
						</Button>
					{/each}
				</div>
			</div>

			{#if format !== 'svg'}
				<div class="space-y-1.5">
					<Label class="text-xs">Resolution Scale</Label>
					<div class="grid grid-cols-4 gap-2">
						{#each [1, 2, 3, 4] as const as s (s)}
							<Button
								variant={scale === s ? 'default' : 'outline'}
								size="sm"
								onclick={() => (scale = s)}
							>
								{s}x
							</Button>
						{/each}
					</div>
				</div>
			{/if}

			<div class="space-y-1.5">
				<Label class="text-xs">Background</Label>
				<div class="flex flex-wrap items-center gap-2">
					<Button
						variant={backgroundMode === 'transparent' ? 'default' : 'outline'}
						size="sm"
						onclick={() => (backgroundMode = 'transparent')}
					>
						Transparent
					</Button>
					<Button
						variant={backgroundMode === 'white' ? 'default' : 'outline'}
						size="sm"
						onclick={() => (backgroundMode = 'white')}
					>
						White
					</Button>
					<Button
						variant={backgroundMode === 'dark' ? 'default' : 'outline'}
						size="sm"
						onclick={() => (backgroundMode = 'dark')}
					>
						Dark
					</Button>
					<input
						type="color"
						aria-label="Custom export background"
						value={customBg}
						oninput={(e) => {
							customBg = e.currentTarget.value;
							backgroundMode = 'custom';
						}}
						class="h-8 w-9 cursor-pointer rounded border bg-transparent p-0.5"
					/>
				</div>
			</div>

			<div class="grid grid-cols-3 gap-2 pt-1">
				<Button variant="outline" size="sm" class="gap-1.5 text-xs" onclick={handleCopySvg}>
					<Copy class="size-3.5" />
					Copy SVG
				</Button>
				<Button
					variant="outline"
					size="sm"
					class="gap-1.5 text-xs"
					onclick={handleCopyPng}
					disabled={isExporting}
				>
					<Copy class="size-3.5" />
					Copy PNG
				</Button>
				<Button variant="outline" size="sm" class="gap-1.5 text-xs" onclick={handleCopyMarkdown}>
					<Copy class="size-3.5" />
					Markdown
				</Button>
			</div>

			{#if statusMessage}
				<p class="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
					<Check class="size-3.5" />
					{statusMessage}
				</p>
			{/if}
			{#if errorMessage}
				<p class="text-xs text-destructive">{errorMessage}</p>
			{/if}
		</div>

		<Dialog.Footer>
			<Button variant="ghost" onclick={() => onOpenChange(false)}>Close</Button>
			<Button onclick={handleDownload} disabled={!svgMarkup || isExporting} class="gap-1.5">
				<Download class="size-4" />
				Download {format.toUpperCase()}
			</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
