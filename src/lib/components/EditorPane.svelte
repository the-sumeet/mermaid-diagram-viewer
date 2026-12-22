<script lang="ts">
	import { AlertCircle, Play } from '@lucide/svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { Switch } from '#lib/components/ui/switch/index.js';
	import * as Tabs from '#lib/components/ui/tabs/index.js';

	interface Props {
		code: string;
		configJson: string;
		editorMode: 'code' | 'config';
		autoSync: boolean;
		errorMessage: string | null;
		isRendering: boolean;
		onCodeChange: (nextCode: string) => void;
		onConfigChange: (nextConfig: string) => void;
		onEditorModeChange: (mode: 'code' | 'config') => void;
		onAutoSyncChange: (enabled: boolean) => void;
		onManualRender: () => void;
	}

	let {
		code,
		configJson,
		editorMode,
		autoSync,
		errorMessage,
		isRendering,
		onCodeChange,
		onConfigChange,
		onEditorModeChange,
		onAutoSyncChange,
		onManualRender
	}: Props = $props();

	let lineNumbersEl = $state<HTMLDivElement | null>(null);
	let textareaEl = $state<HTMLTextAreaElement | null>(null);

	const activeValue = $derived(editorMode === 'code' ? code : configJson);
	const lineCount = $derived(Math.max(1, activeValue.split('\n').length));

	function syncScroll() {
		if (lineNumbersEl && textareaEl) {
			lineNumbersEl.scrollTop = textareaEl.scrollTop;
		}
	}

	function handleInput(event: Event) {
		const target = event.currentTarget as HTMLTextAreaElement;
		if (editorMode === 'code') {
			onCodeChange(target.value);
		} else {
			onConfigChange(target.value);
		}
	}

	function handleKeydown(event: KeyboardEvent) {
		if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
			event.preventDefault();
			onManualRender();
			return;
		}
		if (event.key === 'Tab') {
			event.preventDefault();
			const target = event.currentTarget as HTMLTextAreaElement;
			const start = target.selectionStart;
			const end = target.selectionEnd;
			const next = `${target.value.slice(0, start)}  ${target.value.slice(end)}`;
			if (editorMode === 'code') {
				onCodeChange(next);
			} else {
				onConfigChange(next);
			}
			requestAnimationFrame(() => {
				if (textareaEl) {
					textareaEl.selectionStart = start + 2;
					textareaEl.selectionEnd = start + 2;
				}
			});
		}
	}
</script>

<section class="flex h-full min-h-0 min-w-0 flex-col bg-sidebar text-sidebar-foreground">
	<div
		class="flex flex-wrap items-center justify-between gap-2 border-b border-sidebar-border px-3 py-2"
	>
		<Tabs.Root
			value={editorMode}
			onValueChange={(value: string) => {
				if (value === 'code' || value === 'config') {
					onEditorModeChange(value);
				}
			}}
		>
			<Tabs.List class="h-8">
				<Tabs.Trigger value="code" class="px-2.5 text-xs whitespace-nowrap">Code</Tabs.Trigger>
				<Tabs.Trigger value="config" class="px-2.5 text-xs whitespace-nowrap">Config</Tabs.Trigger>
			</Tabs.List>
		</Tabs.Root>

		<div class="flex shrink-0 items-center gap-2.5">
			<div class="flex items-center gap-1.5">
				<Switch
					id="auto-sync-switch"
					checked={autoSync}
					onCheckedChange={(checked: boolean) => onAutoSyncChange(checked)}
				/>
				<Label
					for="auto-sync-switch"
					class="cursor-pointer text-xs whitespace-nowrap text-muted-foreground"
				>
					Auto-sync
				</Label>
			</div>

			<Button
				variant="secondary"
				size="sm"
				class="h-7 shrink-0 gap-1 px-2 text-xs whitespace-nowrap"
				onclick={onManualRender}
				disabled={isRendering}
				title="Render diagram (Cmd/Ctrl + Enter)"
			>
				<Play class="size-3.5" />
				Render
			</Button>
		</div>
	</div>

	<div class="relative flex min-h-0 flex-1 overflow-hidden">
		<div
			bind:this={lineNumbersEl}
			aria-hidden="true"
			class="w-10 shrink-0 overflow-hidden border-r border-sidebar-border bg-muted/30 py-3 pr-2 text-right font-mono text-xs leading-6 text-muted-foreground select-none"
		>
			{#each Array.from({ length: lineCount }, (_, i) => i + 1) as num (num)}
				<div>{num}</div>
			{/each}
		</div>

		<textarea
			bind:this={textareaEl}
			value={activeValue}
			oninput={handleInput}
			onscroll={syncScroll}
			onkeydown={handleKeydown}
			spellcheck="false"
			autocapitalize="off"
			autocomplete="off"
			aria-label={editorMode === 'code' ? 'Mermaid diagram code' : 'Mermaid JSON configuration'}
			class="h-full min-w-0 flex-1 resize-none bg-transparent p-3 font-mono text-xs leading-6 text-foreground outline-none"
			placeholder={editorMode === 'code'
				? 'flowchart TD\n  A[Start] --> B[End]'
				: '{\n  "theme": "default"\n}'}></textarea>
	</div>

	{#if errorMessage}
		<div
			role="alert"
			class="flex items-start gap-2 border-t border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
		>
			<AlertCircle class="mt-0.5 size-4 shrink-0" />
			<pre class="max-h-24 overflow-auto font-mono whitespace-pre-wrap">{errorMessage}</pre>
		</div>
	{/if}
</section>
