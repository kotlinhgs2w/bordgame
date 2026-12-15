# BOARDGAMES UNIVERSE

A free, modular board-game platform. The first milestone establishes a local-first React + TypeScript application and a playable Tic-Tac-Toe game against a deterministic minimax bot.

## Requirements

- Node.js 20+
- npm 10+

## Run locally

```bash
npm install
npm run dev
```

Open the URL printed by Vite (normally http://localhost:5173).

## Checks

```bash
npm run typecheck
npm run build
npm test
```

## Current scope

- Responsive dark interface and game catalogue shell.
- Fully playable local Tic-Tac-Toe.
- Minimax bot that never loses.
- No paid APIs, hosted services, secrets, or mandatory accounts.

## Architecture direction

Game rules live in isolated modules under `src/games`. UI components consume typed game state and actions; future multiplayer must validate every action on the server. Local play remains available without a backend.

## Roadmap

1. Platform foundation and local game modules.
2. Room/session protocol and server-authoritative multiplayer.
3. Mafia and additional board games.
4. Accounts, moderation, achievements, and social features.
5. Accessibility, audio, mobile polish, and deployment documentation.

Free hosting limits vary and may change; online multiplayer will require a reachable host that supports persistent WebSocket connections. The app does not depend on a paid provider.
