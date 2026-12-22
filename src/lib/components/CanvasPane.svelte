<script lang="ts">
	import {
		Maximize2,
		Minimize2,
		PanelLeft,
		RotateCcw,
		Scan,
		ZoomIn,
		ZoomOut
	} from '@lucide/svelte';
	import { Button } from '#lib/components/ui/button/index.js';

	interface Props {
		svgMarkup: string;
		isViewerOnly: boolean;
		canvasBackground: string | null;
		onExitViewerOnly: () => void;
	}

	let { svgMarkup, isViewerOnly, canvasBackground, onExitViewerOnly }: Props = $props();

	let containerEl = $state<HTMLElement | null>(null);
	let scale = $state(1);
	let panX = $state(0);
	let panY = $state(0);
	let isDragging = $state(false);
	let dragStartX = $state(0);
	let dragStartY = $state(0);
	let isFullscreen = $state(false);
	let hasUserAdjustedView = $state(false);

	const MIN_ZOOM = 0.15;
	const MAX_ZOOM = 5;

	function clampZoom(next: number): number {
		return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(next.toFixed(2))));
	}

	export function resetView() {
		hasUserAdjustedView = true;
		scale = 1;
		panX = 0;
		panY = 0;
	}

	function zoomBy(delta: number) {
		hasUserAdjustedView = true;
		scale = clampZoom(scale + delta);
	}

	function fitToViewport(maxAutoScale = 2) {
		if (!containerEl) return;
		const svgEl = containerEl.querySelector('svg');
		if (!svgEl) return;

		const containerRect = containerEl.getBoundingClientRect();
		const svgRect = svgEl.getBoundingClientRect();
		const unscaledWidth = svgRect.width / scale;
		const unscaledHeight = svgRect.height / scale;
		if (unscaledWidth <= 0 || unscaledHeight <= 0) return;

		const padding = 48;
		const targetScale = Math.min(
			(containerRect.width - padding) / unscaledWidth,
			(containerRect.height - padding) / unscaledHeight,
			maxAutoScale
		);
		scale = clampZoom(targetScale);
		panX = 0;
		panY = 0;
	}

	function handleWheel(event: WheelEvent) {
		event.preventDefault();
		hasUserAdjustedView = true;
		const factor = event.deltaY < 0 ? 0.12 : -0.12;
		scale = clampZoom(scale + factor);
	}

	function handlePointerDown(event: PointerEvent) {
		if (event.button !== 0) return;
		isDragging = true;
		hasUserAdjustedView = true;
		dragStartX = event.clientX - panX;
		dragStartY = event.clientY - panY;
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
	}

	function handlePointerMove(event: PointerEvent) {
		if (!isDragging) return;
		panX = event.clientX - dragStartX;
		panY = event.clientY - dragStartY;
	}

	function handlePointerUp(event: PointerEvent) {
		if (!isDragging) return;
		isDragging = false;
		(event.currentTarget as HTMLElement).releasePointerCapture(event.pointerId);
	}

	async function toggleFullscreen() {
		if (!containerEl) return;
		if (!document.fullscreenElement) {
			await containerEl.requestFullscreen();
			isFullscreen = true;
		} else {
			await document.exitFullscreen();
			isFullscreen = false;
		}
	}

	$effect(() => {
		if (!svgMarkup || hasUserAdjustedView) return;
		const frame = requestAnimationFrame(() => {
			fitToViewport(1);
		});
		return () => cancelAnimationFrame(frame);
	});

	$effect(() => {
		function onFullscreenChange() {
			isFullscreen = Boolean(document.fullscreenElement);
		}
		document.addEventListener('fullscreenchange', onFullscreenChange);
		return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
	});
</script>

<section
	bind:this={containerEl}
	class="relative flex h-full min-h-0 w-full flex-1 items-center justify-center overflow-hidden select-none {!canvasBackground
		? 'bg-muted/20'
		: ''}"
	style:background-color={canvasBackground ?? undefined}
>
	<!-- Subtle dot grid when using default transparent canvas -->
	{#if !canvasBackground}
		<div
			aria-hidden="true"
			class="pointer-events-none absolute inset-0 [background-image:radial-gradient(var(--border)_1px,transparent_1px)] [background-size:16px_16px] opacity-40"
		></div>
	{/if}

	<!-- Interactive Pan/Zoom Surface -->
	<div
		role="region"
		aria-label="Diagram canvas"
		onwheel={handleWheel}
		onpointerdown={handlePointerDown}
		onpointermove={handlePointerMove}
		onpointerup={handlePointerUp}
		onpointercancel={handlePointerUp}
		class="flex h-full w-full items-center justify-center overflow-hidden {isDragging
			? 'cursor-grabbing'
			: 'cursor-grab'}"
	>
		{#if svgMarkup}
			<div
				class="pointer-events-none origin-center transition-transform duration-75 ease-out [&>svg]:max-w-none"
				style:transform={`translate(${panX}px, ${panY}px) scale(${scale})`}
			>
				<!-- eslint-disable-next-line svelte/no-at-html-tags -->
				{@html svgMarkup}
			</div>
		{:else}
			<p class="text-sm text-muted-foreground">Write Mermaid syntax to render a diagram.</p>
		{/if}
	</div>

	<!-- Floating Controls -->
	<div
		class="absolute right-3 bottom-3 flex items-center gap-1 rounded-lg border bg-background/90 p-1 shadow-sm backdrop-blur-sm"
	>
		{#if isViewerOnly}
			<Button variant="ghost" size="sm" class="h-7 gap-1 px-2 text-xs" onclick={onExitViewerOnly}>
				<PanelLeft class="size-3.5" />
				Editor
			</Button>
			<div class="mx-0.5 h-4 w-px bg-border"></div>
		{/if}

		<Button
			variant="ghost"
			size="icon"
			class="size-7"
			onclick={() => zoomBy(-0.2)}
			title="Zoom out"
		>
			<ZoomOut class="size-3.5" />
		</Button>
		<button
			type="button"
			onclick={resetView}
			class="min-w-12 px-1.5 text-center font-mono text-xs text-muted-foreground hover:text-foreground"
			title="Reset zoom to 100%"
		>
			{Math.round(scale * 100)}%
		</button>
		<Button variant="ghost" size="icon" class="size-7" onclick={() => zoomBy(0.2)} title="Zoom in">
			<ZoomIn class="size-3.5" />
		</Button>
		<Button
			variant="ghost"
			size="icon"
			class="size-7"
			onclick={() => {
				hasUserAdjustedView = true;
				fitToViewport(2);
			}}
			title="Fit to screen"
		>
			<Scan class="size-3.5" />
		</Button>
		<Button variant="ghost" size="icon" class="size-7" onclick={resetView} title="Reset position">
			<RotateCcw class="size-3.5" />
		</Button>
		<Button
			variant="ghost"
			size="icon"
			class="size-7"
			onclick={toggleFullscreen}
			title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
		>
			{#if isFullscreen}
				<Minimize2 class="size-3.5" />
			{:else}
				<Maximize2 class="size-3.5" />
			{/if}
		</Button>
	</div>
</section>
