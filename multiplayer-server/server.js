const http = require("node:http");
const { randomUUID, randomBytes } = require("node:crypto");
const WebSocket = require("ws");

const PORT = Number(process.env.PORT || 2567);
const MAX_ROOMS = 100;
const MAX_MESSAGE_BYTES = 16 * 1024;
const MOVE_INTERVAL_MS = 45;
const rooms = new Map();
const clients = new Map();

const server = http.createServer((req, res) => {
  if (req.url === "/health" || req.url === "/") {
    res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ ok: true, service: "garden-run-multiplayer", rooms: rooms.size, players: clients.size }));
    return;
  }
  res.writeHead(404);
  res.end("Not found");
});

const wss = new WebSocket.Server({ server, maxPayload: MAX_MESSAGE_BYTES });

function safeName(value) {
  return String(value || "Игрок").replace(/[<>\u0000-\u001f]/g, "").trim().slice(0, 18) || "Игрок";
}
function safeCharacter(value) {
  return /^[a-zA-Z0-9_-]{1,32}$/.test(String(value || "")) ? String(value) : "Danny";
}
function send(ws, type, data = {}) {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type, ...data }));
}
function roomSummary(room) {
  return {
    id: room.id,
    name: room.name,
    hostName: room.hostName,
    hostId: room.hostId,
    playerCount: room.players.size,
    maxPlayers: room.maxPlayers,
    players: [...room.players.values()].map(({ id, name, character, trinkets }) => ({ id, name, character, trinkets }))
  };
}
function broadcastRoomList() {
  const list = [...rooms.values()].map(roomSummary);
  for (const ws of wss.clients) send(ws, "rooms", { rooms: list });
}
function broadcastRoom(room) {
  const payload = { type: "roomState", room: roomSummary(room) };
  const raw = JSON.stringify(payload);
  for (const player of room.players.values()) {
    if (player.ws.readyState === WebSocket.OPEN) player.ws.send(raw);
  }
}
function broadcastPositions(room) {
  const payload = JSON.stringify({
    type: "positions",
    players: [...room.players.values()].map(p => ({
      id: p.id, name: p.name, character: p.character,
      x: p.x, y: p.y, z: p.z, rotation: p.rotation, running: p.running
    }))
  });
  for (const player of room.players.values()) {
    if (player.ws.readyState === WebSocket.OPEN) player.ws.send(payload);
  }
}
function leaveRoom(ws) {
  const client = clients.get(ws);
  if (!client || !client.roomId) return;
  const room = rooms.get(client.roomId);
  client.roomId = null;
  if (!room) return;
  room.players.delete(client.id);
  if (room.players.size === 0) {
    if (room.reconnectTimer) clearTimeout(room.reconnectTimer);
    room.reconnectTimer = setTimeout(() => { if (room.players.size === 0) rooms.delete(room.id); broadcastRoomList(); }, 60000);
  } else {
    if (room.hostId === client.id) {
      const next = room.players.values().next().value;
      room.hostId = next.id;
      room.hostName = next.name;
    }
    broadcastRoom(room);
  }
  broadcastRoomList();
}
function joinRoom(ws, room, name, character = "Danny") {
  if (room.players.size >= room.maxPlayers) {
    send(ws, "error", { code: "ROOM_FULL", message: "В этом забеге нет свободных мест." });
    return;
  }
  const client = clients.get(ws);
  if (room.reconnectTimer) { clearTimeout(room.reconnectTimer); room.reconnectTimer = null; }
  if (room.players.size === 0) { room.hostId = client.id; room.hostName = safeName(name); }
  const player = {
    id: client.id, ws, name: safeName(name), character: safeCharacter(character),
    trinkets: [], x: 0, y: 0, z: 0, rotation: 0, running: false, lastMoveAt: 0
  };
  room.players.set(player.id, player);
  client.roomId = room.id;
  send(ws, "joined", { selfId: player.id, room: roomSummary(room) });
  broadcastRoom(room);
  broadcastRoomList();
}
function makeRoomId() {
  let id;
  do { id = randomBytes(3).toString("hex").toUpperCase(); } while (rooms.has(id));
  return id;
}

