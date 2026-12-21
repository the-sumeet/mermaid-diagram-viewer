export interface HistoryEntry {
	id: string;
	title: string;
	code: string;
	mermaid: string;
	updatedAt: number;
	pinned: boolean;
}

export interface StorageLike {
	getItem(key: string): string | null;
	setItem(key: string, value: string): void;
}

const HISTORY_STORAGE_KEY = 'plan-diagram-viewer:history';

export function deriveDiagramTitle(code: string): string {
	const lines = code
		.split('\n')
		.map((line) => line.trim())
		.filter((line) => line.length > 0 && !line.startsWith('%%') && line !== '---');

	for (const line of lines) {
		const titleMatch = line.match(/^title\s*:?\s+(.+)$/i);
		if (titleMatch) {
			return titleMatch[1].trim();
		}
	}

	const firstLine = lines[0]?.toLowerCase() ?? '';
	if (firstLine.startsWith('flowchart') || firstLine.startsWith('graph'))
		return 'Flowchart Diagram';
	if (firstLine.startsWith('sequencediagram')) return 'Sequence Diagram';
	if (firstLine.startsWith('c4')) return 'C4 Architecture';
	if (firstLine.startsWith('erdiagram')) return 'ER Diagram';
	if (firstLine.startsWith('statediagram')) return 'State Diagram';
	if (firstLine.startsWith('classdiagram')) return 'Class Diagram';
	if (firstLine.startsWith('gantt')) return 'Gantt Chart';
	return 'Untitled Diagram';
}

export function addHistoryEntry(
	entries: readonly HistoryEntry[],
	entry: HistoryEntry,
	maxEntries = 30
): HistoryEntry[] {
	const existing = entries.find(
		(item) => item.id === entry.id || (item.code === entry.code && item.mermaid === entry.mermaid)
	);
	const mergedEntry: HistoryEntry = existing
		? { ...entry, pinned: existing.pinned || entry.pinned }
		: entry;

	const remaining = entries.filter(
		(item) => item.id !== entry.id && !(item.code === entry.code && item.mermaid === entry.mermaid)
	);

	const combined = [mergedEntry, ...remaining];
	const pinned = combined.filter((item) => item.pinned);
	const unpinned = combined
		.filter((item) => !item.pinned)
		.slice(0, Math.max(0, maxEntries - pinned.length));
	return [...pinned, ...unpinned].sort(
		(a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt
	);
}

export function togglePinEntry(entries: readonly HistoryEntry[], id: string): HistoryEntry[] {
	return entries.map((item) => (item.id === id ? { ...item, pinned: !item.pinned } : item));
}

export function removeHistoryEntry(entries: readonly HistoryEntry[], id: string): HistoryEntry[] {
	return entries.filter((item) => item.id !== id);
}

export function loadHistory(storage: StorageLike | undefined = defaultStorage()): HistoryEntry[] {
	if (!storage) return [];
	try {
		const raw = storage.getItem(HISTORY_STORAGE_KEY);
		if (!raw) return [];
		const parsed: unknown = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];
		return parsed.filter(isValidHistoryEntry);
	} catch {
		return [];
	}
}

export function saveHistory(
	entries: readonly HistoryEntry[],
	storage: StorageLike | undefined = defaultStorage()
): void {
	if (!storage) return;
	try {
		storage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(entries));
	} catch {
		// Ignore quota errors cleanly
	}
}

function defaultStorage(): StorageLike | undefined {
	return typeof window !== 'undefined' ? window.localStorage : undefined;
}

function isValidHistoryEntry(value: unknown): value is HistoryEntry {
	if (typeof value !== 'object' || value === null) return false;
	const item = value as Record<string, unknown>;
	return (
		typeof item.id === 'string' &&
		typeof item.title === 'string' &&
		typeof item.code === 'string' &&
		typeof item.mermaid === 'string' &&
		typeof item.updatedAt === 'number' &&
		typeof item.pinned === 'boolean'
	);
}
