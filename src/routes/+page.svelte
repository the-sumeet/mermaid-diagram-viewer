<script lang="ts">
	import { onMount } from 'svelte';
	import CanvasPane from '#lib/components/CanvasPane.svelte';
	import EditorPane from '#lib/components/EditorPane.svelte';
	import ExportModal from '#lib/components/ExportModal.svelte';
	import HistoryDrawer from '#lib/components/HistoryDrawer.svelte';
	import ThemeModal from '#lib/components/ThemeModal.svelte';
	import Toolbar from '#lib/components/Toolbar.svelte';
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
		parseMermaidConfig,
		updateThemePreset,
		updateThemeVariables,
		type MermaidThemeId,
		type MermaidThemeVariables
	} from '#lib/mermaid/themes.js';
	import { applyAppTheme, loadAppThemePrefs, saveAppThemePrefs } from '#lib/theme/app-theme.js';
	import type { AppThemeId } from '#lib/theme/tweakcn-presets.js';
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

	let isViewerOnly = $state(false);
	let isDarkUi = $state(false);
	let appThemeId = $state<AppThemeId>('default');
	let canvasBackground = $state<string | null>(null);

	let isThemeModalOpen = $state(false);
	let isExportModalOpen = $state(false);
	let isHistoryOpen = $state(false);
	let historyEntries = $state<HistoryEntry[]>([]);

	let splitPercent = $state(40);
	let isResizingSplit = $state(false);

	const diagramTitle = $derived(deriveDiagramTitle(code));

	const activeTheme = $derived.by<MermaidThemeId>(() => {
		const parsed = parseMermaidConfig(configJson);
		return parsed.ok && parsed.config.theme ? parsed.config.theme : 'default';
	});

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

	async function runRender(targetCode = code, targetConfig = configJson) {
		isRendering = true;
		const result = await renderMermaidDiagram(targetCode, targetConfig);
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
		const themePrefs = loadAppThemePrefs();
		appThemeId = themePrefs.themeId;
		isDarkUi = themePrefs.isDark;
		applyAppTheme(appThemeId, isDarkUi);

		historyEntries = loadHistory();
		loadFromHash(window.location.hash);
		isInitialized = true;
		void runRender();

		const onHashChange = () => {
			loadFromHash(window.location.hash);
			void runRender();
		};
		const onKeyDown = (event: KeyboardEvent) => {
			if ((event.metaKey || event.ctrlKey) && event.shiftKey && event.key.toLowerCase() === 'f') {
				event.preventDefault();
				isViewerOnly = !isViewerOnly;
			} else if (
				event.key === 'Escape' &&
				isViewerOnly &&
				!isThemeModalOpen &&
				!isExportModalOpen
			) {
				isViewerOnly = false;
			}
		};

		window.addEventListener('hashchange', onHashChange);
		window.addEventListener('keydown', onKeyDown);
		return () => {
			window.removeEventListener('hashchange', onHashChange);
			window.removeEventListener('keydown', onKeyDown);
		};
	});

	$effect(() => {
		if (!isInitialized) return;
		const snapshot = currentState;
		syncUrlHash(snapshot);

		if (!autoSync) return;
		const timer = setTimeout(() => {
			void runRender(snapshot.code, snapshot.mermaid);
		}, 220);
		return () => clearTimeout(timer);
	});

	function handleToggleDarkUi() {
		isDarkUi = !isDarkUi;
		applyAppTheme(appThemeId, isDarkUi);
		saveAppThemePrefs(appThemeId, isDarkUi);
	}

	function handleSelectAppTheme(nextThemeId: AppThemeId) {
		appThemeId = nextThemeId;
		applyAppTheme(appThemeId, isDarkUi);
		saveAppThemePrefs(appThemeId, isDarkUi);
	}

	function handleSelectTemplate(template: DiagramTemplate) {
		code = template.code;
		editorMode = 'code';
		void runRender(template.code, configJson);
	}

	function handleSelectTheme(theme: MermaidThemeId) {
		const nextConfig = updateThemePreset(configJson, theme);
		configJson = nextConfig;
		void runRender(code, nextConfig);
	}

	function handleApplyVariables(variables: Partial<MermaidThemeVariables>) {
		const nextConfig = updateThemeVariables(configJson, variables);
		configJson = nextConfig;
		void runRender(code, nextConfig);
	}

	function handleSelectHistoryEntry(entry: HistoryEntry) {
		code = entry.code;
		configJson = entry.mermaid;
		void runRender(entry.code, entry.mermaid);
	}

	function handleTogglePin(id: string) {
		historyEntries = togglePinEntry(historyEntries, id);
		saveHistory(historyEntries);
	}

	function handleRemoveHistory(id: string) {
		historyEntries = removeHistoryEntry(historyEntries, id);
		saveHistory(historyEntries);
	}

	function startSplitResize(event: PointerEvent) {
		isResizingSplit = true;
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
	}

	function moveSplitResize(event: PointerEvent) {
		if (!isResizingSplit) return;
		const percent = (event.clientX / window.innerWidth) * 100;
		splitPercent = Math.min(70, Math.max(22, percent));
	}

	function stopSplitResize(event: PointerEvent) {
		if (!isResizingSplit) return;
		isResizingSplit = false;
		(event.currentTarget as HTMLElement).releasePointerCapture(event.pointerId);
	}
