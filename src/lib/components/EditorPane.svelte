<script lang="ts">
	import { AlertCircle, Play } from '@lucide/svelte';
	import CodeMirrorEditor from './CodeMirrorEditor.svelte';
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
		isDarkUi: boolean;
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
		isDarkUi,
		onCodeChange,
		onConfigChange,
		onEditorModeChange,
		onAutoSyncChange,
		onManualRender
	}: Props = $props();

	const activeValue = $derived(editorMode === 'code' ? code : configJson);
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
		<CodeMirrorEditor
			value={activeValue}
			mode={editorMode}
			isDark={isDarkUi}
			onChange={editorMode === 'code' ? onCodeChange : onConfigChange}
			onRender={onManualRender}
		/>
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
