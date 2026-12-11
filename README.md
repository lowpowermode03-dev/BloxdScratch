# BloxdScratch

A visual programming IDE for building **Bloxd.io** scripts, game mechanics, minigames, mods, and interactive experiences — without hand-writing JavaScript.

Drag blocks, connect them, create variables and functions, handle player events, and generate real **Bloxd.io World Code** you can paste into your world (press **F8**).

> Built as a real coding tool, not a chatbot. Every block connects, moves, edits, and compiles.

## Run it

It is a static site — no build step required.

```bash
npm start          # serves the app at http://localhost:5173
# or any static server, e.g.  python3 -m http.server 5173
```

Then open the URL and start building. Deploy the repo root to any static host (Vercel, Netlify, GitHub Pages) as-is.

## What's inside

- **Block workspace** (Blockly engine): drag-and-drop, snapping, zoom/pan, multi-category flyout, undo/redo, copy/paste, duplicate, delete, collapse.
- **Categories**: Events, Player, World, Logic, Loops, Variables, Math, Text, Functions, Timers, UI, Custom.
- **Events** compile to Bloxd callbacks: `onPlayerJoin`, `onPlayerChat`, `onPlayerClick`, `tick`, `onRespawnRequest`, `onPlayerChangeBlock`, `onClose`, etc.
- **Generator** that walks the workspace and emits correct, nested, indented Bloxd World Code with `let` declarations for local variables and `globalThis` for globals.
- **Code panel** (bottom): live generated JavaScript with syntax highlighting, copy / download `.js`, editable custom-code override, raw block-JSON view, and an **Errors & Warnings** tab.
- **Inspector** (right): block details, generated snippet, API status, and project stats (block count, variables, functions, event handlers, compatibility warnings).
- **Projects**: new / open / save / save-as / rename / delete / export-JSON / import-JSON / autosave / thumbnails (localStorage).
- **10 starter templates**: Welcome, Player Join System, Coin Economy, XP & Leveling, Custom Commands, Minigame, PvP, Parkour, Shop, Leaderboard.
- **Block search**, **variable manager**, **help / API reference**, **mobile layout**.

## Bloxd.io API honesty

BloxdScratch distinguishes confirmed APIs from unsupported functionality and **never invents methods**:

- **Confirmed** — documented Bloxd callbacks/API (e.g. `api.setPosition`, `api.giveItem`, `onPlayerJoin`).
- **Uncertain** — appears in community docs but not the official reference (verify before shipping).
- **Unsupported** — no documented API exists (e.g. player title, biome/time queries, explosions, entity spawning, timers). These generate a **stub + a compatibility warning** so you can replace them with your own code.
- **Custom** — BloxdScratch conventions built on verified APIs (player-specific variables via `globalThis.__pvars`).

Every unsupported/uncertain block is flagged in the Issues tab and on the block itself (warning bubble).

### Important Bloxd limits

- Code runs in a **QuickJS sandbox**: no `window`, no `setTimeout`/`setInterval`, no async. Write synchronous code.
- World Code (F8) registers callbacks; Code Blocks run on click and **cannot** register callbacks.
- Share state between contexts with `globalThis` — `let`/`const` inside a callback do not persist.
- `tick` runs ~20×/second; callbacks run once per event.
- World Code is limited to ~16,000 characters (the editor shows a live counter).

## Architecture

```
src/
  blocks/        block categories, JSON definitions, per-block JS generators, toolbox
  generator/     compiler: workspace -> Bloxd World Code + validation + stats
  engine/        Blockly workspace engine (inject, configure, serialize)
  projects/      storage (localStorage CRUD, thumbnails, import/export), templates
  ui/            code panel, inspector, modals, toasts
  data/          documented Bloxd API reference
  main.js        bootstrap + toolbar/keyboard wiring
vendor/          vendored Blockly UMD + media (so the app is self-contained)
```

The block engine, connection system, JavaScript generators, compiler, project storage, templates, and UI are separated as independent modules.
