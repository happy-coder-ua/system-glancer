# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

System Glancer is a desktop system monitor for Ubuntu (Electron, React, TypeScript, Tailwind CSS), published as a snap, a deb, and an AppImage.

## Language

- Talk to the user in **Ukrainian**.
- Write code, comments, commit messages, and documentation in **English**.

## Commands

```bash
npm ci                                  # install; also turns on the git hook
npm run dev                             # start the app with hot reload
npm run typecheck                       # both src/ and electron/
npm test                                # all tests, once
npx vitest run electron/rates.test.ts   # one file
npx vitest run -t "part of a test name" # one test
npm run build:dir                       # unpacked app in release/
npm run build                           # AppImage and deb in release/
npm run build:snap                      # snap, needs snapcraft
```

- `npm run build` typechecks only `src/`. Run `npm run typecheck` after changing anything in `electron/`.
- There is no linter or formatter; match the surrounding code.
- In a container without a display, build with `npx vite build`, then start the app with `xvfb-run -a npx electron . --no-sandbox`.
- Playwright's `_electron.launch` needs `colorScheme: null`. Its default forces the light theme and hides theme bugs.

## Before every commit

The `pre-commit` hook in `.githooks/` rejects a commit that does not raise the version. Do not bypass it with `--no-verify`.

1. `npm version patch --no-git-tag-version` (or `minor` / `major`, by Semantic Versioning) updates `package.json` and `package-lock.json` together.
2. Add a `<release>` entry for that version at the top of the list in `snap/local/system-glancer.metainfo.xml`. Snap Store users read it, so describe what they will notice. The hook does not check this step.

## Architecture

**Main process collects, renderer displays.** `electron/main.ts` reads every metric (`/proc`, `/sys/class/hwmon`, `lsblk`, `ps`, `ip -j`, `free`) and returns one `SystemSnapshot` per `system:get-snapshot` call. The renderer never touches the system: it reaches the main process only through `window.electronAPI`, defined in `electron/preload.ts`. `src/hooks/useSystemMonitor.ts` polls it and keeps the chart history.

- **Rates are differences between two readings.** CPU, network, disk, and per-process load come from counters that `main.ts` keeps between calls, with the arithmetic in `electron/rates.ts`. Time them with a monotonic clock, never `Date.now()`, or they break when the system clock is changed.
- **A PID does not identify a process.** Terminating one takes the PID and its start time, and is refused if they no longer match.
- **`main.ts` cannot be imported in tests** because it starts the app. Put parsing and calculations in modules beside it, like `rates.ts` and `mounts.ts`, and test those.

**Things that must change together:**

- A snapshot field: `src/types/system.ts`, the interfaces in `electron/main.ts` (a separate copy), and the mock in `src/__tests__/setup.ts`.
- An IPC call: the handler in `electron/main.ts`, `electron/preload.ts`, `src/vite-env.d.ts`, and the mock in `src/__tests__/setup.ts`.
- Interface text: both `en` and `uk` in `src/i18n/messages.ts`. Menu labels are separate, in `electron/menu.ts`. Numbers and units go through `src/services/format.ts`.
- The window background: `getWindowBackground()` in `electron/main.ts` and `--gl-canvas` in `src/index.css`.
- A file added to the packages: `build` in `package.json` and `snap/snapcraft.yaml`, because the snap is assembled by hand without electron-builder.
- The X11 fallback (`--ozone-platform=x11`): `vite.config.ts` for development, `build/after-pack.cjs` for the deb and AppImage, `snap/local/launch-system-glancer.sh` for the snap.

**The main process owns the language and theme.** It translates the application menu, and `nativeTheme.themeSource` drives `prefers-color-scheme` in the renderer.

**The snap runs under strict confinement.** Reading a new path in `/proc` or `/sys`, or running a new command, works in development and can still fail in the snap. Check that a plug in `snap/snapcraft.yaml` allows it.

## Conventions

- Import from `src/` with the `@/` alias.
- Components follow atomic design: `atoms`, `molecules`, `organisms` in `src/components/`. Calculations go to `src/services/`.
- Style with Tailwind utilities and the theme colors defined in `src/index.css`, not literal colors, so both themes keep working.
- On a wide window the dashboard fits one screen: only the process table and the side column scroll, not the page.
- Keep the custom application menu (File, Edit, View, Window, Help) built in `electron/menu.ts`; do not fall back to Electron's default one.
