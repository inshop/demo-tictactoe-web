# Changelog

## Unreleased

- Project base: Next.js (App Router) with MUI, TypeScript strict, Vitest, and the checks in GitHub Actions.
- Placeholder home page with the title Tic-tac-toe.
- New setting `NEXT_PUBLIC_SERVER_URL`, the address of demo-tictactoe-server, default `http://localhost:3001`.
- Name prompt on the first visit; the player is kept in `localStorage` and shown as 'Playing as <name>'.
- New game on the home page opens `/game/<id>` with a link to send, a copy button and 'Waiting for a friend to join'.
- Opening `/game/<id>` asks for a name, joins the game and shows both names; a 404 shows 'Game not found' and a 409 shows 'This game is not available'.
- HTTP server client for players and games, with typed results.
- Installs use `npm ci` with the committed `package-lock.json`.
