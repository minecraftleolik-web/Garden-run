# Garden Run multiplayer server (prototype)

This is the first backend milestone for Garden Run multiplayer.

## What it supports
- Temporary rooms with a maximum of 8 players.
- Create/list/join/leave room messages.
- Player name and selected-character metadata.
- Realtime player-position broadcasts.
- A health endpoint at `/health`.

## Run locally
Requires Node.js 20 or newer.

```bash
npm install
npm start
```

The server listens on port 2567 by default. WebSocket clients connect to
`ws://localhost:2567`; hosted clients use `wss://YOUR-SERVICE.onrender.com`.

## Deploy
The repository includes a Render Blueprint in `../render.yaml`. In Render,
create a new Blueprint from this repository and review the free web service
before deploying. The free instance may sleep when idle.

## Prototype protocol
- `{ "type": "list" }`
- `{ "type": "create", "name": "Player", "maxPlayers": 8, "character": "Danny" }`
- `{ "type": "join", "roomId": "ABC123", "name": "Player", "character": "Danny" }`
- `{ "type": "move", "x": 1, "y": 0, "z": 2, "rotation": 0, "running": true }`
- `{ "type": "selectCharacter", "character": "Starri", "trinkets": [] }`
- `{ "type": "leave" }`

This prototype keeps room state in memory. Rooms are cleared when the last player
leaves or the server restarts. Authentication, persistent accounts, chat,
gameplay-state authority, and anti-cheat are not implemented yet.
