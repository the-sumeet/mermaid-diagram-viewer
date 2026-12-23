<script lang="ts">
	import { onMount } from 'svelte';
	import type { CodeEditorOptions, createCodeEditor } from '#lib/editor/codemirror.js';

	let { value, mode, isDark, onChange, onRender }: CodeEditorOptions = $props();
	let container: HTMLDivElement;
	let editor = $state.raw<ReturnType<typeof createCodeEditor> | null>(null);
	let initializationError = $state<string | null>(null);

	onMount(() => {
		let isDisposed = false;
		// Keep CodeMirror and Mermaid's language parsers out of the SSR bundle.
		void import('#lib/editor/codemirror.js')
			.then(({ createCodeEditor }) => {
				if (isDisposed) return;
				editor = createCodeEditor(container, { value, mode, isDark, onChange, onRender });
			})
			.catch((error: unknown) => {
				console.error('Failed to initialize CodeMirror editor', error);
				if (!isDisposed)
					initializationError = 'The code editor could not load. Please reload the page.';
			});
		return () => {
			isDisposed = true;
			editor?.destroy();
		};
	});

	$effect(() => {
		editor?.update({ value, mode, isDark, onChange, onRender });
	});
</script>

<div bind:this={container} class="h-full min-h-0 min-w-0 flex-1 overflow-hidden">
	{#if initializationError}
		<p role="alert" class="p-3 text-xs text-destructive">{initializationError}</p>
	{/if}
</div>
