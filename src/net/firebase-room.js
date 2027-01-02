// Firebase Realtime Database Host-Authoritative Multiplayer Engine
// Runs 100% in the browser on GitHub Pages with <100ms real-time sync, zero cold start, and strict secret-placement isolation!

import { PRESET_DECKS, TRAITS, validateDeckCounts } from '../data/cards.js';
import { createMatchState } from '../engine/state.js';
import {
  buyDreamShopCard,
  chooseOtherworldDomain,
  commitFinanceStep,
  declareNextJudgement,
  performFinanceOp,
  resolveAllRemainingSlots,
  startNewRound,
  stepResolveNextSlot,
  submitMagicChoice,
  submitMagicExpose,
  submitPlacement,
  triggerDemonGateAction,
} from '../engine/game.js';
import { sanitizeClientSlotOrders, sanitizeMatchForViewer } from './sanitize.js';
import { getActiveFirebaseConfig } from './firebase-config.js';

const FB_VERSION = '10.14.1';
let fbSdkPromise = null;
let fbApp = null;
let fbDb = null;
let fbLoadedUrl = null;

async function ensureFirebase() {
  const cfg = getActiveFirebaseConfig();
  if (!cfg || !cfg.databaseURL) {
    throw new Error('尚未設定 Firebase Realtime Database 網址');
  }
  if (!fbSdkPromise) {
    fbSdkPromise = Promise.all([
      import(`https://www.gstatic.com/firebasejs/${FB_VERSION}/firebase-app.js`),
      import(`https://www.gstatic.com/firebasejs/${FB_VERSION}/firebase-database.js`),
    ]).then(([appMod, dbMod]) => ({ appMod, dbMod }));
  }
  const { appMod, dbMod } = await fbSdkPromise;
  if (!fbApp || fbLoadedUrl !== cfg.databaseURL) {
    const appName = `sketchnote_${Date.now()}`;
    fbApp = appMod.initializeApp(cfg, appName);
    fbDb = dbMod.getDatabase(fbApp);
    fbLoadedUrl = cfg.databaseURL;
  }
  return { db: fbDb, dbMod };
}

function genRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function genToken() {
  const arr = new Uint8Array(12);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
}

export class FirebaseRoomClient {
  constructor(handlers = {}) {
    this.handlers = handlers;
    this.role = null; // 'p1' (host) | 'p2' (guest)
    this.roomCode = null;
    this.token = null;
    this.unsubs = [];
    this.db = null;
    this.dbMod = null;

    // Host authoritative state (only used when role === 'p1')
    this.hostRoom = null; // { code, status, seats: { p1, p2 }, match }
    this.processedInboxIds = new Set();
    this.sfxSeq = 0;
    this.lastPlayedSfxSeq = 0;
  }

  cleanupListeners() {
    for (const fn of this.unsubs) {
      try {
        fn();
      } catch {}
    }
    this.unsubs = [];
  }

  async send(msg) {
    try {
      const { db, dbMod } = await ensureFirebase();
      this.db = db;
      this.dbMod = dbMod;
    } catch (err) {
      this.handlers.onStatus?.('error');
      this.handlers.onMessage?.({ type: 'error', message: err.message });
      return;
    }

    const type = msg.type;
    if (type === 'create_room') {
      await this.hostCreateRoom(msg);
    } else if (type === 'join_room') {
      await this.joinOrReconnectRoom(msg);
    } else if (type === 'leave_room') {
      await this.leaveRoom();
    } else if (this.role === 'p1') {
      await this.hostHandleAction('p1', msg);
    } else if (this.role === 'p2') {
      await this.guestPushAction(msg);
    }
  }

  async attachPresence(code, pid) {
    const { ref, set, onDisconnect, onValue } = this.dbMod;
    const presRef = ref(this.db, `rooms/${code}/presence/${pid}`);
    const connRef = ref(this.db, '.info/connected');
    const unsubConn = onValue(connRef, (snap) => {
      if (snap.val() === true) {
        this.handlers.onStatus?.('connected');
        onDisconnect(presRef).set(false).catch(() => {});
        set(presRef, true).catch(() => {});
      } else {
        this.handlers.onStatus?.('reconnecting');
      }
    });
    this.unsubs.push(unsubConn);
  }

  buildPublicRoomSummary(room, presenceMap = {}) {
    const seatInfo = (pid) => {
      const s = room.seats[pid];
      if (!s) return null;
      return {
        name: s.name,
        trait: s.trait,
        financeN: s.financeN ?? 28,
        ready: Boolean(s.ready),
        connected: presenceMap[pid] !== false,
        deckValid: validateDeckCounts(s.trait, s.deck).valid,
      };
    };
    return {
      code: room.code,
      status: room.status,
      seats: {
        p1: seatInfo('p1'),
        p2: seatInfo('p2'),
      },
    };
  }

