# Rift Lite: AI Dev Workflow Auditor

A **frontend-only** React + Vite + Tailwind SPA that audits your development workflow using AI. Paste prompts, generate specs, audit code — all powered by OpenRouter, persisted in localStorage.

## Tech Stack

| Layer       | Technology                        |
|-------------|-----------------------------------|
| Runtime     | React 18 (functional components)  |
| Build       | Vite                              |
| Styling     | Tailwind CSS                      |
| AI Provider | OpenRouter API (`/v1/chat/completions`) |
| Storage     | `localStorage` (no backend)       |
| Patterns    | OOP utilities, functional UI      |

## Project Structure

```
src/
├── App.jsx                  — Root component
├── main.jsx                 — Entry point
├── index.css                — Tailwind base + custom utilities
├── components/
│   ├── Layout.jsx           — Header, tabs, sidebar shell
│   ├── PromptTab.jsx        — Prompt optimization workflow
│   ├── SpecTab.jsx          — Spec generation workflow
│   ├── CodeTab.jsx          — Code auditing workflow
│   ├── ResultCard.jsx       — Reusable result display card
│   ├── HistorySidebar.jsx   — Collapsible history panel with restore
│   └── LoadingSkeleton.jsx  — Animated placeholder for loading states
├── utils/
│   ├── aiClient.js          — OOP OpenRouter API client (AIClient class)
│   ├── jsonParser.js        — Strict JSON parser (JSONParser class)
│   ├── storage.js           — localStorage manager (StorageManager class)
│   └── exportUtils.js       — Markdown export helper
└── tabs/                    — Legacy tab components (replaced by components/)
```

## Setup & Demo

### Prerequisites

- **Node.js 18+**
- **OpenRouter API key** — get one from [openrouter.ai](https://openrouter.ai)

### Install & Run

```bash
# 1. Install dependencies
npm install

# 2. Configure API key
cp .env.example .env
# Edit .env and set your key:
# VITE_OPENROUTER_KEY=sk-or-v1-your-key-here

# 3. Start dev server
npm run dev

# 4. Open http://localhost:5173
```

### Demo Steps (No API Key Required)

1. Open any tab (Prompt Optimizer, Spec Planner, or Code Auditor).
2. Click **"Use Demo Data"** to load hardcoded example results.
3. Inspect the rendered ResultCards — clarity scores, spec breakdowns, bug flags.
4. Click **"Export as Markdown"** to download the current result as a `.md` file.
5. Open the **History Sidebar** (clock icon button) to see saved entries grouped by tab.
6. Click any history entry to restore its input and output.
7. Click **"Clear All History"** to reset localStorage.

### With an API Key

1. Paste any prompt / code / feature idea into the textarea.
2. Click the primary action button (Optimize / Generate / Audit).
3. The app sends a request to OpenRouter, parses the strict JSON response, and renders structured results via ResultCard.
4. All entries auto-save to localStorage history.

## Features

- **Three independent tabs** — no cross-tab state leakage
- **OOP utility layer** — `AIClient`, `JSONParser`, `StorageManager` classes with single-responsibility methods
- **Loading skeletons** — animated placeholders during API calls
- **Error fallbacks** — shows raw AI text + retry button on parse/API failures
- **Demo data buttons** — every tab has a hardcoded fallback for offline demos
- **Markdown export** — downloads structured results as formatted `.md` files
- **History sidebar** — collapsible panel, grouped by tab, click-to-restore, clear-all option
- **Mobile responsive** — horizontal scroll tabs, slide-out sidebar with backdrop overlay
- **Zero backend** — everything runs in the browser

## Production Readiness Checklist

- [x] No backend dependencies
- [x] localStorage persistence (max 20 entries, FIFO)
- [x] Strict JSON parsing with fallback
- [x] Loading states, error states, empty states
- [x] Demo data for offline testing
- [x] Responsive layout (mobile + desktop)
- [x] Export to Markdown
- [x] History with restore functionality
- [ ] Vercel/Netlify deploy config (add `vercel.json` or `netlify.toml` as needed)