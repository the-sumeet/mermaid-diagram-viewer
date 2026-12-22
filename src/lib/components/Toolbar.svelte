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
	import * as Sidebar from '#lib/components/ui/sidebar/index.js';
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
	class="@container flex h-13 w-full min-w-0 shrink-0 items-center justify-between gap-2 border-b bg-background px-2.5 sm:px-3"
>
	<div class="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
		<Sidebar.Trigger class="size-8 shrink-0" title="Toggle editor sidebar (Cmd/Ctrl + B)" />
		<div
			class="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground"
		>
			PD
		</div>
		<span class="hidden min-w-0 truncate text-sm font-semibold tracking-tight @md:block">
			Plan Diagram Viewer
		</span>
		<Badge
			variant="secondary"
			class="hidden max-w-44 min-w-0 shrink truncate font-normal @[54rem]:inline-flex"
		>
			{diagramTitle}
		</Badge>
	</div>

	<div class="relative z-10 flex shrink-0 items-center gap-1 bg-background sm:gap-1.5">
		<DropdownMenu.Root>
			<DropdownMenu.Trigger>
				{#snippet child({ props })}
					<Button
						{...props}
						variant="ghost"
						size="sm"
						class="h-8 gap-1.5 px-2 whitespace-nowrap @xl:px-2.5"
						title="Templates"
					>
						<LayoutTemplate class="size-4 shrink-0" />
						<span class="hidden @xl:inline">Templates</span>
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
			class="h-8 gap-1.5 px-2 whitespace-nowrap @xl:px-2.5"
			onclick={onOpenHistory}
			title="Saved & Recent"
		>
			<History class="size-4 shrink-0" />
			<span class="hidden @2xl:inline">History</span>
		</Button>

		<Separator orientation="vertical" class="mx-0.5 h-5" />

		<Button
			variant={isViewerOnly ? 'secondary' : 'ghost'}
			size="sm"
			class="h-8 gap-1.5 px-2 whitespace-nowrap @xl:px-2.5"
			onclick={onToggleViewerOnly}
			title={isViewerOnly ? 'Show Toolbar & Editor' : 'Presentation Mode (Cmd/Ctrl+Shift+F)'}
		>
			{#if isViewerOnly}
				<PanelLeft class="size-4 shrink-0" />
				<span class="hidden @xl:inline">Edit</span>
			{:else}
				<Eye class="size-4 shrink-0" />
				<span class="hidden @xl:inline">Present</span>
			{/if}
		</Button>

		<Button
			variant="outline"
			size="sm"
			class="h-8 gap-1.5 px-2 whitespace-nowrap @lg:px-2.5"
			onclick={handleCopyUrl}
			title="Copy shareable link"
		>
			{#if copiedUrl}
				<Check class="size-4 shrink-0 text-emerald-500" />
				<span class="hidden @lg:inline">Copied</span>
			{:else}
				<Link2 class="size-4 shrink-0" />
				<span class="hidden @lg:inline">Share</span>
			{/if}
		</Button>

		<Button
			size="sm"
			class="h-8 gap-1.5 px-2 whitespace-nowrap @md:px-2.5"
			onclick={onOpenExportModal}
			title="Export SVG / PNG / WebP"
		>
			<Download class="size-4 shrink-0" />
			<span class="hidden @md:inline">Export</span>
		</Button>

		<Button
			variant="ghost"
			size="icon"
			class="size-8 shrink-0"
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
