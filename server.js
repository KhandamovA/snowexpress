const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const HOST = process.env.HOST || '0.0.0.0';
const SAVES_DIR = process.env.SAVES_DIR || path.join(__dirname, 'saves');
const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

fs.mkdirSync(SAVES_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

function sanitizeSaveId(raw) {
  return String(raw || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}

function listSaveFiles() {
  try {
    const files = fs.readdirSync(SAVES_DIR).filter((f) => f.endsWith('.json'));
    const items = [];
    for (const filename of files) {
      try {
        const data = JSON.parse(fs.readFileSync(path.join(SAVES_DIR, filename), 'utf8'));
        const id = sanitizeSaveId(data.id || filename.replace(/\.json$/, ''));
        items.push({ ...data, id, filename });
      } catch (_) {}
    }
    return items.sort((a, b) => (b.savedTs || 0) - (a.savedTs || 0));
  } catch (_) {
    return [];
  }
}

function readSaveFile(id) {
  const safe = sanitizeSaveId(id);
  if (!safe) return null;
  const full = path.join(SAVES_DIR, safe + '.json');
  if (!full.startsWith(SAVES_DIR) || !fs.existsSync(full)) return null;
  try { return JSON.parse(fs.readFileSync(full, 'utf8')); } catch (_) { return null; }
}

function writeSaveFile(payload) {
  const safe = sanitizeSaveId(payload.id) || ('save_' + Date.now() + '_' + crypto.randomBytes(2).toString('hex'));
  const filename = safe + '.json';
  const record = { ...payload, id: safe, filename, savedTs: Number(payload.savedTs) || Date.now() };
  fs.writeFileSync(path.join(SAVES_DIR, filename), JSON.stringify(record, null, 2), 'utf8');
  return record;
}

function deleteSaveFile(id) {
  const safe = sanitizeSaveId(id);
  if (!safe) return false;
  const full = path.join(SAVES_DIR, safe + '.json');
  if (!full.startsWith(SAVES_DIR) || !fs.existsSync(full)) return false;
  fs.unlinkSync(full);
  return true;
}

function readJsonBody(req, maxBytes = 256 * 1024) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) { reject(new Error('Body too large')); req.destroy(); return; }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); }
      catch (e) { reject(e); }
    });
    req.on('error', reject);
  });
}

function encodeWsFrame(str) {
  const payload = Buffer.from(str, 'utf8');
  const len = payload.length;
  let header;
  if (len < 126) header = Buffer.from([0x81, len]);
  else if (len < 65536) { header = Buffer.alloc(4); header[0] = 0x81; header[1] = 126; header.writeUInt16BE(len, 2); }
  else { header = Buffer.alloc(10); header[0] = 0x81; header[1] = 127; header.writeBigUInt64BE(BigInt(len), 2); }
  return Buffer.concat([header, payload]);
}

function decodeWsFrames(buffer) {
  const messages = [];
  let offset = 0;
  while (offset + 2 <= buffer.length) {
    const first = buffer[offset], second = buffer[offset + 1];
    const opcode = first & 0x0f, masked = (second & 0x80) !== 0;
    let payloadLen = second & 0x7f, pos = offset + 2;
    if (payloadLen === 126) { if (pos + 2 > buffer.length) break; payloadLen = buffer.readUInt16BE(pos); pos += 2; }
    else if (payloadLen === 127) { if (pos + 8 > buffer.length) break; payloadLen = Number(buffer.readBigUInt64BE(pos)); pos += 8; }
    const maskLen = masked ? 4 : 0;
    if (pos + maskLen + payloadLen > buffer.length) break;
    let payload = buffer.subarray(pos + maskLen, pos + maskLen + payloadLen);
    if (masked) {
      const mask = buffer.subarray(pos, pos + 4);
      const un = Buffer.alloc(payloadLen);
      for (let i = 0; i < payloadLen; i++) un[i] = payload[i] ^ mask[i % 4];
      payload = un;
    }
    offset = pos + maskLen + payloadLen;
    if (opcode === 0x8) messages.push({ type: 'close' });
    else if (opcode === 0x9) messages.push({ type: 'ping', payload });
    else if (opcode === 0x1) messages.push({ type: 'text', data: payload.toString('utf8') });
  }
  return { messages, remaining: buffer.subarray(offset) };
}

