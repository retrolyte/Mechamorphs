// Mechamorphs online: a room-code relay plus the web version of the game.
// The host's game runs the match. This server only passes messages between the
// host and the players in its room, so it needs almost no CPU (Render's free plan is fine).
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), { WebSocketServer } = require('ws');

const PORT = +process.env.PORT || 10000, GAME = path.resolve(process.env.GAME_DIR || path.join(__dirname, '..', 'game'));
const MAX = +process.env.ROOM_MAX || 12, VER = 1;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.woff2': 'font/woff2', '.wav': 'audio/wav', '.mp3': 'audio/mpeg' };

// ---- the game itself, for anyone who opens the address in a browser
const server = http.createServer((req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0]);
  if (url === '/health') { res.writeHead(200, { 'content-type': 'text/plain', 'access-control-allow-origin': '*', 'cache-control': 'no-store' }); return res.end('ok'); }
  if (url === '/rooms') { res.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*' }); return res.end(JSON.stringify({ rooms: rooms.size, players: [...rooms.values()].reduce((n, r) => n + r.peers.size, 0), v: VER })); }
  const file = path.normalize(path.join(GAME, url === '/' ? 'index.html' : url));
  if (!file.startsWith(GAME)) { res.writeHead(403); return res.end(); }
  fs.stat(file, (e, st) => {
    if (e || !st.isFile()) { res.writeHead(404, { 'content-type': 'text/plain' }); return res.end('not found'); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'cache-control': /\.(webp|png|jpg|woff2)$/.test(file) ? 'public, max-age=86400' : 'no-cache' });
    fs.createReadStream(file).pipe(res);
  });
});

// ---- rooms. A room is a host (id 0) and up to MAX - 1 players, found by a short code
const rooms = new Map(), LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const code = () => { for (;;) { let c = ''; for (let i = 0; i < 5; i++) c += LETTERS[Math.random() * LETTERS.length | 0]; if (!rooms.has(c)) return c; } };
const send = (ws, o) => { if (ws.readyState === 1) ws.send(typeof o === 'string' ? o : JSON.stringify(o)); };

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 1 << 20 });
wss.on('connection', ws => {
  ws.alive = 1; ws.on('pong', () => { ws.alive = 1; });
  ws.on('message', (raw, bin) => {
    if (bin) return; let m; try { m = JSON.parse(raw); } catch { return; }
    const r = ws.room;
    if (m.t === 'host' && !r) {
      const c = code(), room = { code: c, host: ws, peers: new Map([[0, ws]]), next: 1, info: m.info || {} }; rooms.set(c, room);
      Object.assign(ws, { room, id: 0, name: String(m.name || 'Host').slice(0, 20) }); return send(ws, { t: 'room', code: c, id: 0, v: VER });
    }
    if (m.t === 'join' && !r) {
      const room = rooms.get(String(m.code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''));
      if (!room) return send(ws, { t: 'error', e: 'No room with that code. Check it with the host.' });
      if (room.peers.size >= MAX) return send(ws, { t: 'error', e: 'That room is full.' });
      const id = room.next++; Object.assign(ws, { room, id, name: String(m.name || 'Pilot').slice(0, 20) }); room.peers.set(id, ws);
      send(ws, { t: 'joined', code: room.code, id, info: room.info, v: VER }); return send(room.host, { t: 'peer', id, name: ws.name, d: m.d });
    }
    if (!r) return;
    // relay: to one player, or to everyone else in the room
    if (m.t === 'to') {
      const out = JSON.stringify({ t: 'msg', from: ws.id, d: m.d });
      if (m.to === 'all') { for (const [id, p] of r.peers) if (p !== ws) send(p, out); }
      else { const p = r.peers.get(+m.to); if (p) send(p, out); }
    }
  });
  ws.on('close', () => {
    const r = ws.room; if (!r) return; r.peers.delete(ws.id);
    if (ws.id === 0) { for (const p of r.peers.values()) { send(p, { t: 'closed' }); p.room = null; } rooms.delete(r.code); }
    else send(r.host, { t: 'left', id: ws.id });
  });
});
// keep connections open through proxies, and drop dead ones
setInterval(() => { for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = 0; try { ws.ping(); } catch {} } }, 25000);

server.listen(PORT, () => console.log(`Mechamorphs server on :${PORT}, game from ${GAME}`));
