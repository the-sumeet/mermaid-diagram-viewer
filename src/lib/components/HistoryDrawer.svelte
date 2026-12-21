<script lang="ts">
	import { BookmarkPlus, Pin, Trash2 } from '@lucide/svelte';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import * as Sheet from '#lib/components/ui/sheet/index.js';
	import type { HistoryEntry } from '#lib/history/store.js';

	interface Props {
		open: boolean;
		entries: readonly HistoryEntry[];
		onOpenChange: (open: boolean) => void;
		onSaveCurrent: () => void;
		onSelectEntry: (entry: HistoryEntry) => void;
		onTogglePin: (id: string) => void;
		onRemoveEntry: (id: string) => void;
	}

	let {
		open,
		entries,
		onOpenChange,
		onSaveCurrent,
		onSelectEntry,
		onTogglePin,
		onRemoveEntry
	}: Props = $props();

	let searchQuery = $state('');

	const filteredEntries = $derived.by(() => {
		const q = searchQuery.trim().toLowerCase();
		if (!q) return entries;
		return entries.filter(
			(item) => item.title.toLowerCase().includes(q) || item.code.toLowerCase().includes(q)
		);
	});

	function formatDate(timestamp: number): string {
		return new Date(timestamp).toLocaleString(undefined, {
			month: 'short',
			day: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		});
	}
</script>

<Sheet.Root {open} {onOpenChange}>
	<Sheet.Content side="right" class="flex w-full flex-col sm:max-w-md">
		<Sheet.Header>
			<Sheet.Title>Saved & Recent Diagrams</Sheet.Title>
			<Sheet.Description>
				Stored locally in your browser. Pin important architecture diagrams to keep them on top.
			</Sheet.Description>
		</Sheet.Header>

		<div class="flex items-center gap-2 py-3">
			<Input placeholder="Filter diagrams…" bind:value={searchQuery} class="h-8 text-sm" />
			<Button size="sm" class="shrink-0 gap-1.5" onclick={onSaveCurrent}>
				<BookmarkPlus class="size-4" />
				Save
			</Button>
		</div>

		<div class="flex-1 space-y-2 overflow-y-auto pr-1">
			{#if filteredEntries.length === 0}
				<p class="py-8 text-center text-sm text-muted-foreground">
					{entries.length === 0 ? 'No saved diagrams yet.' : 'No diagrams match your filter.'}
				</p>
			{:else}
				{#each filteredEntries as entry (entry.id)}
					<div
						class="group flex items-start justify-between gap-2 rounded-lg border bg-card p-3 transition-colors hover:bg-accent/40"
					>
						<button
							type="button"
							class="min-w-0 flex-1 text-left"
							onclick={() => {
								onSelectEntry(entry);
								onOpenChange(false);
							}}
						>
							<div class="flex items-center gap-2">
								<span class="truncate text-sm font-medium">{entry.title}</span>
								{#if entry.pinned}
									<Badge variant="secondary" class="px-1.5 py-0 text-[10px]">Pinned</Badge>
								{/if}
							</div>
							<p class="mt-0.5 truncate font-mono text-xs text-muted-foreground">
								{entry.code.split('\n')[0]}
							</p>
							<p class="mt-1 text-[11px] text-muted-foreground">{formatDate(entry.updatedAt)}</p>
						</button>

						<div class="flex shrink-0 items-center gap-1">
							<Button
								variant="ghost"
								size="icon"
								class="size-7"
								onclick={() => onTogglePin(entry.id)}
								title={entry.pinned ? 'Unpin' : 'Pin'}
							>
								<Pin class="size-3.5 {entry.pinned ? 'fill-current text-primary' : ''}" />
							</Button>
							<Button
								variant="ghost"
								size="icon"
								class="size-7 text-muted-foreground hover:text-destructive"
								onclick={() => onRemoveEntry(entry.id)}
								title="Delete"
							>
								<Trash2 class="size-3.5" />
							</Button>
						</div>
					</div>
				{/each}
			{/if}
		</div>
	</Sheet.Content>
</Sheet.Root>
