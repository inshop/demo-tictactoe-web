# demo-tictactoe-web

The web client of demo-tictactoe-server, built with Next.js (App Router) and MUI. The layers and mechanisms are in [ARCHITECTURE.md](ARCHITECTURE.md). The rules for changes are in [AGENTS.md](AGENTS.md).

## Setup

1. Use Node 24 (see `.nvmrc`).
2. Install the dependencies: `npm install`.
3. Optional: `cp .env.example .env.local` and set `NEXT_PUBLIC_SERVER_URL`, the address of demo-tictactoe-server. The default is `http://localhost:3001`.

## Run

Start demo-tictactoe-server at `NEXT_PUBLIC_SERVER_URL` with its own `npm run start:dev`. Then run:

```
npm run dev
```

The app answers on http://localhost:3000.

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
