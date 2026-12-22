import { describe, expect, test } from 'vitest';
import { expandRectForText, expandViewBoxToFit } from './render';

describe('mermaid label box expansion helpers', () => {
	test('expandRectForText widens overflowing label rect symmetrically', () => {
		const expanded = expandRectForText(
			{ x: 40, y: 77.5, width: 120, height: 26 },
			{ width: 180, height: 18 }
		);

		expect(expanded.width).toBe(200);
		expect(expanded.height).toBe(28);
		expect(expanded.x).toBe(0);
		expect(expanded.y).toBe(76.5);
	});

	test('expandRectForText preserves rect dimensions when text already fits', () => {
		const unchanged = expandRectForText(
			{ x: 8, y: 77.5, width: 220, height: 32 },
			{ width: 170, height: 18 }
		);

		expect(unchanged).toEqual({ x: 8, y: 77.5, width: 220, height: 32 });
	});

	test('expandViewBoxToFit expands viewBox only when labels extend outside bounds', () => {
		const expanded = expandViewBoxToFit({ x: 0, y: 0, width: 200, height: 160 }, [
			{ x: -12, y: 70, width: 224, height: 28 }
		]);

		expect(expanded).toEqual({ x: -16, y: 0, width: 232, height: 160 });
	});
});
