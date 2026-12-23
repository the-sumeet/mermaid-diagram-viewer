import { expect, test } from '@playwright/test';

test('edits Mermaid, switches config tabs, renders, and adapts to dark mode', async ({
	page
}, testInfo) => {
	let errors: string[] = [];
	page.on('pageerror', (error) => {
		errors = [...errors, error.message];
	});
	await page.goto('/');
	const code = page.getByRole('textbox', { name: 'Mermaid diagram code' });
	await expect(code).toBeVisible();
	await code.fill('flowchart LR\n  A[EditorStart] --> B[EditorEnd]');
	await expect(page.locator('.cm-content .cm-line span').first()).toBeVisible();
	await expect(page.locator('svg').filter({ hasText: 'EditorStart' })).toBeVisible();
	await code.press('End');
	await code.press('Enter');
	await code.press('Tab');
	await code.press('C');
	await expect(code).toContainText('C');
	await code.press('ControlOrMeta+z');
	await expect(code).not.toContainText('\n  C');

	await page.getByRole('tab', { name: 'Config', exact: true }).click();
	const config = page.getByRole('textbox', { name: 'Mermaid JSON configuration' });
	await config.fill('{"theme":"forest"}');
	await page.getByRole('tab', { name: 'Code', exact: true }).click();
	await expect(code).toContainText('EditorStart');
	await page.getByRole('tab', { name: 'Config', exact: true }).click();
	await expect(config).toContainText('forest');

	await page.getByRole('tab', { name: 'Code', exact: true }).click();
	const lightColor = await code.evaluate((element) => getComputedStyle(element).color);
	await page.getByTitle('Switch to dark mode').click();
	await expect(page.locator('html')).toHaveClass(/dark/);
	await expect
		.poll(() => code.evaluate((element) => getComputedStyle(element).color))
		.not.toBe(lightColor);
	await code.press('ControlOrMeta+Enter');
	await expect(page.locator('svg').filter({ hasText: 'EditorEnd' })).toBeVisible();
	await code.press('ControlOrMeta+f');
	await expect(page.locator('.cm-search')).toBeVisible();
	await code.press('Escape');
	await page.screenshot({ path: testInfo.outputPath('editor-desktop.png') });
	await page.setViewportSize({ width: 390, height: 844 });
	await page.getByRole('button', { name: 'Toggle Sidebar', exact: true }).first().click();
	await expect(page.locator('.cm-editor')).toBeVisible();
	await page.screenshot({ path: testInfo.outputPath('editor-mobile.png') });
	expect(errors).toEqual([]);
});

test('loads an external diagram and remounts after presentation mode', async ({ page }) => {
	await page.goto('/');
	const code = page.getByRole('textbox', { name: 'Mermaid diagram code' });
	await code.fill('sequenceDiagram\n  Alice->>Bob: CodeMirror works');
	await expect(page.locator('svg').filter({ hasText: 'CodeMirror works' })).toBeVisible();
	const url = page.url();
	await page.reload();
	await expect(code).toContainText('CodeMirror works');
	await code.press('ControlOrMeta+Shift+f');
	await expect(code).not.toBeVisible();
	await page.keyboard.press('Escape');
	await expect(code).toContainText('CodeMirror works');
	expect(page.url()).toBe(url);
});
