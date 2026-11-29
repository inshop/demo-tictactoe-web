# demo-tictactoe-web

The web client of demo-tictactoe-server, built with Next.js (App Router) and MUI. The layers and mechanisms are in [ARCHITECTURE.md](ARCHITECTURE.md). The rules for changes are in [AGENTS.md](AGENTS.md).

## Setup

1. Use Node 24 (see `.nvmrc`).
2. Install the dependencies: `npm ci`.
3. Optional: `cp .env.example .env.local` and set `NEXT_PUBLIC_SERVER_URL`, the address of demo-tictactoe-server. The default is `http://localhost:3001`.

## Run

Start demo-tictactoe-server at `NEXT_PUBLIC_SERVER_URL` with its own `npm run start:dev`. Then run:

```
npm run dev
```

The app answers on http://localhost:3000.

## How to play

1. Open the app and type a name. There is no registration. The name and the player the server gives you are kept in the browser (`localStorage`), so you are not asked again.
2. Press **New game**. The game page shows a link to send.
3. Your friend opens the link, types a name and joins. The board appears for both of you at once.
4. Take turns: click an empty cell on your turn. Both boards follow the server in real time.
5. When the game ends, a popup says 'You won', 'You lost' or 'Draw'. **Play again** asks your opponent for a rematch, and the new game opens when they agree.
6. If your opponent leaves, a popup says 'Your opponent left the game'. **Play again** there starts a new game with a new link.

## Checks

Each check is its own command. CI runs them in this order:

1. `npm run format:check`: Prettier
2. `npm run lint`: ESLint, with size, complexity, import cycles and layers
3. `npm run typecheck`: TypeScript
4. `npm run knip`: unused files and exports
5. `npm run structure`: folder and file shape
6. `npm run test`: Vitest, in random order
7. `npm run build`: `next build`
8. `npm run smoke`: starts the built app and checks that the home page answers 200
