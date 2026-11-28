# Architecture

demo-tictactoe-web is the Next.js (App Router) and MUI web client of demo-tictactoe-server. The contract between them is `docs/protocol.md` of demo-tictactoe-server. It is never guessed.

## Layers

All code is under `src/`. Each layer is one folder.

- `src/app`: routes and pages. They connect the client to the components. This is the only layer that knows both.
- `src/components`: MUI views. They get data and callbacks through props and never touch the network.
- `src/client`: the one place that talks to the server, over HTTP and socket.io, behind an interface that tests replace with a fake.
- `src/config`: the settings and their defaults.

Import direction:

- `app` may import `components`, `client` and `config`.
- `components` may import `config`. It may not import `app` or `client`.
- `client` may import `config`. It may not import `app` or `components`.
- `config` imports no other layer.

Only `client` calls the network. `fetch`, `WebSocket`, `XMLHttpRequest`, `EventSource`, `socket.io-client` and `axios` are banned elsewhere in `src/`.

Both rules are enforced by `npm run lint` (`import-x/no-restricted-paths`, `no-restricted-globals` and `no-restricted-imports`). Import cycles are errors too (`import-x/no-cycle`).

Folder shape is enforced by `npm run structure`: at most 12 product files per folder, at least 3 per subfolder below a layer, no file name that repeats its folder, and no `utils`, `helpers`, `misc` or `common` folder. Next.js route file names such as `page.tsx` and `layout.tsx` are allowed, and App Router route folders are exempt from the minimum.

## Mechanisms

Each later task fills in its own mechanism and updates its `Today` line in the same change.

### Configuration

One path: `src/config/settings.ts` exports `settings`. It reads `NEXT_PUBLIC_SERVER_URL`, the address of demo-tictactoe-server, and holds its default `http://localhost:3001` in one constant. An empty value falls back to the default. No other file reads `process.env`. `.env.example` names the setting.

Today: `settings.serverUrl` is the only setting. Nothing reads it yet.

### Server client

One path: `src/client`, the only place that calls the server over HTTP and socket.io, behind an interface that tests replace with a fake.

Today: not built. It is filled in by the server client task.

### Player identity

Today: not built. It is filled in by the task that adds the player identity.

### Pages

One path: a page in `src/app` gets its data and callbacks from `client` and passes them as props to views in `src/components`. The root layout `src/app/layout.tsx` wraps every page in the MUI theme (`src/app/theme.ts`) through the App Router cache provider of `@mui/material-nextjs`.

Today: the home page `src/app/page.tsx` shows the title Tic-tac-toe as a placeholder for the lobby. The lobby, the game and the stats pages are filled in by their tasks.
