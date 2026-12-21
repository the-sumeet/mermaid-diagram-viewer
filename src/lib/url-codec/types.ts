/** Supported URL hash payload formats, matching Mermaid Live conventions. */
export type EncodeFormat = 'pako' | 'base64';

/** Serializable diagram state stored in the URL hash. */
export interface DiagramState {
	code: string;
	mermaid: string;
	autoSync?: boolean;
	updateDiagram?: boolean;
	rough?: boolean;
	panZoom?: boolean;
	pan?: { x: number; y: number };
	zoom?: number;
	editorMode?: 'code' | 'config';
}

/** Discriminated result returned by `decodeState`. */
export type DecodeResult =
	{ ok: true; state: DiagramState; format: EncodeFormat } | { ok: false; error: string };

export const DEFAULT_MERMAID_CONFIG = '{"theme":"default"}';

export const DEFAULT_DIAGRAM_STATE: DiagramState = {
	code: 'flowchart TD\n  A[Start] --> B[End]',
	mermaid: DEFAULT_MERMAID_CONFIG,
	autoSync: true,
	updateDiagram: true,
	panZoom: true,
	editorMode: 'code'
};
