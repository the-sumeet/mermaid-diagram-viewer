# Capability Map: mermaid-diagram-viewer

| Module id  | Responsibility                                                                                                                                                | Depends on |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| url-codec  | Mermaid Live-compatible URL hash encode/decode (`#pako:` & `#base64:`) + state schema                                                                         | —          |
| viewer-app | Static SvelteKit app: split editor/preview, themes & `themeVariables`, pan/zoom & presentation mode, SVG/PNG/WebP/clipboard export, local history & templates | url-codec  |
| link-skill | Companion `SKILL.md` + link-generator script for encoding plan architecture Mermaid diagrams into `mermaid-diagram-viewer` URLs                               | url-codec  |

Build order: `url-codec` → `viewer-app`, `link-skill`