const rooms = new Map();
const roomMeta = new Map();
const RECONNECT_GRACE_MS = 5 * 60 * 1000;

function pruneReserved(code) {
  const meta = roomMeta.get(code);
  if (!meta) return;
  const now = Date.now();
  for (const [tok, rec] of meta.reserved.entries()) {
    if (now > rec.expiresAt) meta.reserved.delete(tok);
  }
  const rMap = rooms.get(code);
  if ((!rMap || rMap.size === 0) && meta.reserved.size === 0) {
    rooms.delete(code);
    roomMeta.delete(code);
  }
}

function getRoom(code) {
  const norm = (code || 'SNOW-27').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 12) || 'SNOW-27';
  if (!rooms.has(norm)) rooms.set(norm, new Map());
  if (!roomMeta.has(norm)) roomMeta.set(norm, { started: false, scene: 'prologue', quest: null, reserved: new Map() });
  pruneReserved(norm);
  if (!rooms.has(norm)) rooms.set(norm, new Map());
  if (!roomMeta.has(norm)) roomMeta.set(norm, { started: false, scene: 'prologue', quest: null, reserved: new Map() });
  return { code: norm, players: rooms.get(norm), meta: roomMeta.get(norm) };
}
function sendJson(socket, obj) {
  if (!socket.destroyed) { try { socket.write(encodeWsFrame(JSON.stringify(obj))); } catch (_) {} }
}
function broadcast(roomPlayers, obj, excludeId = null) {
  const frame = encodeWsFrame(JSON.stringify(obj));
  for (const [pid, p] of roomPlayers.entries()) {
    if (pid !== excludeId && !p.socket.destroyed) { try { p.socket.write(frame); } catch (_) {} }
  }
}
function ser(p) {
  return {
    id: p.id, name: p.name, slot: p.slot, x: p.x, y: p.y, dir: p.dir,
    moving: p.moving, hat: p.hat, scarf: p.scarf, coat: p.coat,
    drink: p.drink, sipsLeft: p.sipsLeft, scene: p.scene || 'prologue'
  };
}

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (urlPath === '/api/rooms' && req.method === 'GET') {
    const list = [];
    for (const [code, rMap] of [...rooms.entries()]) {
      pruneReserved(code);
      const cur = rooms.get(code);
      const meta = roomMeta.get(code);
      if (!cur || (cur.size === 0 && (!meta || meta.reserved.size === 0))) continue;
      const first = [...cur.values()][0];
      list.push({ code, count: cur.size, max: 2, scene: first?.scene || meta?.scene || 'prologue', started: Boolean(meta?.started) });
    }
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ rooms: list }));
    return;
  }
  if (urlPath === '/api/saves' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ saves: listSaveFiles() }));
    return;
  }
  if (urlPath === '/api/saves' && req.method === 'POST') {
    try {
      const saved = writeSaveFile(await readJsonBody(req));
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: true, save: saved }));
    } catch (_) {
      res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: false, error: 'Invalid JSON' }));
    }
    return;
  }
  if (urlPath.startsWith('/api/saves/')) {
    const id = decodeURIComponent(urlPath.slice('/api/saves/'.length));
    if (req.method === 'GET') {
      const data = readSaveFile(id);
      if (!data) { res.writeHead(404); res.end('Not found'); return; }
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(data));
      return;
    }
    if (req.method === 'DELETE') {
      const ok = deleteSaveFile(id);
      res.writeHead(ok ? 200 : 404, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok }));
      return;
    }
  }

  let decodedPath = urlPath === '/' ? '/index.html' : urlPath;
  try { decodedPath = decodeURIComponent(decodedPath); } catch (_) {}
  const filePath = path.join(PUBLIC_DIR, decodedPath);
  if (!filePath.startsWith(PUBLIC_DIR)) { res.writeHead(403); res.end('Forbidden'); return; }
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) { res.writeHead(404); res.end('Not found'); return; }
    const contentType = MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
    const range = req.headers.range;
    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;
      if (isNaN(start) || isNaN(end) || start > end || end >= stat.size) {
        res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
        res.end();
        return;
      }
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${stat.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': (end - start) + 1,
        'Content-Type': contentType,
      });
      fs.createReadStream(filePath, { start, end }).pipe(res);
      return;
    }
    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': stat.size,
      'Accept-Ranges': 'bytes',
    });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.on('upgrade', (req, socket) => {
  const key = req.headers['sec-websocket-key'];
  if (!key) { socket.destroy(); return; }
  const accept = crypto.createHash('sha1').update(key + WS_GUID).digest('base64');
  socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n');

  const playerId = crypto.randomBytes(6).toString('hex');
  let roomCode = null, room = null, meta = null, buf = Buffer.alloc(0);

  socket.on('data', (chunk) => {
    buf = Buffer.concat([buf, chunk]);
    const { messages, remaining } = decodeWsFrames(buf);
    buf = remaining;
    for (const msg of messages) {
      if (msg.type === 'close') { socket.end(); return; }
      if (msg.type === 'ping') { socket.write(Buffer.concat([Buffer.from([0x8a, msg.payload.length]), msg.payload])); continue; }
      if (msg.type !== 'text') continue;
      let data; try { data = JSON.parse(msg.data); } catch (_) { continue; }

      if (data.type === 'join') {
        const r = getRoom(data.room);
        roomCode = r.code; room = r.players; meta = r.meta;
        const clientToken = data.token ? String(data.token).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) : '';
        let reconnected = false;
        let restored = null;
        let slot = null;

        // If same token still has a stale ghost socket, drop the ghost cleanly first
        if (clientToken) {
          for (const [oldId, oldP] of [...room.entries()]) {
            if (oldP.token === clientToken) {
              restored = ser(oldP);
              slot = oldP.slot;
              reconnected = true;
              room.delete(oldId);
              try { oldP.socket.destroy(); } catch (_) {}
              break;
            }
          }
          if (!reconnected && meta.reserved.has(clientToken)) {
            const rec = meta.reserved.get(clientToken);
            meta.reserved.delete(clientToken);
            if (![...room.values()].some((p) => p.slot === rec.slot)) {
              restored = rec.player;
              slot = rec.slot;
              reconnected = true;
            }
          }
        }

        const used = new Set([...room.values()].map(p => p.slot));
        if (slot === null) {
          if (used.size >= 2) {
            sendJson(socket, { type: 'room_full', room: roomCode });
            roomCode = null; room = null; meta = null;
            continue;
          }
          const reservedSlots = new Set([...meta.reserved.values()].map((rec) => rec.slot));
          if (!used.has(0) && !reservedSlots.has(0)) slot = 0;
          else if (!used.has(1) && !reservedSlots.has(1)) slot = 1;
          else slot = used.has(0) ? 1 : 0;
        }

        const latestRoomSave = listSaveFiles().find((s) => !s.soloMode && s.roomCode === roomCode);
        const saved = restored || latestRoomSave?.players?.[slot];
        const player = {
          id: playerId,
          token: clientToken,
          name: String(data.name || saved?.name || (slot === 0 ? 'Пассажир 1' : 'Пассажир 2')).slice(0, 18),
          slot,
          x: saved?.x ?? (slot === 0 ? 78 : 108),
          y: saved?.y ?? 126,
          dir: saved?.dir ?? 1,
          moving: false,
          hat: saved?.hat ?? 'none',
          scarf: saved?.scarf ?? (slot === 0 ? 'berry' : 'mustard'),
          coat: saved?.coat ?? (slot === 0 ? 'mustard' : 'berry'),
          drink: saved?.drink ?? null,
          sipsLeft: saved?.sipsLeft ?? 0,
          scene: saved?.scene ?? meta.scene ?? 'prologue',
          socket,
        };
        room.set(playerId, player);
        sendJson(socket, {
          type: 'welcome',
          id: playerId,
          room: roomCode,
          players: [...room.values()].map(ser),
          hasSave: Boolean(latestRoomSave),
          reconnected,
          roomStarted: Boolean(meta.started),
          roomScene: meta.scene || 'prologue',
          roomQuest: meta.quest || null,
        });
        broadcast(room, { type: 'player_join', player: ser(player) }, playerId);
      } else if (room && room.has(playerId)) {
        const p = room.get(playerId);
        if (data.type === 'move') {
          if (Number.isFinite(Number(data.x))) p.x = Math.max(0, Math.min(2400, Number(data.x)));
          if (Number.isFinite(Number(data.y))) p.y = Math.max(0, Math.min(640, Number(data.y)));
          p.dir = data.dir === -1 ? -1 : 1; p.moving = Boolean(data.moving);
          broadcast(room, { type: 'player_move', player: ser(p) }, playerId);
        } else if (data.type === 'wardrobe') {
          p.hat = String(data.hat || 'none').slice(0, 16);
          p.scarf = String(data.scarf || 'berry').slice(0, 16);
          p.coat = String(data.coat || 'mustard').slice(0, 16);
          broadcast(room, { type: 'player_wardrobe', id: playerId, slot: p.slot, hat: p.hat, scarf: p.scarf, coat: p.coat });
        } else if (data.type === 'drink') {
          p.drink = data.drink ? String(data.drink).slice(0, 32) : null;
          p.sipsLeft = Number(data.sipsLeft) || 3;
          broadcast(room, { type: 'player_drink', id: playerId, slot: p.slot, drink: p.drink, sipsLeft: p.sipsLeft });
        } else if (data.type === 'sip') {
          p.sipsLeft = Math.max(0, (p.sipsLeft || 1) - 1);
          broadcast(room, { type: 'player_sip', id: playerId, slot: p.slot, sipsLeft: p.sipsLeft });
        } else if (data.type === 'scene') {
          p.scene = String(data.scene || 'prologue').slice(0, 24);
          if (Number.isFinite(Number(data.x))) p.x = Math.max(0, Math.min(2400, Number(data.x)));
          if (Number.isFinite(Number(data.y))) p.y = Math.max(0, Math.min(640, Number(data.y)));
          if (data.dir === -1 || data.dir === 1) p.dir = data.dir;
          p.moving = false;
          broadcast(room, { type: 'partner_scene', id: playerId, slot: p.slot, scene: p.scene, x: p.x, y: p.y, dir: p.dir }, playerId);
        } else if (data.type === 'scene_force') {
          const sc = String(data.scene || 'prologue').slice(0, 24);
          if (meta) meta.scene = sc;
          for (const pl of room.values()) pl.scene = sc;
          broadcast(room, { type: 'scene_change', scene: sc, entrySide: data.entrySide || null }, playerId);
        } else if (data.type === 'cutscene_start') {
          broadcast(room, { type: 'cutscene_start', id: String(data.id || '').slice(0, 32), controllerSlot: Number(data.controllerSlot) || 0 }, playerId);
        } else if (data.type === 'snowball_throw') {
          broadcast(room, { type: 'snowball_throw', slot: p.slot, scene: String(data.scene || p.scene || '').slice(0, 24), x: Number(data.x) || 0, y: Number(data.y) || 0, vx: Number(data.vx) || 0, vy: Number(data.vy) || 0, groundY: Number(data.groundY) || 132 }, playerId);
        } else if (data.type === 'firework_launch') {
          broadcast(room, { type: 'firework_launch', slot: p.slot, tx: Number(data.tx) || 128, ty: Number(data.ty) || 40, shapeIdx: Number(data.shapeIdx) || 0, launched: Number(data.launched) || 0 }, playerId);
        } else if (data.type === 'firework_finish') {
          broadcast(room, { type: 'firework_finish', slot: p.slot }, playerId);
        } else if (data.type === 'world_fx') {
          broadcast(room, { type: 'world_fx', kind: String(data.kind || '').slice(0, 32), x: Number(data.x) || 0, y: Number(data.y) || 0, santa: Boolean(data.santa) }, playerId);
        } else if (data.type === 'cutscene_step') {
          broadcast(room, { type: 'cutscene_step', fromSlot: p.slot }, playerId);
        } else if (data.type === 'sync_dlg') {
          broadcast(room, { type: 'sync_dlg', fromSlot: p.slot, payload: data.payload }, playerId);
        } else if (data.type === 'carousel_ride') {
          broadcast(room, { type: 'carousel_ride', slot: p.slot, horse: typeof data.horse === 'number' ? data.horse : -1 }, playerId);
        } else if (data.type === 'sparkler') {
          broadcast(room, { type: 'sparkler', slot: p.slot, dur: Number(data.dur) || 5.0 }, playerId);
        } else if (data.type === 'ferris_ride') {
          broadcast(room, { type: 'ferris_ride', slot: p.slot, active: Boolean(data.active) }, playerId);
        } else if (data.type === 'dome_pos') {
          broadcast(room, { type: 'dome_pos', slot: p.slot, x: Number(data.x) || 128, y: Number(data.y) || 120, dir: Number(data.dir) || 1, moving: Boolean(data.moving) }, playerId);
        } else if (data.type === 'dome_charge') {
          broadcast(room, { type: 'dome_charge', charge: Number(data.charge) || 0 }, playerId);
        } else if (data.type === 'mg_score') {
          broadcast(room, { type: 'mg_score', slot: p.slot, score: Number(data.score) || 0, done: Boolean(data.done) }, playerId);
        } else if (data.type === 'anime_eyes') {
          broadcast(room, { type: 'anime_eyes', slot: p.slot, level: Math.max(0, Math.min(5, Number(data.level) || 0)) }, playerId);
        } else if (data.type === 'bath_sync') {
          broadcast(room, { type: 'bath_sync', slot: p.slot, inBath: Boolean(data.inBath) }, playerId);
        } else if (data.type === 'sled_sync' && data.sled) {
          broadcast(room, { type: 'sled_sync', sled: data.sled }, playerId);
        } else if (data.type === 'letter_sync') {
          broadcast(room, { type: 'letter_sync', slot: p.slot, text: String(data.text || '').slice(0, 360) }, playerId);
        } else if (data.type === 'coop_start') {
          const targetSc = (typeof data.scene === 'string' && /^[a-z0-9_]{2,32}$/.test(data.scene)) ? data.scene : 'prologue';
          if (meta) { meta.started = true; meta.scene = targetSc; }
          for (const pl of room.values()) pl.scene = targetSc;
          broadcast(room, { type: 'coop_start', code: String(data.code || '').slice(0, 24), scene: targetSc }, playerId);
        } else if (data.type === 'mg_start' && data.game) {
          broadcast(room, { type: 'mg_start', game: String(data.game).slice(0, 32) }, playerId);
        } else if (data.type === 'chapter_code' && data.code) {
          broadcast(room, { type: 'chapter_code', code: String(data.code).slice(0, 24) }, playerId);
        } else if (data.type === 'quest_sync' && data.quest) {
          if (meta) meta.quest = data.quest;
          broadcast(room, { type: 'quest_sync', quest: data.quest }, playerId);
        } else if (data.type === 'save' && data.save) {
          const rec = writeSaveFile(data.save);
          broadcast(room, { type: 'room_saved', filename: rec.filename, title: rec.title });
        } else if (data.type === 'load' && data.save) {
          broadcast(room, { type: 'room_loaded', save: data.save }, playerId);
        } else if (data.type === 'emote') {
          broadcast(room, { type: 'player_emote', id: playerId, kind: data.kind, x: p.x, y: p.y, dir: p.dir });
        }
      }
    }
  });

  const cleanup = () => {
    if (room && room.has(playerId)) {
      const leaving = room.get(playerId);
      room.delete(playerId);
      if (leaving && leaving.token && meta) {
        meta.reserved.set(leaving.token, {
          slot: leaving.slot,
          player: ser(leaving),
          expiresAt: Date.now() + RECONNECT_GRACE_MS,
        });
      }
      broadcast(room, { type: 'player_leave', id: playerId });
      if (roomCode) pruneReserved(roomCode);
    }
  };
  socket.on('end', () => { cleanup(); try { socket.end(); } catch (_) {} });
  socket.on('close', cleanup);
  socket.on('error', cleanup);
});

// Keep-alive WebSocket ping every 25s so Render.com proxy never drops idle co-op sockets
setInterval(() => {
  const pingFrame = Buffer.from([0x89, 0x00]);
  for (const room of rooms.values()) {
    for (const pl of room.values()) {
      try { if (pl.socket && !pl.socket.destroyed) pl.socket.write(pingFrame); } catch (_) {}
    }
  }
}, 25000).unref();

server.listen(PORT, HOST, () => console.log(`«Рейс 00:00» запущен на http://${HOST}:${PORT} (сохранения: ${SAVES_DIR})`));