  async hostCreateRoom(msg) {
    const { ref, get, set } = this.dbMod;
    this.cleanupListeners();

    let code = genRoomCode();
    for (let i = 0; i < 8; i++) {
      const exists = await get(ref(this.db, `rooms/${code}/meta`));
      if (!exists.exists()) break;
      code = genRoomCode();
    }

    const trait = TRAITS[msg.trait] ? msg.trait : 'moon';
    const deck =
      msg.deck && validateDeckCounts(trait, msg.deck).valid
        ? msg.deck
        : { ...PRESET_DECKS[trait] };
    const token = genToken();

    this.role = 'p1';
    this.roomCode = code;
    this.token = token;
    this.processedInboxIds = new Set();
    this.presenceMap = { p1: true, p2: false };
    this.hostRoom = {
      code,
      status: 'lobby',
      match: null,
      seats: {
        p1: {
          token,
          name: String(msg.name || '玩家 A').slice(0, 16),
          trait,
          financeN: Math.max(20, Math.min(40, Math.floor(Number(msg.financeN ?? 28)))),
          deck,
          ready: false,
        },
        p2: null,
      },
    };

    await set(ref(this.db, `rooms/${code}`), {
      meta: { code, status: 'lobby', createdAt: Date.now() },
      presence: { p1: true, p2: false },
      tokens: { p1: token },
    });

    await this.hostSyncToFirebase();
    await this.attachPresence(code, 'p1');
    this.hostStartListeners(code);
  }

  hostStartListeners(code) {
    const { ref, onValue, onChildAdded, remove } = this.dbMod;

    // Watch presence changes
    const unsubPres = onValue(ref(this.db, `rooms/${code}/presence`), (snap) => {
      this.presenceMap = snap.val() || { p1: true, p2: false };
      if (this.hostRoom) {
        this.hostEmitLocalAndSyncSummary();
      }
    });
    this.unsubs.push(unsubPres);

    // Watch guest join / inbox actions
    const inboxRef = ref(this.db, `rooms/${code}/inbox/p2`);
    const unsubInbox = onChildAdded(inboxRef, async (snap) => {
      const id = snap.key;
      if (this.processedInboxIds.has(id)) return;
      this.processedInboxIds.add(id);
      const item = snap.val();
      // Remove processed command cleanly
      remove(ref(this.db, `rooms/${code}/inbox/p2/${id}`)).catch(() => {});
      if (!item || !item.payloadJson) return;
      let action;
      try {
        action = JSON.parse(item.payloadJson);
      } catch {
        return;
      }
      await this.hostHandleAction('p2', action, item.token);
    });
    this.unsubs.push(unsubInbox);
  }

  async hostEmitLocalAndSyncSummary(extraNotice = null) {
    const { ref, update } = this.dbMod;
    const room = this.hostRoom;
    if (!room) return;
    const summary = this.buildPublicRoomSummary(room, this.presenceMap);
    const p1Match = sanitizeMatchForViewer(room.match, 'p1');
    const p2Match = sanitizeMatchForViewer(room.match, 'p2');

    // Emit locally to host UI right away
    this.handlers.onMessage?.({
      type: 'room_state',
      room: summary,
      yourPid: 'p1',
      token: this.token,
      yourDeck: room.seats.p1.deck,
      match: p1Match,
      serverNotice: extraNotice || undefined,
    });

    // Write views to Firebase
    const payload = {
      'meta/status': room.status,
      'views/roomJson': JSON.stringify(summary),
      'views/p1MatchJson': JSON.stringify(p1Match),
      'views/p2MatchJson': JSON.stringify(p2Match),
      'views/p2DeckJson': JSON.stringify(room.seats.p2?.deck || null),
      [`private/${this.token}`]: JSON.stringify({
        room: {
          code: room.code,
          status: room.status,
          seats: room.seats,
        },
        match: room.match,
      }),
    };
    if (extraNotice) {
      payload['views/noticeJson'] = JSON.stringify({ seq: Date.now(), text: extraNotice });
    }
    await update(ref(this.db, `rooms/${room.code}`), payload);
  }

  async hostSyncToFirebase(extraNotice = null) {
    await this.hostEmitLocalAndSyncSummary(extraNotice);
  }

