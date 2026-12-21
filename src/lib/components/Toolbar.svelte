<script lang="ts">
	import {
		Check,
		Download,
		Eye,
		History,
		LayoutTemplate,
		Link2,
		Moon,
		PanelLeft,
		Sun
	} from '@lucide/svelte';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import { Separator } from '#lib/components/ui/separator/index.js';
	import { DIAGRAM_TEMPLATES, type DiagramTemplate } from '#lib/mermaid/templates.js';

	interface Props {
		diagramTitle: string;
		isViewerOnly: boolean;
		isDarkUi: boolean;
		onToggleViewerOnly: () => void;
		onToggleDarkUi: () => void;
		onSelectTemplate: (template: DiagramTemplate) => void;
		onOpenExportModal: () => void;
		onOpenHistory: () => void;
		onCopyShareUrl: () => Promise<void>;
	}

	let {
		diagramTitle,
		isViewerOnly,
		isDarkUi,
		onToggleViewerOnly,
		onToggleDarkUi,
		onSelectTemplate,
		onOpenExportModal,
		onOpenHistory,
		onCopyShareUrl
	}: Props = $props();

	let copiedUrl = $state(false);

	async function handleCopyUrl() {
		await onCopyShareUrl();
		copiedUrl = true;
		setTimeout(() => {
			copiedUrl = false;
		}, 1800);
	}
</script>

<header
	class="flex h-13 shrink-0 items-center justify-between gap-2 border-b bg-background px-3 sm:px-4"
>
	<div class="flex min-w-0 items-center gap-2.5">
		<div
			class="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground"
		>
			PD
		</div>
		<span class="hidden text-sm font-semibold tracking-tight sm:inline">Plan Diagram Viewer</span>
		<Badge variant="secondary" class="max-w-[180px] truncate font-normal">
			{diagramTitle}
		</Badge>
	</div>

	<div class="flex items-center gap-1.5">
		<DropdownMenu.Root>
			<DropdownMenu.Trigger>
				{#snippet child({ props })}
					<Button {...props} variant="ghost" size="sm" class="gap-1.5">
						<LayoutTemplate class="size-4" />
						<span class="hidden md:inline">Templates</span>
					</Button>
				{/snippet}
			</DropdownMenu.Trigger>
			<DropdownMenu.Content align="end" class="w-72">
				<DropdownMenu.Label>Architecture & Plan Templates</DropdownMenu.Label>
				<DropdownMenu.Separator />
				{#each DIAGRAM_TEMPLATES as template (template.id)}
					<DropdownMenu.Item onclick={() => onSelectTemplate(template)}>
						<div class="flex flex-col gap-0.5">
							<div class="flex items-center gap-2">
								<span class="font-medium">{template.title}</span>
								<Badge variant="outline" class="px-1.5 py-0 text-[10px]">
									{template.category}
								</Badge>
							</div>
							<span class="text-xs text-muted-foreground">{template.description}</span>
						</div>
					</DropdownMenu.Item>
				{/each}
			</DropdownMenu.Content>
		</DropdownMenu.Root>

		<Button
			variant="ghost"
			size="sm"
			class="gap-1.5"
			onclick={onOpenHistory}
			title="Saved & Recent"
		>
			<History class="size-4" />
			<span class="hidden lg:inline">History</span>
		</Button>

		<Separator orientation="vertical" class="mx-0.5 h-5" />

		<Button
			variant={isViewerOnly ? 'secondary' : 'ghost'}
			size="sm"
			class="gap-1.5"
			onclick={onToggleViewerOnly}
			title={isViewerOnly ? 'Show Editor (Split View)' : 'Viewer / Presentation Mode'}
		>
			{#if isViewerOnly}
				<PanelLeft class="size-4" />
				<span class="hidden sm:inline">Edit</span>
			{:else}
				<Eye class="size-4" />
				<span class="hidden sm:inline">Present</span>
			{/if}
		</Button>

		<Button variant="outline" size="sm" class="gap-1.5" onclick={handleCopyUrl}>
			{#if copiedUrl}
				<Check class="size-4 text-emerald-500" />
				<span class="hidden sm:inline">Copied</span>
			{:else}
				<Link2 class="size-4" />
				<span class="hidden sm:inline">Share</span>
			{/if}
		</Button>

		<Button size="sm" class="gap-1.5" onclick={onOpenExportModal}>
			<Download class="size-4" />
			<span class="hidden sm:inline">Export</span>
		</Button>

		<Button
			variant="ghost"
			size="icon"
			class="size-8"
			onclick={onToggleDarkUi}
			title={isDarkUi ? 'Switch to light mode' : 'Switch to dark mode'}
		>
			{#if isDarkUi}
				<Sun class="size-4" />
			{:else}
				<Moon class="size-4" />
			{/if}
		</Button>
	</div>
</header>