</script>

<div class="flex h-dvh w-screen flex-col overflow-hidden bg-background text-foreground">
	{#if !isViewerOnly}
		<Toolbar
			{diagramTitle}
			{activeTheme}
			{isViewerOnly}
			{isDarkUi}
			onToggleViewerOnly={() => (isViewerOnly = !isViewerOnly)}
			onToggleDarkUi={handleToggleDarkUi}
			onSelectTemplate={handleSelectTemplate}
			onSelectTheme={handleSelectTheme}
			onOpenThemeModal={() => (isThemeModalOpen = true)}
			onOpenExportModal={() => (isExportModalOpen = true)}
			onOpenHistory={() => (isHistoryOpen = true)}
			onCopyShareUrl={() => copyText(shareUrl)}
		/>
	{/if}

	<main class="flex min-h-0 flex-1 flex-col md:flex-row">
		{#if !isViewerOnly}
			<div
				class="h-[44%] min-h-0 w-full shrink-0 border-b md:h-full md:border-r md:border-b-0"
				style:--split-width={`${splitPercent}%`}
			>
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
			</div>

			<div
				role="separator"
				aria-orientation="vertical"
				aria-label="Resize editor and preview"
				onpointerdown={startSplitResize}
				onpointermove={moveSplitResize}
				onpointerup={stopSplitResize}
				onpointercancel={stopSplitResize}
				class="hidden w-1.5 shrink-0 cursor-col-resize bg-transparent transition-colors hover:bg-primary/20 md:block"
			></div>
		{/if}

		<div class="flex min-h-0 flex-1">
			<CanvasPane
				{svgMarkup}
				{isViewerOnly}
				{canvasBackground}
				onExitViewerOnly={() => (isViewerOnly = false)}
			/>
		</div>
	</main>
</div>

<ThemeModal
	open={isThemeModalOpen}
	{appThemeId}
	{isDarkUi}
	{configJson}
	{canvasBackground}
	onOpenChange={(open: boolean) => {
		isThemeModalOpen = open;
	}}
	onSelectAppTheme={handleSelectAppTheme}
	onToggleDarkUi={handleToggleDarkUi}
	onSelectTheme={handleSelectTheme}
	onApplyVariables={handleApplyVariables}
	onCanvasBackgroundChange={(bg: string | null) => {
		canvasBackground = bg;
	}}
/>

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

<style>
	@media (min-width: 768px) {
		div[style*='--split-width'] {
			width: var(--split-width);
		}
	}
</style>