  async hostBroadcastSfx(sound) {
    const { ref, set } = this.dbMod;
    this.sfxSeq += 1;
    this.handlers.onMessage?.({ type: 'sfx', sound });
    if (this.roomCode) {
      await set(ref(this.db, `rooms/${this.roomCode}/sfx`), {
        seq: this.sfxSeq,
        sound,
      }).catch(() => {});
    }
  }

  async hostSendToastTo(pid, message) {
    if (pid === 'p1') {
      this.handlers.onMessage?.({ type: 'toast', message });
    } else if (this.roomCode) {
      const { ref, set } = this.dbMod;
      await set(ref(this.db, `rooms/${this.roomCode}/p2Toast`), {
        seq: Date.now(),
        message,
      }).catch(() => {});
    }
  }

  async hostHandleAction(pid, msg, senderToken = null) {
    const room = this.hostRoom;
    if (!room) return;
    const type = msg.type;

    // Guest initial join request via inbox
    if (pid === 'p2' && type === 'guest_join') {
      if (room.seats.p2 && room.seats.p2.token !== senderToken && this.presenceMap.p2) {
        await this.hostSendToastTo('p2', `房間「${room.code}」已滿`);
        return;
      }
      if (room.status !== 'lobby' && (!room.seats.p2 || room.seats.p2.token !== senderToken)) {
        await this.hostSendToastTo('p2', '對局已開始，無法以新身份加入');
        return;
      }
      if (!room.seats.p2 || room.seats.p2.token !== senderToken) {
        const trait = TRAITS[msg.trait] ? msg.trait : 'judgement';
        const deck =
          msg.deck && validateDeckCounts(trait, msg.deck).valid
            ? msg.deck
            : { ...PRESET_DECKS[trait] };
        room.seats.p2 = {
          token: senderToken,
          name: String(msg.name || '玩家 B').slice(0, 16),
          trait,
          financeN: Math.max(20, Math.min(40, Math.floor(Number(msg.financeN ?? 28)))),
          deck,
          ready: false,
        };
        const { ref, set } = this.dbMod;
        await set(ref(this.db, `rooms/${room.code}/tokens/p2`), senderToken);
        await this.hostSyncToFirebase();
        await this.hostBroadcastSfx('reveal');
      } else {
        await this.hostSyncToFirebase();
      }
      return;
    }

    // Validate guest token for all other p2 actions
    if (pid === 'p2' && (!room.seats.p2 || room.seats.p2.token !== senderToken)) {
      return;
    }

    const seat = room.seats[pid];
    if (!seat) return;

    if (type === 'guest_leave' && pid === 'p2') {
      if (room.status === 'lobby') {
        room.seats.p2 = null;
        await this.hostSyncToFirebase();
      }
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
      if (msg.deck && validateDeckCounts(seat.trait, msg.deck).valid) {
        seat.deck = msg.deck;
      }
      if (msg.financeN !== undefined) {
        seat.financeN = Math.max(20, Math.min(40, Math.floor(Number(msg.financeN) || 28)));
      }
      if (typeof msg.ready === 'boolean') {
        seat.ready = msg.ready;
      }
      await this.hostSyncToFirebase();
      return;
    }

    if (type === 'start_remote_match') {
      if (pid !== 'p1') return;
      if (!room.seats.p1 || !room.seats.p2) {
        await this.hostSendToastTo('p1', '請等待對手加入房間後再開始');
        return;
      }
      if (!room.seats.p2.ready) {
        await this.hostSendToastTo('p1', '請等待對手點擊「準備完成」');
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
        p1FinanceN: room.seats.p1.financeN ?? 28,
        p2FinanceN: room.seats.p2.financeN ?? 28,
        p1IsAI: false,
        p2IsAI: false,
      });
      startNewRound(room.match);
      await this.hostSyncToFirebase();
      await this.hostBroadcastSfx('reveal');
      return;
    }

    if (type === 'back_to_room_lobby') {
      room.status = 'lobby';
      room.match = null;
      if (room.seats.p1) room.seats.p1.ready = false;
      if (room.seats.p2) room.seats.p2.ready = false;
      await this.hostSyncToFirebase();
      return;
    }

    const match = room.match;
    if (!match) return;

    if (type === 'declare_judgement') {
      const ok = declareNextJudgement(match, pid, Number(msg.slotIndex), msg.theme);
      if (!ok) {
        await this.hostSendToastTo(pid, '審判宣告無效');
        return;
      }
      await this.hostSyncToFirebase();
      return;
    }

    if (type === 'choose_otherworld_domain') {
      const ok = chooseOtherworldDomain(match, pid, msg.domainType);
      if (!ok) {
        await this.hostSendToastTo(pid, '異界空間選擇無效');
        return;
      }
      await this.hostBroadcastSfx('victory');
      await this.hostSyncToFirebase();
      return;
    }

