import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';

import { CARDS, PRESET_DECKS, TRAITS, validateDeckCounts } from './src/data/cards.js';
import { createMatchState } from './src/engine/state.js';
import {
  declareNextJudgement,
  resolveAllRemainingSlots,
  startNewRound,
  stepResolveNextSlot,
  submitPlacement,
  triggerDemonGateAction,
} from './src/engine/game.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || '0.0.0.0';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json; charset=utf-8',
};

let publicTunnelUrl = process.env.PUBLIC_URL || null;
const activeSockets = new Set();

export function setPublicTunnelUrl(url) {
  publicTunnelUrl = url;
  for (const ws of activeSockets) {
    sendJson(ws, { type: 'server_info', publicUrl: url });
  }
}

function getLanUrls(port) {
  const urls = [];
  const nets = os.networkInterfaces();
  for (const list of Object.values(nets)) {
    if (!list) continue;
    for (const net of list) {
      if (net.family === 'IPv4' && !net.internal) {
        urls.push(`http://${net.address}:${port}`);
      }
    }
  }
  return urls;
}

// =========================================================================
// ROOMS & AUTHORITATIVE MULTIPLAYER STATE
// =========================================================================

const rooms = new Map(); // code -> room

function genRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let tries = 0; tries < 50; tries++) {
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += chars[crypto.randomInt(chars.length)];
    }
    if (!rooms.has(code)) return code;
  }
  return String(Date.now()).slice(-4);
}

function genToken() {
  return crypto.randomBytes(12).toString('hex');
}

function sanitizePlayerForViewer(player, isSelf, viewerMatch) {
  // Deep-ish safe clone without exposing hidden opponent info
  const clone = {
    id: player.id,
    name: player.name,
    isAI: false,
    trait: player.trait,
    hp: player.hp,
    baseMaxHp: player.baseMaxHp,
    maxHp: player.maxHp,
    deck: new Array(player.deck.length).fill(null), // hide deck draw order!
    hand: player.hand, // 10-card hand is ALWAYS OPEN/PUBLIC per rules!
    discard: player.discard,
    enchant: player.enchant,
    armorBreakTurns: player.armorBreakTurns,
    shackleTurns: player.shackleTurns,
    nextActionNullified: player.nextActionNullified,
    nextActionNullifySource: player.nextActionNullifySource,
    moon: player.moon,
    constellation: player.constellation,
    chronos: player.chronos,
    virtueSin: player.virtueSin,
    judgement: {
      prestige: player.judgement.prestige,
      authority: player.judgement.authority,
      injustice: player.judgement.injustice,
      unrighteous: player.judgement.unrighteous,
      publicOpinion: player.judgement.publicOpinion,
      currentSlot: player.judgement.currentSlot,
      currentTheme: null,
      nextSlot: isSelf ? player.judgement.nextSlot : null,
      nextTheme: isSelf ? player.judgement.nextTheme : null,
      derivedHand: isSelf ? player.judgement.derivedHand : [],
    },
  };

  // Reveal currentTheme to self, OR to opponent once that judgement slot has been resolved
  const slotResolved =
    player.judgement.currentSlot !== null &&
    (viewerMatch.phase === 'round_end' ||
      viewerMatch.phase === 'finished' ||
      (viewerMatch.phase === 'resolving' &&
        viewerMatch.currentSlotIndex > player.judgement.currentSlot));
  if (isSelf || slotResolved) {
    clone.judgement.currentTheme = player.judgement.currentTheme;
  }
  return clone;
}

