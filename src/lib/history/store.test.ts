import { describe, expect, test } from 'vitest';
import {
	addHistoryEntry,
	deriveDiagramTitle,
	loadHistory,
	removeHistoryEntry,
	saveHistory,
	togglePinEntry,
	type HistoryEntry,
	type StorageLike
} from './store';

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike {
	const map = new Map<string, string>(Object.entries(initial));
	return {
		getItem: (key) => map.get(key) ?? null,
		setItem: (key, value) => {
			map.set(key, value);
		}
	};
}

describe('history store', () => {
	const baseEntry: HistoryEntry = {
		id: '1',
		title: 'System Architecture',
		code: 'flowchart LR\n  A --> B',
		mermaid: '{"theme":"default"}',
		updatedAt: 1000,
		pinned: false
	};

	test('deriveDiagramTitle extracts title directive or diagram type', () => {
		expect(deriveDiagramTitle('---\ntitle: Payment Flow\n---\nflowchart TD\n  A-->B')).toBe(
			'Payment Flow'
		);
		expect(deriveDiagramTitle('sequenceDiagram\n  title Auth Sequence\n  A->>B: Hi')).toBe(
			'Auth Sequence'
		);
		expect(deriveDiagramTitle('flowchart TD\n  A --> B')).toBe('Flowchart Diagram');
	});

	test('addHistoryEntry prepends new entry without mutating input array', () => {
		const initial: readonly HistoryEntry[] = [baseEntry];
		const second: HistoryEntry = {
			...baseEntry,
			id: '2',
			code: 'sequenceDiagram\n  A->>B: Hello',
			updatedAt: 2000
		};

		const next = addHistoryEntry(initial, second, 2);
		expect(initial).toHaveLength(1);
		expect(next.map((e) => e.id)).toEqual(['2', '1']);
	});

	test('addHistoryEntry deduplicates identical code + mermaid config', () => {
		const duplicate: HistoryEntry = {
			...baseEntry,
			id: '2',
			updatedAt: 3000
		};
		const next = addHistoryEntry([baseEntry], duplicate);
		expect(next).toHaveLength(1);
		expect(next[0].updatedAt).toBe(3000);
	});

	test('togglePinEntry and removeHistoryEntry return new arrays', () => {
		const pinned = togglePinEntry([baseEntry], '1');
		expect(pinned[0].pinned).toBe(true);
		expect(baseEntry.pinned).toBe(false);

		const removed = removeHistoryEntry(pinned, '1');
		expect(removed).toEqual([]);
	});

	test('loadHistory and saveHistory handle valid and corrupt storage safely', () => {
		const storage = createMemoryStorage();
		saveHistory([baseEntry], storage);
		expect(loadHistory(storage)).toEqual([baseEntry]);

		const corrupt = createMemoryStorage({ 'plan-diagram-viewer:history': '{bad-json' });
		expect(loadHistory(corrupt)).toEqual([]);
	});
});
