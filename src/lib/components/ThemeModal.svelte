<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import {
		DEFAULT_THEME_VARIABLES,
		MERMAID_THEMES,
		parseMermaidConfig,
		type MermaidThemeId,
		type MermaidThemeVariables
	} from '#lib/mermaid/themes.js';

	interface Props {
		open: boolean;
		configJson: string;
		canvasBackground: string | null;
		onOpenChange: (open: boolean) => void;
		onSelectTheme: (theme: MermaidThemeId) => void;
		onApplyVariables: (variables: Partial<MermaidThemeVariables>) => void;
		onCanvasBackgroundChange: (bg: string | null) => void;
	}

	let {
		open,
		configJson,
		canvasBackground,
		onOpenChange,
		onSelectTheme,
		onApplyVariables,
		onCanvasBackgroundChange
	}: Props = $props();

	const parsed = $derived(parseMermaidConfig(configJson));
	const currentTheme = $derived<MermaidThemeId>(
		parsed.ok && parsed.config.theme ? parsed.config.theme : 'default'
	);
	const currentVars = $derived<MermaidThemeVariables>(
		parsed.ok && parsed.config.themeVariables ? parsed.config.themeVariables : {}
	);

	function getVar(key: keyof Required<MermaidThemeVariables>): string {
		return currentVars[key] ?? DEFAULT_THEME_VARIABLES[key];
	}

	function updateVar(key: keyof MermaidThemeVariables, value: string) {
		onApplyVariables({ [key]: value });
	}
</script>

<Dialog.Root {open} {onOpenChange}>
	<Dialog.Content class="max-w-lg">
		<Dialog.Header>
			<Dialog.Title>Theme & Appearance</Dialog.Title>
			<Dialog.Description>
				Choose a Mermaid preset or customize node, line, and canvas colors.
			</Dialog.Description>
		</Dialog.Header>

		<div class="space-y-5 py-2">
			<div class="space-y-2">
				<Label class="text-xs font-medium text-muted-foreground uppercase">Preset Theme</Label>
				<div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
					{#each MERMAID_THEMES as theme (theme.id)}
						<Button
							variant={currentTheme === theme.id ? 'default' : 'outline'}
							size="sm"
							class="justify-start"
							onclick={() => onSelectTheme(theme.id)}
						>
							{theme.label}
						</Button>
					{/each}
				</div>
			</div>

			<div class="space-y-3">
				<Label class="text-xs font-medium text-muted-foreground uppercase">
					Custom Theme Variables (auto-switches to Base)
				</Label>
				<div class="grid grid-cols-2 gap-3">
					<div class="flex items-center justify-between gap-2 rounded-md border px-2.5 py-1.5">
						<Label for="var-primary" class="text-xs">Primary Fill</Label>
						<input
							id="var-primary"
							type="color"
							value={getVar('primaryColor')}
							oninput={(e) => updateVar('primaryColor', e.currentTarget.value)}
							class="h-6 w-8 cursor-pointer rounded border-0 bg-transparent"
						/>
					</div>

					<div class="flex items-center justify-between gap-2 rounded-md border px-2.5 py-1.5">
						<Label for="var-border" class="text-xs">Border Color</Label>
						<input
							id="var-border"
							type="color"
							value={getVar('primaryBorderColor')}
							oninput={(e) => updateVar('primaryBorderColor', e.currentTarget.value)}
							class="h-6 w-8 cursor-pointer rounded border-0 bg-transparent"
						/>
					</div>

					<div class="flex items-center justify-between gap-2 rounded-md border px-2.5 py-1.5">
						<Label for="var-text" class="text-xs">Text Color</Label>
						<input
							id="var-text"
							type="color"
							value={getVar('primaryTextColor')}
							oninput={(e) => updateVar('primaryTextColor', e.currentTarget.value)}
							class="h-6 w-8 cursor-pointer rounded border-0 bg-transparent"
						/>
					</div>

					<div class="flex items-center justify-between gap-2 rounded-md border px-2.5 py-1.5">
						<Label for="var-line" class="text-xs">Line / Edge</Label>
						<input
							id="var-line"
							type="color"
							value={getVar('lineColor')}
							oninput={(e) => updateVar('lineColor', e.currentTarget.value)}
							class="h-6 w-8 cursor-pointer rounded border-0 bg-transparent"
						/>
					</div>
				</div>

				<div class="space-y-1.5">
					<Label for="var-font" class="text-xs">Font Family</Label>
					<Input
						id="var-font"
						value={getVar('fontFamily')}
						oninput={(e: Event & { currentTarget: HTMLInputElement }) =>
							updateVar('fontFamily', e.currentTarget.value)}
						class="h-8 text-xs"
					/>
				</div>
			</div>

			<div class="space-y-2">
				<Label class="text-xs font-medium text-muted-foreground uppercase">Canvas Background</Label>
				<div class="flex flex-wrap items-center gap-2">
					<Button
						variant={canvasBackground === null ? 'default' : 'outline'}
						size="sm"
						onclick={() => onCanvasBackgroundChange(null)}
					>
						Grid (Default)
					</Button>
					<Button
						variant={canvasBackground === '#ffffff' ? 'default' : 'outline'}
						size="sm"
						onclick={() => onCanvasBackgroundChange('#ffffff')}
					>
						White
					</Button>
					<Button
						variant={canvasBackground === '#09090b' ? 'default' : 'outline'}
						size="sm"
						onclick={() => onCanvasBackgroundChange('#09090b')}
					>
						Dark
					</Button>
					<input
						type="color"
						aria-label="Custom canvas background"
						value={canvasBackground ?? '#ffffff'}
						oninput={(e) => onCanvasBackgroundChange(e.currentTarget.value)}
						class="h-8 w-9 cursor-pointer rounded border bg-transparent p-0.5"
					/>
				</div>
			</div>
		</div>

		<Dialog.Footer>
			<Button onclick={() => onOpenChange(false)}>Done</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