function sanitizeMatchForViewer(match, viewerPid) {
  if (!match) return null;
  const oppPid = viewerPid === 'p1' ? 'p2' : 'p1';
  const revealBoth =
    match.phase === 'resolving' ||
    match.phase === 'round_end' ||
    match.phase === 'finished';

  return {
    mode: 'remote',
    round: match.round,
    maxRounds: match.maxRounds,
    phase: match.phase,
    winner: match.winner,
    winReason: match.winReason,
    currentSlotIndex: match.currentSlotIndex,
    roundStartLogs: match.roundStartLogs || [],
    slotReports: match.slotReports || [],
    history: (match.history || []).slice(-10),
    nextRoundReady: match.nextRoundReady || { p1: false, p2: false },
    players: {
      p1: sanitizePlayerForViewer(match.players.p1, viewerPid === 'p1', match),
      p2: sanitizePlayerForViewer(match.players.p2, viewerPid === 'p2', match),
    },
    placements: {
      [viewerPid]: match.placements[viewerPid],
      [oppPid]: revealBoth ? match.placements[oppPid] : null,
    },
    lockedStatus: {
      p1: Boolean(match.placements.p1),
      p2: Boolean(match.placements.p2),
    },
  };
}

function buildPublicRoomInfo(room) {
  const seatSummary = (s) =>
    s
      ? {
          name: s.name,
          trait: s.trait,
          ready: s.ready,
          connected: Boolean(s.ws && s.ws.readyState === 1),
          deckValid: validateDeckCounts(s.trait, s.deck).valid,
        }
      : null;

  return {
    code: room.code,
    status: room.status,
    seats: {
      p1: seatSummary(room.seats.p1),
      p2: seatSummary(room.seats.p2),
    },
  };
}

function sendJson(ws, payload) {
  if (ws && ws.readyState === 1) {
    ws.send(JSON.stringify(payload));
  }
}

function broadcastRoom(room, extra = {}) {
  for (const pid of ['p1', 'p2']) {
    const seat = room.seats[pid];
    if (!seat || !seat.ws || seat.ws.readyState !== 1) continue;
    sendJson(seat.ws, {
      type: 'room_state',
      room: buildPublicRoomInfo(room),
      yourPid: pid,
      token: seat.token,
      yourDeck: seat.deck,
      match: sanitizeMatchForViewer(room.match, pid),
      ...extra,
    });
  }
}

function broadcastSfx(room, sound) {
  for (const pid of ['p1', 'p2']) {
    const seat = room.seats[pid];
    if (seat?.ws) sendJson(seat.ws, { type: 'sfx', sound });
  }
}

function sanitizeClientSlotOrders(match, pid, rawSlots) {
  if (!Array.isArray(rawSlots) || rawSlots.length !== 5) return null;
  const p = match.players[pid];
  const validCards = new Map();
  for (const c of p.hand) validCards.set(c.uid, c);
  for (const c of p.judgement.derivedHand) validCards.set(c.uid, c);

  const clean = [];
  for (let i = 0; i < 5; i++) {
    const raw = rawSlots[i];
    if (!raw || !raw.cardUid) return null;
    const realCard = validCards.get(raw.cardUid);
    if (!realCard) return null;

    const order = { card: realCard };
    if (realCard.cardId === 'element_shield') {
      order.shieldElement = raw.shieldElement || 'fire';
    }
    if (raw.useTianqing) order.useTianqing = true;
    if (raw.repayDebt) {
      order.repayDebt = true;
      if (raw.targetTimeMark) order.targetTimeMark = Number(raw.targetTimeMark);
    }
    if (raw.attackFruit) {
      order.attackFruit = {
        element: raw.attackFruit.element || 'fire',
        amount: Math.max(1, Math.floor(Number(raw.attackFruit.amount) || 1)),
        overwriteSlot: raw.attackFruit.overwriteSlot ? Number(raw.attackFruit.overwriteSlot) : null,
      };
    }
    if (raw.defenseFruit) {
      order.defenseFruit = {
        mode: raw.defenseFruit.mode || 'physical',
      };
    }
    clean.push(order);
  }
  return clean;
}

// Cleanup idle rooms after 2 hours
setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms.entries()) {
    const anyConnected =
      (room.seats.p1?.ws && room.seats.p1.ws.readyState === 1) ||
      (room.seats.p2?.ws && room.seats.p2.ws.readyState === 1);
    if (!anyConnected && now - room.lastActiveAt > 2 * 60 * 60 * 1000) {
      rooms.delete(code);
    }
  }
}, 10 * 60 * 1000).unref();

