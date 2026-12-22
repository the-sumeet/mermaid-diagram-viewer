<script lang="ts">
	import { onMount } from 'svelte';
	import CanvasPane from '#lib/components/CanvasPane.svelte';
	import EditorPane from '#lib/components/EditorPane.svelte';
	import ExportModal from '#lib/components/ExportModal.svelte';
	import HistoryDrawer from '#lib/components/HistoryDrawer.svelte';
	import Toolbar from '#lib/components/Toolbar.svelte';
	import * as Sidebar from '#lib/components/ui/sidebar/index.js';
	import { copyText } from '#lib/export/export.js';
	import {
		addHistoryEntry,
		deriveDiagramTitle,
		loadHistory,
		removeHistoryEntry,
		saveHistory,
		togglePinEntry,
		type HistoryEntry
	} from '#lib/history/store.js';
	import { renderMermaidDiagram } from '#lib/mermaid/render.js';
	import type { DiagramTemplate } from '#lib/mermaid/templates.js';
	import {
		buildDiagramUrl,
		decodeState,
		DEFAULT_DIAGRAM_STATE,
		encodeState,
		type DiagramState
	} from '#lib/url-codec/index.js';

	let code = $state(DEFAULT_DIAGRAM_STATE.code);
	let configJson = $state(DEFAULT_DIAGRAM_STATE.mermaid);
	let editorMode = $state<'code' | 'config'>('code');
	let autoSync = $state(true);

	let svgMarkup = $state('');
	let errorMessage = $state<string | null>(null);
	let isRendering = $state(false);
	let isInitialized = $state(false);

	let isSidebarOpen = $state(true);
	let isViewerOnly = $state(false);
	let isDarkUi = $state(false);

	let isExportModalOpen = $state(false);
	let isHistoryOpen = $state(false);
	let historyEntries = $state<HistoryEntry[]>([]);

	const diagramTitle = $derived(deriveDiagramTitle(code));

	const currentState = $derived<DiagramState>({
		code,
		mermaid: configJson,
		autoSync,
		updateDiagram: true,
		panZoom: true,
		editorMode
	});

	const shareUrl = $derived.by(() => {
		const base = typeof window !== 'undefined' ? window.location.href : 'https://diagrams.local/';
		return buildDiagramUrl(base, currentState);
	});

	async function runRender(targetCode = code, targetConfig = configJson, dark = isDarkUi) {
		isRendering = true;
		const result = await renderMermaidDiagram(targetCode, targetConfig, dark);
		isRendering = false;
		if (result.ok) {
			svgMarkup = result.svg;
			errorMessage = null;
		} else {
			errorMessage = result.error;
		}
	}

	function syncUrlHash(state: DiagramState) {
		if (typeof window === 'undefined') return;
		const nextHash = encodeState(state);
		if (window.location.hash !== nextHash) {
			window.history.replaceState(null, '', nextHash);
		}
	}

	function loadFromHash(hash: string) {
		if (!hash || hash === '#') return;
		const decoded = decodeState(hash);
		if (!decoded.ok) {
			errorMessage = `Invalid URL diagram state: ${decoded.error}`;
			return;
		}
		code = decoded.state.code;
		configJson = decoded.state.mermaid;
		autoSync = decoded.state.autoSync ?? true;
		editorMode = decoded.state.editorMode ?? 'code';
	}

	function saveToHistory(pinned = false) {
		const entry: HistoryEntry = {
			id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
			title: diagramTitle,
			code,
			mermaid: configJson,
			updatedAt: Date.now(),
			pinned
		};
		historyEntries = addHistoryEntry(historyEntries, entry);
		saveHistory(historyEntries);
	}

	onMount(() => {
		const savedDark = window.localStorage.getItem('plan-diagram-viewer:dark-ui') === 'true';
		isDarkUi = savedDark;
		document.documentElement.classList.toggle('dark', savedDark);

		historyEntries = loadHistory();
		loadFromHash(window.location.hash);
		isInitialized = true;
		void runRender(code, configJson, savedDark);

		const onHashChange = () => {
			loadFromHash(window.location.hash);
			void runRender();
		};
		const onKeyDown = (event: KeyboardEvent) => {
			if ((event.metaKey || event.ctrlKey) && event.shiftKey && event.key.toLowerCase() === 'f') {
				event.preventDefault();
				isViewerOnly = !isViewerOnly;
			} else if (event.key === 'Escape' && isViewerOnly && !isExportModalOpen) {
				isViewerOnly = false;
			}
		};

		const onFontsDone = () => {
			void runRender();
		};

		window.addEventListener('hashchange', onHashChange);
		window.addEventListener('keydown', onKeyDown);
		document.fonts?.addEventListener('loadingdone', onFontsDone);
		return () => {
			window.removeEventListener('hashchange', onHashChange);
			window.removeEventListener('keydown', onKeyDown);
			document.fonts?.removeEventListener('loadingdone', onFontsDone);
		};
	});

	$effect(() => {
		if (!isInitialized) return;
		const snapshot = currentState;
		const dark = isDarkUi;
		syncUrlHash(snapshot);

		if (!autoSync) return;
		const timer = setTimeout(() => {
			void runRender(snapshot.code, snapshot.mermaid, dark);
		}, 220);
		return () => clearTimeout(timer);
	});

	function handleToggleDarkUi() {
		isDarkUi = !isDarkUi;
		document.documentElement.classList.toggle('dark', isDarkUi);
		window.localStorage.setItem('plan-diagram-viewer:dark-ui', String(isDarkUi));
		void runRender(code, configJson, isDarkUi);
	}

	function handleSelectTemplate(template: DiagramTemplate) {
		code = template.code;
		editorMode = 'code';
		void runRender(template.code, configJson, isDarkUi);
	}

	function handleSelectHistoryEntry(entry: HistoryEntry) {
		code = entry.code;
		configJson = entry.mermaid;
		void runRender(entry.code, entry.mermaid, isDarkUi);
	}

	function handleTogglePin(id: string) {
		historyEntries = togglePinEntry(historyEntries, id);
		saveHistory(historyEntries);
	}

	function handleRemoveHistory(id: string) {
		historyEntries = removeHistoryEntry(historyEntries, id);
		saveHistory(historyEntries);
	}
