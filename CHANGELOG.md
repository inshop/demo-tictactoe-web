# Changelog

## Unreleased

- Project base: Next.js (App Router) with MUI, TypeScript strict, Vitest, and the checks in GitHub Actions.
- Placeholder home page with the title Tic-tac-toe.
- New setting `NEXT_PUBLIC_SERVER_URL`, the address of demo-tictactoe-server, default `http://localhost:3001`.
- Name prompt on the first visit; the player is kept in `localStorage` and shown as 'Playing as <name>'.
- New game on the home page opens `/game/<id>` with a link to send, a copy button and 'Waiting for a friend to join'.
- Opening `/game/<id>` asks for a name, joins the game and shows both names; a 404 shows 'Game not found' and a 409 shows 'This game is not available'.
- HTTP server client for players and games, with typed results.
- New page `/stats` with a table of games played, wins, losses and draws per player and a list of the latest games, with loading, 'No games yet' and error states.
- A 'Stats' link on the home page and a 'Home' link on the stats page.
- Stats calls (`GET /stats/players`, `GET /stats/games`) in the HTTP server client.
- Game screen on `/game/<id>`: a 3x3 board that updates in real time through the new `socket.io-client` dependency, a result popup with a Play again button and the rematch flow, and a notice when the opponent leaves.
- Installs use `npm ci` with the committed `package-lock.json`.