// =========================================================================
// HTTP + WEBSOCKET SERVER
// =========================================================================

export function createGameServer(opts = {}) {
  const port = opts.port ?? PORT;
  const host = opts.host ?? HOST;

  const server = http.createServer((req, res) => {
    const urlPath = (req.url || '/').split('?')[0];

    if (urlPath === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ status: 'ok', activeRooms: rooms.size }));
      return;
    }

    if (urlPath === '/api/server-info') {
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end(
        JSON.stringify({
          port,
          lanUrls: getLanUrls(port),
          publicUrl: publicTunnelUrl,
          activeRooms: rooms.size,
        })
      );
      return;
    }

    const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
    const fullPath = path.resolve(ROOT, rel);
    if (!fullPath.startsWith(ROOT)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }
    fs.readFile(fullPath, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }
      const ext = path.extname(fullPath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': 'no-cache',
      });
      res.end(data);
    });
  });

  const wss = new WebSocketServer({ server, path: '/ws' });

  // Protocol-level + JSON keepalive every 25s so cloud proxies never drop idle players
  const heartbeatInterval = setInterval(() => {
    for (const ws of wss.clients) {
      if (ws.isAlive === false) {
        ws.terminate();
        continue;
      }
      ws.isAlive = false;
      try {
        ws.ping();
      } catch {}
    }
  }, 25000);
  heartbeatInterval.unref();

  wss.on('close', () => clearInterval(heartbeatInterval));

  wss.on('connection', (ws) => {
    ws.roomCode = null;
    ws.seatPid = null;
    ws.isAlive = true;
    activeSockets.add(ws);
    ws.on('pong', () => {
      ws.isAlive = true;
    });

    ws.on('message', (buf) => {
      ws.isAlive = true;
      let msg;
      try {
        msg = JSON.parse(buf.toString('utf8'));
      } catch {
        return;
      }

      const type = msg.type;
      if (type === 'ping') {
        sendJson(ws, { type: 'pong' });
        return;
      }
      if (type === 'pong') return;

      // 1. Create Room
      if (type === 'create_room') {
        const trait = TRAITS[msg.trait] ? msg.trait : 'moon';
        const deck =
          msg.deck && validateDeckCounts(trait, msg.deck).valid
            ? msg.deck
            : { ...PRESET_DECKS[trait] };
        const code = genRoomCode();
        const token = genToken();
        const room = {
          code,
          status: 'lobby',
          lastActiveAt: Date.now(),
          match: null,
          seats: {
            p1: {
              token,
              name: String(msg.name || '玩家 A').slice(0, 16),
              trait,
              deck,
              ready: false,
              ws,
            },
            p2: null,
          },
        };
        rooms.set(code, room);
        ws.roomCode = code;
        ws.seatPid = 'p1';
        broadcastRoom(room);
        return;
      }

      // 2. Join / Reconnect Room
      if (type === 'join_room') {
        const code = String(msg.code || '').trim().toUpperCase();
        const room = rooms.get(code);
        if (!room) {
          sendJson(ws, { type: 'error', message: `找不到房間「${code}」，請確認房號是否正確` });
          return;
        }
        room.lastActiveAt = Date.now();

        // Check reconnect by token first
        if (msg.token) {
          for (const pid of ['p1', 'p2']) {
            const seat = room.seats[pid];
            if (seat && seat.token === msg.token) {
              seat.ws = ws;
              ws.roomCode = code;
              ws.seatPid = pid;
              broadcastRoom(room);
              return;
            }
          }
        }

        if (room.seats.p2 && room.seats.p2.ws && room.seats.p2.ws.readyState === 1) {
          sendJson(ws, { type: 'error', message: `房間「${code}」已滿（已有 2 位玩家）` });
          return;
        }

        if (room.status !== 'lobby') {
          sendJson(ws, { type: 'error', message: `房間「${code}」對局已進行中，無法以新身份加入` });
          return;
        }

        const trait = TRAITS[msg.trait] ? msg.trait : 'judgement';
        const deck =
          msg.deck && validateDeckCounts(trait, msg.deck).valid
            ? msg.deck
            : { ...PRESET_DECKS[trait] };
        const token = genToken();
        room.seats.p2 = {
          token,
          name: String(msg.name || '玩家 B').slice(0, 16),
          trait,
          deck,
          ready: false,
          ws,
        };
        ws.roomCode = code;
        ws.seatPid = 'p2';
        broadcastRoom(room);
        broadcastSfx(room, 'reveal');
        return;
      }

      // All subsequent actions require an active room & seat
      const room = ws.roomCode ? rooms.get(ws.roomCode) : null;
      const pid = ws.seatPid;
      if (!room || !pid || !room.seats[pid]) {
        sendJson(ws, { type: 'error', message: '尚未加入任何房間' });
        return;
      }
      room.lastActiveAt = Date.now();
      const seat = room.seats[pid];

      if (type === 'leave_room') {
        seat.ws = null;
        if (room.status === 'lobby') {
          if (pid === 'p2') {
            room.seats.p2 = null;
          } else if (pid === 'p1') {
            if (room.seats.p2) {
              // Promote p2 to p1
              room.seats.p1 = room.seats.p2;
              room.seats.p2 = null;
              if (room.seats.p1.ws) room.seats.p1.ws.seatPid = 'p1';
            } else {
              rooms.delete(room.code);
            }
          }
        }
        ws.roomCode = null;
        ws.seatPid = null;
        if (rooms.has(room.code)) broadcastRoom(room);
        return;
      }

      if (type === 'update_setup') {
        if (room.status !== 'lobby') return;
        if (typeof msg.name === 'string' && msg.name.trim()) {
          seat.name = msg.name.trim().slice(0, 16);
        }
        if (msg.trait && TRAITS[msg.trait]) {
          if (seat.trait !== msg.trait) {
            seat.trait = msg.trait;
            seat.deck = { ...PRESET_DECKS[msg.trait] };
            seat.ready = false;
          }
        }
        if (msg.deck) {
          const check = validateDeckCounts(seat.trait, msg.deck);
          if (check.valid) seat.deck = msg.deck;
        }
        if (typeof msg.ready === 'boolean') {
          seat.ready = msg.ready;
        }
        broadcastRoom(room);
        return;
      }

      if (type === 'start_remote_match') {
        if (pid !== 'p1') {
          sendJson(ws, { type: 'toast', message: '僅房主（玩家 A）可以點擊開始對戰' });
          return;
        }
        if (!room.seats.p1 || !room.seats.p2) {
          sendJson(ws, { type: 'toast', message: '請等待對手加入房間後再開始' });
          return;
        }
        if (!room.seats.p2.ready) {
          sendJson(ws, { type: 'toast', message: '請等待對手點擊「準備完成」' });
          return;
        }
        room.status = 'playing';
        room.match = createMatchState({
          mode: 'remote',
          p1Name: room.seats.p1.name,
          p2Name: room.seats.p2.name,
          p1Trait: room.seats.p1.trait,
          p2Trait: room.seats.p2.trait,
          p1Deck: room.seats.p1.deck,
          p2Deck: room.seats.p2.deck,
          p1IsAI: false,
          p2IsAI: false,
        });
        startNewRound(room.match);
        broadcastRoom(room);
        broadcastSfx(room, 'reveal');
        return;
      }

      if (type === 'back_to_room_lobby') {
        room.status = 'lobby';
        room.match = null;
        if (room.seats.p1) room.seats.p1.ready = false;
        if (room.seats.p2) room.seats.p2.ready = false;
        broadcastRoom(room);
        return;
      }

      const match = room.match;
      if (!match) return;

      if (type === 'declare_judgement') {
        const ok = declareNextJudgement(match, pid, Number(msg.slotIndex), msg.theme);
        if (!ok) {
          sendJson(ws, { type: 'toast', message: '審判宣告無效' });
          return;
        }
        broadcastRoom(room);
        return;
      }

      if (type === 'open_demon_gate') {
        const res = triggerDemonGateAction(match, pid);
        if (res.ok) {
          broadcastSfx(room, 'victory');
          broadcastRoom(room, { serverNotice: res.logs[0]?.text || '魔界之門已展開！' });
        }
        return;
      }

      if (type === 'submit_placement') {
        if (match.phase !== 'placement') return;
        if (match.placements[pid]) {
          sendJson(ws, { type: 'toast', message: '你已鎖定本輪排陣，等待對手中…' });
          return;
        }
        const cleanSlots = sanitizeClientSlotOrders(match, pid, msg.slots);
        if (!cleanSlots) {
          sendJson(ws, { type: 'toast', message: '排陣資料有誤，請重新確認 5 格卡牌' });
          return;
        }
        const res = submitPlacement(match, pid, cleanSlots);
        if (!res.valid) {
          sendJson(ws, { type: 'toast', message: res.error });
          return;
        }
        broadcastRoom(room);
        if (match.phase === 'resolving') {
          broadcastSfx(room, 'reveal');
        }
        return;
      }

      if (type === 'step_resolve') {
        if (match.phase !== 'resolving') return;
        const rep = stepResolveNextSlot(match);
        if (rep) {
          const hasDmg = rep.logs.some((l) => l.kind === 'damage');
          const hasDef = rep.logs.some((l) => l.kind === 'defense');
          const hasHeal = rep.logs.some((l) => l.kind === 'heal');
          if (match.phase === 'finished') broadcastSfx(room, 'victory');
          else if (hasDmg) broadcastSfx(room, 'clashHit');
          else if (hasDef) broadcastSfx(room, 'block');
          else if (hasHeal) broadcastSfx(room, 'heal');
          else broadcastSfx(room, 'cardPlace');
        }
        broadcastRoom(room);
        return;
      }

      if (type === 'resolve_all') {
        if (match.phase !== 'resolving') return;
        resolveAllRemainingSlots(match);
        broadcastSfx(room, match.phase === 'finished' ? 'victory' : 'clashHit');
        broadcastRoom(room);
        return;
      }

      if (type === 'next_round') {
        if (match.phase !== 'round_end') return;
        if (!match.nextRoundReady) match.nextRoundReady = { p1: false, p2: false };
        match.nextRoundReady[pid] = true;
        if (match.nextRoundReady.p1 && match.nextRoundReady.p2) {
          match.nextRoundReady = { p1: false, p2: false };
          startNewRound(match);
          broadcastRoom(room);
          broadcastSfx(room, 'reveal');
        } else {
          broadcastRoom(room);
        }
        return;
      }

      if (type === 'rematch') {
        room.match = createMatchState({
          mode: 'remote',
          p1Name: room.seats.p1.name,
          p2Name: room.seats.p2.name,
          p1Trait: room.seats.p1.trait,
          p2Trait: room.seats.p2.trait,
          p1Deck: room.seats.p1.deck,
          p2Deck: room.seats.p2.deck,
          p1IsAI: false,
          p2IsAI: false,
        });
        startNewRound(room.match);
        broadcastRoom(room);
        broadcastSfx(room, 'reveal');
        return;
      }
    });

    ws.on('close', () => {
      activeSockets.delete(ws);
      const room = ws.roomCode ? rooms.get(ws.roomCode) : null;
      const pid = ws.seatPid;
      if (room && pid && room.seats[pid] && room.seats[pid].ws === ws) {
        room.seats[pid].ws = null;
        broadcastRoom(room);
      }
    });
  });

  return { server, wss, port, host };
}

// Run directly when executed via `node server.mjs`
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { server, port, host } = createGameServer();
  server.listen(port, host, () => {
    console.log(`Sketchnote Card Duel Multiplayer Server running:`);
    console.log(`  Local : http://127.0.0.1:${port}/`);
    for (const u of getLanUrls(port)) {
      console.log(`  LAN   : ${u}/`);
    }
    if (publicTunnelUrl) {
      console.log(`  Public: ${publicTunnelUrl}/`);
    }
  });
}
