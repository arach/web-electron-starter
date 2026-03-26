# Web Electron Starter

Brand-neutral starter for apps that use one React codebase for:

- the public web app
- the Electron desktop app

The point of this repo is simple: keep product logic in one renderer, and keep desktop-specific behavior behind a narrow bridge.

## What You Get

- Vite + React renderer
- Express production server with SSR wrapper
- Electron shell with `main` and `preload`
- a typed `window.appDesktop` bridge
- a macOS packaging script
- a layout that scales from a simple website to a serious desktop companion app

## What You Do Not Get

- branding
- auth
- background workers
- local AI/runtime integration
- Fab baked in by default

Those belong in the product that consumes the starter.

## Repo Shape

```text
src/
  app.tsx                Shared app UI
  entry-client.tsx       Browser/Electron renderer entry
  entry-server.tsx       SSR entry
  lib/desktop.ts         Runtime detection + desktop helpers
  lib/electron.ts        Typed Electron bridge access

electron/
  main.ts                Electron lifecycle, window, local server boot
  preload.ts             Safe renderer bridge

server/
  index.ts               Production web server

scripts/
  package-macos-app.mjs  Simple macOS bundle assembler
```

## Core Architecture Rule

Keep the boundary clean:

- `src/*` owns product behavior and shared UI
- `electron/*` owns desktop lifecycle and native integration
- `server/*` owns the production web host

Do not fork the app into separate web and desktop renderers unless there is no other reasonable choice. Prefer capability checks and target-aware configuration over duplicated pages.

## Quick Start

```bash
bun install
bun dev
```

Then in another terminal:

```bash
bun run electron:web
```

That gives you:

- web app at `http://127.0.0.1:5173`
- Electron shell pointed at the same local renderer

## Build Commands

```bash
bun run build
bun run build:electron
bun run electron
bun run package:macos
```

## How To Turn This Into A New App

For a project like Open Scout:

1. Rename the app metadata in [package.json](/Users/arach/dev/web-electron-starter/package.json)
   - `name`
   - `productName`
   - `bundleId`
2. Replace the placeholder UI in [src/app.tsx](/Users/arach/dev/web-electron-starter/src/app.tsx)
3. Update the styles in [src/styles.css](/Users/arach/dev/web-electron-starter/src/styles.css)
4. Add your real routes, state, and product components under `src/`
5. Extend the preload bridge only when you actually need desktop-native behavior
6. Keep the web target working the entire time

## Desktop Bridge Pattern

The renderer should talk to Electron through:

- [src/lib/electron.ts](/Users/arach/dev/web-electron-starter/src/lib/electron.ts)
- [src/lib/desktop.ts](/Users/arach/dev/web-electron-starter/src/lib/desktop.ts)

That keeps the rest of the app free from direct Electron imports.

Good examples of things that belong in the bridge:

- open file picker
- save/export dialog
- screenshot capture
- start a background helper
- query desktop-only capability state

Bad examples:

- core product logic
- React state management
- feature-specific UI decisions that should stay in the renderer

## Packaging Notes

This starter keeps packaging simple on purpose:

- the web app is built into `dist/client`
- SSR output goes into `dist/server`
- Electron code goes into `dist/electron`
- `bun run package:macos` assembles a macOS `.app` bundle

If you later want auto-updates, signing, notarization, installers, or Windows/Linux distribution, layer that on top after the product shape is proven.

## Adding Fab Later

This starter is intentionally not Fab-specific.

If a project later needs Fab:

1. keep this shell and renderer structure
2. add a narrow desktop capability to install or talk to Fab
3. keep Fab lifecycle and artifact logic outside the core product renderer

That lets the product stay self-owned while still gaining local execution capabilities.

## Suggested Workflow

- keep one app repo
- use the shared renderer for both web and Electron
- make desktop-native behavior explicit and typed
- avoid leaking shell concerns into normal app code

If you preserve that line, this starter stays clean even as the product grows.
