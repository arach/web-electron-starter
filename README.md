# Electron Web Starter

Brand-neutral starter for apps that share one React codebase across:

- web
- Electron desktop

## What It Includes

- Vite + React renderer
- Express production server with SSR wrapper
- Electron main/preload shell
- generic `window.appDesktop` bridge
- macOS app packaging script

## What It Does Not Include

- product-specific branding
- Fab integration
- auth
- OCR / transcription logic

Those should be layered in per app.

## Commands

```bash
bun install
bun dev
bun run build
bun run build:electron
bun run electron
bun run package:macos
```

## Architecture

Keep the separation like this:

- `src/*`
  - shared product renderer
- `electron/*`
  - desktop shell, lifecycle, native bridge
- `server/*`
  - production web server

Use capability checks in the renderer instead of forking the app by target.

## Reusing It

For a new app:

1. rename `name`, `productName`, and `bundleId` in `package.json`
2. replace the placeholder UI in `src/app.tsx`
3. extend `window.appDesktop` only with app-specific desktop capabilities
4. keep the renderer shared across web and Electron