</script>

<Sidebar.Provider
	bind:open={isSidebarOpen}
	style="--sidebar-width: 24rem; --sidebar-width-mobile: 22rem;"
	class="h-dvh min-h-0 w-screen overflow-hidden bg-background text-foreground"
>
	{#if !isViewerOnly}
		<Sidebar.Root collapsible="offcanvas">
			<Sidebar.Content class="h-full overflow-hidden p-0">
				<EditorPane
					{code}
					{configJson}
					{editorMode}
					{autoSync}
					{errorMessage}
					{isRendering}
					onCodeChange={(next: string) => {
						code = next;
					}}
					onConfigChange={(next: string) => {
						configJson = next;
					}}
					onEditorModeChange={(mode: 'code' | 'config') => {
						editorMode = mode;
					}}
					onAutoSyncChange={(enabled: boolean) => {
						autoSync = enabled;
					}}
					onManualRender={() => {
						void runRender();
						saveToHistory(false);
					}}
				/>
			</Sidebar.Content>
			<Sidebar.Rail />
		</Sidebar.Root>
	{/if}

	<Sidebar.Inset class="flex h-dvh min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
		{#if !isViewerOnly}
			<Toolbar
				{diagramTitle}
				{isViewerOnly}
				{isDarkUi}
				onToggleViewerOnly={() => (isViewerOnly = !isViewerOnly)}
				onToggleDarkUi={handleToggleDarkUi}
				onSelectTemplate={handleSelectTemplate}
				onOpenExportModal={() => (isExportModalOpen = true)}
				onOpenHistory={() => (isHistoryOpen = true)}
				onCopyShareUrl={() => copyText(shareUrl)}
			/>
		{/if}

		<div class="flex min-h-0 min-w-0 flex-1">
			<CanvasPane
				{svgMarkup}
				{isViewerOnly}
				canvasBackground={null}
				onExitViewerOnly={() => (isViewerOnly = false)}
			/>
		</div>
	</Sidebar.Inset>
</Sidebar.Provider>

<ExportModal
	open={isExportModalOpen}
	{svgMarkup}
	{diagramTitle}
	{shareUrl}
	onOpenChange={(open: boolean) => {
		isExportModalOpen = open;
	}}
/>

<HistoryDrawer
	open={isHistoryOpen}
	entries={historyEntries}
	onOpenChange={(open: boolean) => {
		isHistoryOpen = open;
	}}
	onSaveCurrent={() => saveToHistory(true)}
	onSelectEntry={handleSelectHistoryEntry}
	onTogglePin={handleTogglePin}
	onRemoveEntry={handleRemoveHistory}
/>