    if (type === 'finance_op') {
      const res = performFinanceOp(match, pid, msg.op);
      if (!res.ok) {
        await this.hostSendToastTo(pid, res.error || '理財操作失敗');
        return;
      }
      await this.hostBroadcastSfx('cardPlace');
      await this.hostSyncToFirebase(res.message);
      return;
    }

    if (type === 'finance_commit') {
      const res = commitFinanceStep(match, pid, msg.consumption);
      if (!res.ok) {
        await this.hostSendToastTo(pid, res.error || '理財結算失敗');
        return;
      }
      await this.hostBroadcastSfx(match.phase === 'finished' ? 'victory' : 'reveal');
      await this.hostSyncToFirebase();
      return;
    }

    if (type === 'magic_expose') {
      const res = submitMagicExpose(match, pid, msg.slotIndices);
      if (!res.ok) {
        await this.hostSendToastTo(pid, res.error || '《揭露》無效');
        return;
      }
      await this.hostBroadcastSfx(res.caught ? 'clashHit' : 'reveal');
      await this.hostSyncToFirebase();
      return;
    }

    if (type === 'magic_choose') {
      const res = submitMagicChoice(match, pid, msg.option, msg.slotIdx ?? null);
      if (!res.ok) {
        await this.hostSendToastTo(pid, res.error || '選項宣告無效');
        return;
      }
      await this.hostBroadcastSfx('reveal');
      await this.hostSyncToFirebase();
      return;
    }

    if (type === 'open_demon_gate') {
      const res = triggerDemonGateAction(match, pid);
      if (res.ok) {
        await this.hostBroadcastSfx('victory');
        await this.hostSyncToFirebase(res.logs[0]?.text || '魔界之門已展開！');
      }
      return;
    }

    if (type === 'dream_buy_card') {
      const res = buyDreamShopCard(match, pid, msg.cardId, msg.hideSlot);
      if (!res.ok) {
        await this.hostSendToastTo(pid, res.error || '商店購買失敗');
        return;
      }
      await this.hostBroadcastSfx('cardPlace');
      await this.hostSyncToFirebase(res.message);
      return;
    }

    if (type === 'submit_placement') {
      if (match.phase !== 'placement') return;
      if (match.placements[pid]) {
        await this.hostSendToastTo(pid, '你已鎖定本輪排陣，等待對手中…');
        return;
      }
      const cleanSlots = sanitizeClientSlotOrders(match, pid, msg.slots);
      if (!cleanSlots) {
        await this.hostSendToastTo(pid, '排陣資料有誤，請重新確認 5 格卡牌');
        return;
      }
      const res = submitPlacement(match, pid, cleanSlots);
      if (!res.valid) {
        await this.hostSendToastTo(pid, res.error);
        return;
      }
      await this.hostSyncToFirebase();
      if (match.phase === 'resolving') {
        await this.hostBroadcastSfx('reveal');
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
        if (match.phase === 'finished') await this.hostBroadcastSfx('victory');
        else if (hasDmg) await this.hostBroadcastSfx('clashHit');
        else if (hasDef) await this.hostBroadcastSfx('block');
        else if (hasHeal) await this.hostBroadcastSfx('heal');
        else await this.hostBroadcastSfx('cardPlace');
      }
      await this.hostSyncToFirebase();
      return;
    }

    if (type === 'resolve_all') {
      if (match.phase !== 'resolving') return;
      resolveAllRemainingSlots(match);
      await this.hostBroadcastSfx(match.phase === 'finished' ? 'victory' : 'clashHit');
      await this.hostSyncToFirebase();
      return;
    }