wss.on("connection", ws => {
  const client = { id: randomUUID(), roomId: null };
  clients.set(ws, client);
  send(ws, "welcome", { id: client.id, protocol: 1 });
  send(ws, "rooms", { rooms: [...rooms.values()].map(roomSummary) });

  ws.on("message", raw => {
    let msg;
    try { msg = JSON.parse(raw.toString()); }
    catch { send(ws, "error", { code: "BAD_JSON", message: "Некорректное сообщение." }); return; }
    if (!msg || typeof msg.type !== "string") return;

    if (msg.type === "list") {
      send(ws, "rooms", { rooms: [...rooms.values()].map(roomSummary) });
      return;
    }
    if (msg.type === "create") {
      if (client.roomId) leaveRoom(ws);
      if (rooms.size >= MAX_ROOMS) {
        send(ws, "error", { code: "SERVER_BUSY", message: "Сейчас слишком много забегов." });
        return;
      }
      const maxPlayers = Math.max(1, Math.min(8, Math.floor(Number(msg.maxPlayers) || 8)));
      const name = safeName(msg.name);
      const room = {
        id: makeRoomId(), name: "Забег " + name, hostId: client.id,
        hostName: name, maxPlayers, players: new Map(), reconnectTimer: null
      };
      rooms.set(room.id, room);
      joinRoom(ws, room, name, msg.character);
      return;
    }
    if (msg.type === "join") {
      if (client.roomId) leaveRoom(ws);
      const room = rooms.get(String(msg.roomId || "").toUpperCase());
      if (!room) { send(ws, "error", { code: "ROOM_NOT_FOUND", message: "Этот забег уже недоступен." }); return; }
      joinRoom(ws, room, msg.name, msg.character);
      return;
    }
    if (msg.type === "startRun") {
      const room = rooms.get(client.roomId);
      if (!room || room.hostId !== client.id) { send(ws, "error", { code: "NOT_HOST", message: "Начать забег может только создатель комнаты." }); return; }
      if (room.players.size < 1) return;
      const map = Math.max(1, Math.min(10, Math.floor(Number(msg.map) || 1)));
      const park = Math.max(1, Math.min(999, Math.floor(Number(msg.park) || 1)));
      const event = ["clear", "night", "rain"].includes(msg.event) ? msg.event : "clear";
      const seed = Math.max(1, Math.floor(Number(msg.seed) || Date.now()));
      const payload = JSON.stringify({ type: "startRun", roomId: room.id, startedBy: client.id, map, park, event, seed });
      for (const player of room.players.values()) if (player.ws.readyState === WebSocket.OPEN) player.ws.send(payload);
      return;
    }
    if (msg.type === "leave") {
      leaveRoom(ws);
      send(ws, "left");
      return;
    }
    if (msg.type === "selectCharacter") {
      const room = rooms.get(client.roomId);
      const player = room && room.players.get(client.id);
      if (!player) return;
      player.character = safeCharacter(msg.character);
      if (Array.isArray(msg.trinkets)) player.trinkets = msg.trinkets.slice(0, 2).map(v => String(v).slice(0, 32));
      broadcastRoom(room);
      return;
    }
    if (msg.type === "move") {
      const room = rooms.get(client.roomId);
      const player = room && room.players.get(client.id);
      if (!player) return;
      const now = Date.now();
      if (now - player.lastMoveAt < MOVE_INTERVAL_MS) return;
      player.lastMoveAt = now;
      const number = v => Number.isFinite(Number(v)) ? Math.max(-40, Math.min(40, Number(v))) : 0;
      player.x = number(msg.x);
      player.y = Math.max(0, Math.min(20, number(msg.y)));
      player.z = number(msg.z);
      player.rotation = number(msg.rotation);
      player.running = Boolean(msg.running);
      broadcastPositions(room);
    }
  });

  ws.on("close", () => {
    leaveRoom(ws);
    clients.delete(ws);
  });
  ws.on("error", () => {});
});

const heartbeat = setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.isAlive === false) { ws.terminate(); continue; }
    ws.isAlive = false;
    ws.ping();
  }
}, 25000);
wss.on("connection", ws => {
  ws.isAlive = true;
  ws.on("pong", () => { ws.isAlive = true; });
});
server.listen(PORT, "0.0.0.0", () => {
  console.log("Garden Run multiplayer server listening on " + PORT);
});
process.on("SIGTERM", () => {
  clearInterval(heartbeat);
  for (const ws of wss.clients) ws.close(1001, "Server shutting down");
  server.close(() => process.exit(0));
});
