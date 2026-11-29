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

Each task fills in its own mechanism and updates its `Today` line in the same change.

### Configuration

One path: `src/config/settings.ts` exports `settings`. It reads `NEXT_PUBLIC_SERVER_URL`, the address of demo-tictactoe-server, and holds its default `http://localhost:3001` in one constant. An empty value falls back to the default. No other file reads `process.env`. `.env.example` names the setting.

Today: `settings.serverUrl` is the only setting. `src/app/server-client-context.tsx` is the one place that reads it, for the base address of the HTTP client and the address of the socket.

### Server client

One path: `src/client`, the only place that calls the server over HTTP and socket.io, behind an interface that tests replace with a fake.

- `src/client/server-client.ts` is the interface `ServerClient` (`createPlayer`, `createGame`, `joinGame`, `getGame`, `getPlayerStats`, `getLatestGames`, and `connectGame` from `GameSocket`), the shapes of `docs/protocol.md` of demo-tictactoe-server (`Player`, `GameState`, `PlayerStats`, `LatestGame`, `GameOver`, `GameSocketError`) and `ServerResult`. A call returns `{ ok: true, value }` or `{ ok: false, error }`, and never throws. The errors are `not-found` (404), `conflict` (409), `rejected` (any other 4xx) and `unreachable` (a network failure or a 5xx).
- `src/client/http-client.ts` is the HTTP part. `createHttpClient({ baseUrl, fetch })` sends the JSON calls of the protocol and puts the token in an `Authorization: Bearer` header. The two stats calls (`GET /stats/players`, `GET /stats/games`) need no token and send no `limit`, so the server default applies.
- `src/client/socket-client.ts` is the socket part. `createSocketClient({ url, connect })` implements `connectGame(gameId, token, listener)`. Nothing connects before that call. It opens a socket.io connection to the address with the token in the handshake `auth`, sends `game:join` on every connect (also after a reconnect), and maps `game:state`, `game:over`, `game:error`, `game:rematch-offered`, `game:rematch-started` and `game:opponent-left` to a `GameListener`. The returned `GameConnection` sends `game:move` and `game:rematch`, and `close()` disconnects. The server decides every state and result; the client only passes them on.
- `src/app/server-client-context.tsx` is the one way a page gets the client: `useServerClient()`. Its default is the HTTP part and the socket part on `settings.serverUrl`. `ServerClientProvider` replaces it, and tests give it the in-memory `test/fake-server-client.ts`, which has an in-memory socket (`test/fake-game-socket.ts`) that records what the page sends and pushes server events.

Today: the HTTP calls for players, games and stats, and the game socket are built.

### Player identity

One path: `src/client/player-storage.ts` keeps the player `{ id, name, token }` in `localStorage` under the one key `tictactoe.player`. There is no registration. On a first visit the page asks for a name of 1 to 20 characters and `useStoredPlayer` in `src/app/use-stored-player.ts` calls `POST /players` and stores the answer. Later visits read the stored player and reuse it. `readStoredPlayer` returns the same object until the stored string changes, so React can read it with `useSyncExternalStore`.

Today: built for the home page and the game page. A stored token is not checked against the server.

### Pages

One path: a page in `src/app` gets its data and callbacks from `client` and passes them as props to views in `src/components`. The root layout `src/app/layout.tsx` wraps every page in the MUI theme (`src/app/theme.ts`) through the App Router cache provider of `@mui/material-nextjs`.

Today:

- The home page `src/app/page.tsx` shows the name prompt on a first visit, then 'Playing as <name>' and a 'New game' button. New game creates a game and opens `/game/<id>`.
- The game page `src/app/game/[id]` loads the game with `GET`. A player who holds no seat joins it. The creator opening the link only sees it. While the game waits it shows the full link, a copy button and 'Waiting for a friend to join'. `src/app/game/[id]/use-live-game.ts` connects the socket as soon as the game shows, also while it waits, and closes it on leaving. When the friend joins, `game:state` turns the waiting view into the board (`game-board`): both names with their marks, whose turn it is and nine cells. A click sends `game:move` only on the player's own turn for an empty cell of an active game. A `game:error` shows its message. `game:over` opens `result-dialog` with 'You won', 'You lost' or 'Draw' (from `winnerId` against the stored player id) and a 'Play again' button. It sends `game:rematch` and shows 'Waiting for your opponent'. `game:rematch-offered` shows 'Your opponent wants a rematch', and `game:rematch-started` opens `/game/<newId>`. `game:opponent-left`, or a `game:error` with code `opponent-left`, opens `opponent-left-dialog` ('Your opponent left the game', also after the result), whose 'Play again' creates a game through `use-new-game.ts`, the home page's new-game flow, and opens it. A 404 shows 'Game not found' and a 409 shows 'This game is not available', each with a way back home. It does not poll: updates come over the socket.
- The stats page `src/app/stats` (`/stats`) loads `getPlayerStats` and `getLatestGames` together through `useServerClient()` in `use-stats.ts`. It shows a loading spinner, then 'Something went wrong. Try again.' when either call fails, 'No games yet' when there are no latest games, otherwise `player-stats-table` and `latest-games-list`. An abandoned game shows 'Abandoned', a draw 'Draw', and a win the winner's name. The home page has a 'Stats' link and the stats page a 'Home' link.
- The views are in `src/components`: `name-prompt`, `playing-as`, `invite-link`, `game-board`, `result-dialog`, `opponent-left-dialog`, `game-error`, `player-stats-table` and `latest-games-list`.
