# UX AI Studio

An AI-powered web app that generates images, videos, and audio for design workflows. Works standalone in the browser or as a Figma plugin for direct canvas insertion.

## Tech Stack

| Layer | Technology | Role |
|-------|-----------|------|
| **Framework** | [Nuxt 4](https://nuxt.com) | Full-stack web framework (SSR, API routes, auto-imports) |
| **UI** | [Nuxt UI](https://ui.nuxt.com) | Component library and styling |
| **AI UX** | [Vercel AI SDK](https://sdk.vercel.ai/) | Streaming responses, chat UI hooks, and AI-friendly frontend primitives |
| **Agent Orchestration** | [LangChain](https://docs.langchain.com/oss/javascript/langchain/overview) / [LangGraph](https://docs.langchain.com/oss/javascript/langgraph/overview) | Agentic workflows with stateful, graph-based execution |
| **AI Provider** | [Google Gemini](https://ai.google.dev/) | Primary model provider for image, video, and speech generation |
| **Plugin** | [Figma Plugin API](https://www.figma.com/plugin-docs/) | Direct canvas manipulation from the web app |

## How It Works

The Nuxt app can be used in two ways:

- **Standalone** — Access directly in the browser to generate AI content
- **Figma Plugin** — The app loads as an iframe inside Figma, enabling direct insertion of generated content into the canvas

```
[Browser]      → Nuxt App → Gemini API → Download/Preview
[Figma Plugin] → Nuxt App → Gemini API → Nuxt App → Plugin API → Canvas
```

## Features

- **Image Generation** — Generate images from text prompts using Gemini
- **Video Generation** — Generate videos using Veo model
- **Text-to-Speech** — Generate audio from text
- **Figma Integration** — Insert generated media directly into the canvas
- **Dynamic Code Execution** — AI-generated code can manipulate Figma designs

## Setup

### Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [pnpm](https://pnpm.io/) 10+
- [Figma Desktop](https://www.figma.com/downloads/)
- A [Google Gemini API key](https://aistudio.google.com/apikey)

### Installation

```bash
pnpm install
```

Create a `.env` file:

```
GEMINI_API_KEY=your-gemini-api-key
NUXT_PUBLIC_SITE_URL=http://localhost:3000
```

### Development

```bash
# Start the Nuxt dev server
pnpm dev

# Build the Figma plugin (run once, and after changing NUXT_PUBLIC_SITE_URL)
pnpm build:plugin
```

Then load the plugin in Figma Desktop:

1. Plugins > Development > Import plugin from manifest
2. Select `plugin/manifest.json`

### Production

```bash
pnpm build
```

## Project Structure

```
app/                     # Nuxt app (pages, components, composables)
  composables/
    useFigma.ts          # Figma plugin API client
server/api/              # API routes (Gemini AI integration)
plugin/
  src/                   # Plugin source
    code.ts              # Entry point (message router)
    utils.ts             # Shared utilities
    commands/             # Command handlers (nodes, media)
  dist/                  # Built plugin bundle
  manifest.json          # Figma plugin config
scripts/
  build-plugin.js        # esbuild script for plugin
```
