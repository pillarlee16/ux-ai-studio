# CLAUDE.md

## Project Overview

Nuxt 4 app that integrates Google Gemini AI with Figma plugins to generate images, videos, and audio.

1. **Nuxt web app** — runs as iframe inside Figma plugin
2. **Figma plugin** (`plugin/src/`) — communicates with the web app via postMessage
3. **API endpoints** (`server/api/`) — interface with Google Gemini AI (all require `GEMINI_API_KEY`)

## Commands

```bash
pnpm install          # Install dependencies
pnpm dev              # Dev server (localhost:3000)
pnpm build            # Production build
pnpm build:plugin     # Build Figma plugin (required after env changes)
pnpm lint             # Linting
pnpm typecheck        # Type checking
```

## Environment

`.env` file:
```
GEMINI_API_KEY=your-gemini-api-key
NUXT_PUBLIC_SITE_URL=http://localhost:3000
```

After changing `NUXT_PUBLIC_SITE_URL`, run `pnpm build:plugin` to rebuild the plugin.

## Architecture

### Figma Plugin Communication

Hybrid model between Nuxt app (iframe) and Figma plugin:

1. **Predefined Commands** — `useFigma()` composable exposes: `getSelection()`, `createNode()`, `updateNode()`, `deleteNode()`, `getNodeById()`, `notify()`, `getCurrentPageName()`, `findNodesByType()`, `insertImage()`
2. **Dynamic Code Execution** — `figma.run((figma, params) => { ... })` evaluates code in plugin context. Cannot reference outer variables; pass data via params; return value must be JSON-serializable.

```
[Nuxt App] → useFigma() → postMessage → [plugin/src/code.ts] → Figma API → postMessage → [Nuxt App]
```

### Plugin Source Structure

```
plugin/
  src/
    code.ts              ← Entry point (UI init + message router + EVAL)
    utils.ts             ← Shared utilities (serializeNode, base64ToBytes)
    commands/
      nodes.ts           ← Node CRUD (getSelection, createNode, updateNode, deleteNode, etc.)
      media.ts           ← Media insertion (insertImage, insertVideo)
  dist/                  ← esbuild bundle output
  manifest.json          ← Plugin config
```

- Command handlers return results; sendResult/sendError is handled by the router in code.ts
- To add a new command: create handler in `commands/` → add case in code.ts switch

### Plugin Build

`scripts/build-plugin.js` uses esbuild to bundle `plugin/src/code.ts` → `plugin/dist/code.js`, injecting `SITE_URL` from env at build time.

### API Routes (`server/api/`)

- `generate-image.ts` — `gemini-2.5-flash-image` model
- `generate-video.ts` — `veo-3.1-fast-generate-preview` model (polling, up to 5 min timeout)
- `generate-video-mock.ts` — Mock endpoint for testing
- `generate-speech.ts` — Text-to-speech
- `generate-speech-video.ts` — Combined speech + video

### Key Files

- `app/composables/useFigma.ts` — FigmaAPI class (predefined commands + dynamic execution)
- `plugin/src/code.ts` — Plugin entry point (message router)
- `plugin/manifest.json` — Plugin config (network access, editor types)
- `nuxt.config.ts` — Nuxt config with runtime config for API keys

## Notes

- **pnpm** as package manager
- Nuxt 4 with auto-imports
- ESLint: no trailing commas, 1tbs brace style
- Nuxt UI (`@nuxt/ui`) for components
- Plugin supports both Figma and FigJam