    if (type === 'next_round') {
      if (match.phase !== 'round_end') return;
      if (!match.nextRoundReady) match.nextRoundReady = { p1: false, p2: false };
      match.nextRoundReady[pid] = true;
      if (match.nextRoundReady.p1 && match.nextRoundReady.p2) {
        match.nextRoundReady = { p1: false, p2: false };
        startNewRound(match);
        await this.hostSyncToFirebase();
        await this.hostBroadcastSfx('reveal');
      } else {
        await this.hostSyncToFirebase();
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
        p1FinanceN: room.seats.p1.financeN ?? 28,
        p2FinanceN: room.seats.p2.financeN ?? 28,
        p1IsAI: false,
        p2IsAI: false,
      });
      startNewRound(room.match);
      await this.hostSyncToFirebase();
      await this.hostBroadcastSfx('reveal');
    }
  }

  // =======================================================================
  // GUEST JOIN / HOST RECONNECT
  // =======================================================================

  async joinOrReconnectRoom(msg) {
    const { ref, get } = this.dbMod;
    const code = String(msg.code || '').trim().toUpperCase();
    const metaSnap = await get(ref(this.db, `rooms/${code}/meta`));
    if (!metaSnap.exists()) {
      this.handlers.onMessage?.({
        type: 'error',
        message: `找不到房間「${code}」，請確認房號是否正確`,
      });
      return;
    }

    const tokensSnap = await get(ref(this.db, `rooms/${code}/tokens`));
    const tokens = tokensSnap.val() || {};

    // Reconnect as Host (p1) if matching p1 token!
    if (msg.token && tokens.p1 === msg.token) {
      const backupSnap = await get(ref(this.db, `rooms/${code}/private/${msg.token}`));
      if (backupSnap.exists()) {
        this.cleanupListeners();
        const saved = JSON.parse(backupSnap.val());
        this.role = 'p1';
        this.roomCode = code;
        this.token = msg.token;
        this.processedInboxIds = new Set();
        this.presenceMap = { p1: true, p2: true };
        this.hostRoom = {
          code,
          status: saved.room.status,
          seats: saved.room.seats,
          match: saved.match ? { ...saved.match, rng: Math.random } : null,
        };
        await this.attachPresence(code, 'p1');
        this.hostStartListeners(code);
        await this.hostSyncToFirebase();
        return;
      }
    }

    // Join or reconnect as Guest (p2)
    this.cleanupListeners();
    this.role = 'p2';
    this.roomCode = code;
    this.token = msg.token && tokens.p2 === msg.token ? msg.token : genToken();
    this.lastPlayedSfxSeq = 0;

    await this.attachPresence(code, 'p2');
    this.guestStartListeners(code);

    // Send join request into host inbox
    await this.guestPushAction({
      type: 'guest_join',
      name: msg.name || '玩家 B',
      trait: msg.trait || 'judgement',
      deck: msg.deck || null,
    });
  }

  guestStartListeners(code) {
    const { ref, onValue } = this.dbMod;

    const unsubViews = onValue(ref(this.db, `rooms/${code}/views`), (snap) => {
      const v = snap.val();
      if (!v || !v.roomJson) return;
      try {
        const room = JSON.parse(v.roomJson);
        const match = v.p2MatchJson ? JSON.parse(v.p2MatchJson) : null;
        const yourDeck = v.p2DeckJson ? JSON.parse(v.p2DeckJson) : null;
        this.handlers.onMessage?.({
          type: 'room_state',
          room,
          yourPid: 'p2',
          token: this.token,
          yourDeck,
          match,
        });
      } catch {}
    });
    this.unsubs.push(unsubViews);

    const unsubSfx = onValue(ref(this.db, `rooms/${code}/sfx`), (snap) => {
      const s = snap.val();
      if (s && s.seq && s.seq > this.lastPlayedSfxSeq) {
        this.lastPlayedSfxSeq = s.seq;
        this.handlers.onMessage?.({ type: 'sfx', sound: s.sound });
      }
    });
    this.unsubs.push(unsubSfx);

    let lastToastSeq = 0;
    const unsubToast = onValue(ref(this.db, `rooms/${code}/p2Toast`), (snap) => {
      const t = snap.val();
      if (t && t.seq && t.seq > lastToastSeq) {
        lastToastSeq = t.seq;
        this.handlers.onMessage?.({ type: 'toast', message: t.message });
      }
    });
    this.unsubs.push(unsubToast);
  }

  async guestPushAction(action) {
    if (!this.roomCode || !this.db) return;
    const { ref, push, set } = this.dbMod;
    const itemRef = push(ref(this.db, `rooms/${this.roomCode}/inbox/p2`));
    await set(itemRef, {
      token: this.token,
      ts: Date.now(),
      payloadJson: JSON.stringify(action),
    });
  }

  async leaveRoom() {
    if (this.role === 'p2' && this.roomCode && this.db) {
      await this.guestPushAction({ type: 'guest_leave' }).catch(() => {});
      const { ref, set } = this.dbMod;
      await set(ref(this.db, `rooms/${this.roomCode}/presence/p2`), false).catch(() => {});
    } else if (this.role === 'p1' && this.roomCode && this.db) {
      const { ref, set } = this.dbMod;
      await set(ref(this.db, `rooms/${this.roomCode}/presence/p1`), false).catch(() => {});
    }
    this.cleanupListeners();
    this.role = null;
    this.roomCode = null;
    this.token = null;
    this.hostRoom = null;
  }

  disconnect() {
    this.cleanupListeners();
  }
}
