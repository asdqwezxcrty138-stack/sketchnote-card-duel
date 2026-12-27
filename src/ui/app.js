import {
  CARDS,
  CHRONOS_ATTACK_ELEMENTS,
  ELEMENTS,
  MANSION_BY_ID,
  MOON_PHASES,
  PALACES,
  PRESET_DECKS,
  SHIELD_ELEMENTS,
  TRAITS,
  validateDeckCounts,
} from '../data/cards.js';
import { createMatchState, fmtNum, syncMaxHp } from '../engine/state.js';
import {
  declareNextJudgement,
  resolveAllRemainingSlots,
  startNewRound,
  stepResolveNextSlot,
  submitPlacement,
  triggerDemonGateAction,
} from '../engine/game.js';
import { aiBuildPlacement, aiDeclareNextJudgement } from '../ai/bot.js';
import { sfx } from '../audio/foley.js';
import { RemoteClient } from '../net/client.js';
import { FirebaseRoomClient } from '../net/firebase-room.js';
import {
  clearLocalFirebaseConfig,
  getActiveFirebaseConfig,
  isFirebaseConfigured,
  isHardcodedFirebase,
  parseFirebaseConfigInput,
  saveLocalFirebaseConfig,
} from '../net/firebase-config.js';
import { getIconSvg } from './icons.js';

const appEl = document.getElementById('app');

// Parse optional ?room=XXXX invite link
const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
const initialRoomParam = urlParams ? (urlParams.get('room') || '').trim().toUpperCase() : '';

// Application UI state
const ui = {
  screen: 'lobby', // 'lobby' | 'battle'
  mode: initialRoomParam ? 'remote' : 'ai', // 'ai' | 'hotseat' | 'sandbox' | 'remote'
  p1Name: '玩家 A',
  p2Name: 'AI 對手',
  p1Trait: 'moon',
  p2Trait: 'judgement',
  p1Deck: { ...PRESET_DECKS.moon },
  p2Deck: { ...PRESET_DECKS.judgement },

  match: null,
  activePid: 'p1', // whose placement is currently being edited
  draftSlots: {
    p1: [null, null, null, null, null],
    p2: [null, null, null, null, null],
  },
  selectedCardUid: null, // click hand card -> then click target slot!
  selectedSlotIdx: null, // optional: click empty slot -> then click hand card
  hotseatCurtain: null, // null | { nextPid, reason }

  // Remote multiplayer state
  remote: {
    status: 'idle', // 'idle' | 'connected' | 'reconnecting' | 'disconnected' | 'error'
    serverOrigin: '', // optional manual server origin (used only if opened via file://)
    serverInfo: null, // { publicUrl, lanUrls, port }
    fbConfigDraft: '',
    showFbConfig: false,
    nickname: initialRoomParam ? '玩家 B' : '玩家 A',
    trait: initialRoomParam ? 'judgement' : 'moon',
    deck: { ...(initialRoomParam ? PRESET_DECKS.judgement : PRESET_DECKS.moon) },
    joinCode: initialRoomParam,
    room: null, // { code, status, seats: { p1, p2 } }
    yourPid: null, // 'p1' | 'p2'
    token: null,
    lastSyncedRound: 0,
  },

  // Modals
  deckEditorPid: null, // 'p1' | 'p2' | 'remote' | null
  slotModal: null, // { pid, slotIdx } | null
  rulesModal: false,
  rulesTab: 'base',
  autoPlaying: false,
  autoTimer: null,
  muted: false,
  toast: null,
  toastTimer: null,
};

function showToast(msg) {
  ui.toast = msg;
  clearTimeout(ui.toastTimer);
  render();
  ui.toastTimer = setTimeout(() => {
    ui.toast = null;
    render();
  }, 3000);
}

function stopAutoPlay() {
  ui.autoPlaying = false;
  if (ui.autoTimer) {
    clearTimeout(ui.autoTimer);
    ui.autoTimer = null;
  }
}

function resetDrafts() {
  ui.draftSlots = {
    p1: [null, null, null, null, null],
    p2: [null, null, null, null, null],
  };
  ui.selectedCardUid = null;
  ui.selectedSlotIdx = null;
}

// =========================================================================
// REMOTE WEBSOCKET CLIENT
// =========================================================================

const remoteHandlers = {
  onStatus(st) {
    ui.remote.status = st;
    if (st === 'error') {
      showToast('遠端連線失敗，請檢查 Firebase Database 網址或規則設定');
    }
    render();
  },
  onMessage(msg) {
    if (msg.type === 'error') {
      showToast(msg.message || '遠端操作失敗');
      return;
    }
    if (msg.type === 'toast') {
      showToast(msg.message);
      return;
    }
    if (msg.type === 'sfx') {
      const fn = sfx[msg.sound];
      if (typeof fn === 'function') fn.call(sfx);
      return;
    }
    if (msg.type === 'server_info') {
      ui.remote.serverInfo = { ...(ui.remote.serverInfo || {}), publicUrl: msg.publicUrl };
      render();
      return;
    }
    if (msg.type === 'room_state') {
      ui.remote.room = msg.room;
      ui.remote.yourPid = msg.yourPid;
      ui.remote.token = msg.token;
      wsClient.setSession(msg.room.code, msg.token);
      if (msg.yourDeck) ui.remote.deck = msg.yourDeck;

      try {
        sessionStorage.setItem(
          'sketchnote_remote_session',
          JSON.stringify({ code: msg.room.code, token: msg.token })
        );
      } catch {}

      if (msg.serverNotice) showToast(msg.serverNotice);

      if (msg.room.status === 'playing' && msg.match) {
        const enteringBattle = ui.screen !== 'battle';
        const roundChanged = msg.match.round !== ui.remote.lastSyncedRound;
        ui.match = msg.match;
        ui.activePid = msg.yourPid;
        ui.screen = 'battle';
        if (roundChanged || enteringBattle) {
          ui.remote.lastSyncedRound = msg.match.round;
          resetDrafts();
          ui.slotModal = null;
        }
        if (enteringBattle) {
          render({ scrollTop: true, scrollLogBottom: true });
        } else {
          render({ scrollLogBottom: true });
        }
      } else {
        ui.match = null;
        ui.remote.lastSyncedRound = 0;
        ui.screen = 'lobby';
        render({ scrollTop: true });
      }
      return;
    }
  },
};

const wsClient = new RemoteClient(remoteHandlers);
const firebaseClient = new FirebaseRoomClient(remoteHandlers);

function isGitHubPagesHost() {
  return typeof window !== 'undefined' && window.location.hostname.endsWith('github.io');
}

function useFirebaseTransport() {
  return isFirebaseConfigured() || isGitHubPagesHost();
}

const remoteClient = {
  send(payload, customOrigin = null) {
    if (useFirebaseTransport()) {
      if (!isFirebaseConfigured()) {
        showToast('請先在上方填入你的 Firebase Realtime Database 網址');
        return;
      }
      firebaseClient.send(payload);
    } else {
      wsClient.send(payload, customOrigin);
    }
  },
  setSession(code, token) {
    wsClient.setSession(code, token);
  },
};

async function fetchServerInfo() {
  if (typeof window === 'undefined' || !window.location.protocol.startsWith('http') || isGitHubPagesHost()) return;
  try {
    const res = await fetch('/api/server-info');
    if (res.ok) {
      ui.remote.serverInfo = await res.json();
      render();
    }
  } catch {}
}

function getInviteUrl(roomCode) {
  let baseUrl = '';
  if (typeof window !== 'undefined' && window.location.protocol.startsWith('http')) {
    if (ui.remote.serverInfo?.publicUrl) {
      baseUrl = ui.remote.serverInfo.publicUrl.replace(/\/+$/, '') + '/';
    } else {
      baseUrl = `${window.location.origin}${window.location.pathname}`;
    }
  } else {
    baseUrl = (ui.remote.serverOrigin || 'http://127.0.0.1:4173').replace(/\/+$/, '') + '/';
  }

  const params = new URLSearchParams();
  params.set('room', roomCode);
  const activeFb = getActiveFirebaseConfig();
  if (activeFb && activeFb.databaseURL && !isHardcodedFirebase()) {
    params.set('fb', activeFb.databaseURL);
  }
  return `${baseUrl}?${params.toString()}`;
}

function isRemoteBattle() {
  return ui.mode === 'remote' && ui.remote.room && ui.match;
}

function getPerspectivePids() {
  if (isRemoteBattle() && ui.remote.yourPid === 'p2') {
    return { bottomPid: 'p2', topPid: 'p1' };
  }
  return { bottomPid: 'p1', topPid: 'p2' };
}

// =========================================================================
// LOCAL MATCH LIFECYCLE
// =========================================================================

function startMatch() {
  stopAutoPlay();
  const p2Name = ui.mode === 'ai' ? 'AI 對手' : ui.p2Name || '玩家 B';
  ui.match = createMatchState({
    mode: ui.mode,
    p1Name: ui.p1Name || '玩家 A',
    p2Name,
    p1Trait: ui.p1Trait,
    p2Trait: ui.p2Trait,
    p1Deck: ui.p1Deck,
    p2Deck: ui.p2Deck,
    p1IsAI: false,
    p2IsAI: ui.mode === 'ai',
  });
  ui.screen = 'battle';
  ui.activePid = 'p1';
  ui.hotseatCurtain = null;
  resetDrafts();
  beginRoundFlow();
  sfx.reveal();
  render({ scrollTop: true });
}

function beginRoundFlow() {
  stopAutoPlay();
  resetDrafts();
  startNewRound(ui.match);
  for (const pid of ['p1', 'p2']) {
    const p = ui.match.players[pid];
    if (p.isAI && p.trait === 'judgement' && p.judgement.nextSlot === null) {
      const dec = aiDeclareNextJudgement(ui.match, pid);
      declareNextJudgement(ui.match, pid, dec.slot, dec.theme);
    }
  }
  ui.activePid = 'p1';
  ui.hotseatCurtain = null;
}

// =========================================================================
// MANUAL CLICK-CARD -> CHOOSE-SLOT PLACEMENT
// =========================================================================

function getUsedCardUids(pid) {
  const set = new Set();
  for (const o of ui.draftSlots[pid]) {
    if (o && o.card) set.add(o.card.uid);
  }
  return set;
}

function findHandCardByUid(pid, uid) {
  if (!ui.match || !uid) return null;
  const p = ui.match.players[pid];
  return [...p.hand, ...p.judgement.derivedHand].find((c) => c.uid === uid) || null;
}

function canPlaceCardInSlot(pid, card, slotIdx) {
  const p = ui.match.players[pid];
  const judgeSlot = p.trait === 'judgement' ? p.judgement.currentSlot : null;
  const isJudgeCard = CARDS[card.cardId]?.category === 'judgement';
  if (isJudgeCard) {
    return judgeSlot === slotIdx
      ? { ok: true }
      : { ok: false, reason: `審判牌只能放入第 ${(judgeSlot ?? 0) + 1} 格（審判格）` };
  }
  if (judgeSlot === slotIdx) {
    return { ok: false, reason: `第 ${slotIdx + 1} 格為審判格，請放審判牌（有罪／無罪／不予評價）` };
  }
  return { ok: true };
}

function putCardIntoSlot(pid, card, slotIdx) {
  const check = canPlaceCardInSlot(pid, card, slotIdx);
  if (!check.ok) {
    showToast(check.reason);
    return;
  }
  // If card was already placed in another slot, clear old slot first
  for (let i = 0; i < 5; i++) {
    if (ui.draftSlots[pid][i]?.card?.uid === card.uid) {
      ui.draftSlots[pid][i] = null;
    }
  }
  const order = { card };
  if (card.cardId === 'element_shield') {
    order.shieldElement = 'fire';
  }
  ui.draftSlots[pid][slotIdx] = order;
  ui.selectedCardUid = null;
  ui.selectedSlotIdx = null;
  sfx.cardPlace();

  if (card.cardId === 'element_shield') {
    ui.slotModal = { pid, slotIdx };
  }
  render();
}

function handleHandCardClick(pid, card) {
  // If user already chose an empty target slot first, place directly into that slot
  if (ui.selectedSlotIdx !== null) {
    putCardIntoSlot(pid, card, ui.selectedSlotIdx);
    return;
  }
  // Otherwise toggle selection so user can pick ANY slot they want!
  if (ui.selectedCardUid === card.uid) {
    ui.selectedCardUid = null;
    sfx.cardRemove();
  } else {
    ui.selectedCardUid = card.uid;
    sfx.cardPlace();
  }
  render();
}

function handleSlotClick(pid, slotIdx) {
  // If a hand card is currently selected, place it directly into THIS slot (swapping if occupied)!
  if (ui.selectedCardUid) {
    const card = findHandCardByUid(pid, ui.selectedCardUid);
    if (card) {
      putCardIntoSlot(pid, card, slotIdx);
      return;
    }
    ui.selectedCardUid = null;
  }

  // No hand card selected:
  const existing = ui.draftSlots[pid][slotIdx];
  if (existing && existing.card) {
    ui.slotModal = { pid, slotIdx };
    render();
  } else {
    ui.selectedSlotIdx = ui.selectedSlotIdx === slotIdx ? null : slotIdx;
    render();
  }
}

function removeSlotCard(pid, slotIdx) {
  if (!ui.draftSlots[pid][slotIdx]) return;
  ui.draftSlots[pid][slotIdx] = null;
  sfx.cardRemove();
  render();
}

function autoFillPlacement(pid) {
  const slots = aiBuildPlacement(ui.match, pid);
  ui.draftSlots[pid] = slots;
  ui.selectedCardUid = null;
  ui.selectedSlotIdx = null;
  sfx.cardPlace();
  render();
}

function serializeSlotsForRemote(slots) {
  return slots.map((o) => ({
    cardUid: o.card.uid,
    shieldElement: o.shieldElement || null,
    useTianqing: Boolean(o.useTianqing),
    repayDebt: Boolean(o.repayDebt),
    targetTimeMark: o.targetTimeMark || null,
    attackFruit: o.attackFruit || null,
    defenseFruit: o.defenseFruit || null,
  }));
}

function confirmActivePlacement() {
  const pid = ui.activePid;
  const slots = ui.draftSlots[pid];

  // Remote mode: send to authoritative server!
  if (isRemoteBattle()) {
    if (slots.some((s) => !s || !s.card)) {
      showToast('必須排滿 5 個行動格');
      return;
    }
    remoteClient.send({
      type: 'submit_placement',
      slots: serializeSlotsForRemote(slots),
    });
    ui.selectedCardUid = null;
    ui.selectedSlotIdx = null;
    sfx.cardPlace();
    render();
    return;
  }

  const res = submitPlacement(ui.match, pid, slots);
  if (!res.valid) {
    showToast(res.error);
    return;
  }
  ui.selectedCardUid = null;
  ui.selectedSlotIdx = null;

  if (ui.mode === 'ai') {
    const aiSlots = aiBuildPlacement(ui.match, 'p2');
    const aiRes = submitPlacement(ui.match, 'p2', aiSlots);
    if (!aiRes.valid) {
      showToast('AI 排陣錯誤：' + aiRes.error);
      return;
    }
    sfx.reveal();
  } else if (ui.mode === 'hotseat') {
    const otherPid = pid === 'p1' ? 'p2' : 'p1';
    if (!ui.match.placements[otherPid]) {
      ui.activePid = otherPid;
      ui.hotseatCurtain = {
        nextPid: otherPid,
        reason: `${ui.match.players[pid].name} 已完成暗置排陣，請交給 ${ui.match.players[otherPid].name} 操作`,
      };
    } else {
      sfx.reveal();
    }
  } else if (ui.mode === 'sandbox') {
    const otherPid = pid === 'p1' ? 'p2' : 'p1';
    if (!ui.match.placements[otherPid]) {
      ui.activePid = otherPid;
      showToast(`${ui.match.players[pid].name} 已鎖定，請繼續為 ${ui.match.players[otherPid].name} 排陣`);
    } else {
      sfx.reveal();
    }
  }
  render();
}

function stepResolveOne() {
  if (!ui.match || ui.match.phase !== 'resolving') return;
  if (isRemoteBattle()) {
    remoteClient.send({ type: 'step_resolve' });
    return;
  }
  const rep = stepResolveNextSlot(ui.match);
  if (rep) {
    const hasDmg = rep.logs.some((l) => l.kind === 'damage');
    const hasDef = rep.logs.some((l) => l.kind === 'defense');
    const hasHeal = rep.logs.some((l) => l.kind === 'heal');
    if (ui.match.phase === 'finished') sfx.victory();
    else if (hasDmg) sfx.clashHit();
    else if (hasDef) sfx.block();
    else if (hasHeal) sfx.heal();
    else sfx.cardPlace();
  }
  render();
  const logBox = document.querySelector('.log-list');
  if (logBox) logBox.scrollTop = logBox.scrollHeight;
}

function toggleAutoResolve() {
  if (ui.autoPlaying) {
    stopAutoPlay();
    render();
    return;
  }
  ui.autoPlaying = true;
  render();
  const tick = () => {
    if (!ui.autoPlaying || !ui.match || ui.match.phase !== 'resolving') {
      stopAutoPlay();
      render();
      return;
    }
    stepResolveOne();
    if (ui.match.phase === 'resolving') {
      ui.autoTimer = setTimeout(tick, 950);
    } else {
      stopAutoPlay();
      render();
    }
  };
  tick();
}

function resolveAllNow() {
  stopAutoPlay();
  if (isRemoteBattle()) {
    remoteClient.send({ type: 'resolve_all' });
    return;
  }
  resolveAllRemainingSlots(ui.match);
  if (ui.match.phase === 'finished') sfx.victory();
  else sfx.clashHit();
  render();
  const logBox = document.querySelector('.log-list');
  if (logBox) logBox.scrollTop = logBox.scrollHeight;
}

// =========================================================================
// RENDERERS
// =========================================================================

function renderTopbar() {
  const inBattle = ui.screen === 'battle' && ui.match;
  const phaseLabels = {
    declare_judgement: '宣告下輪審判',
    placement: '階段二：暗置排陣',
    resolving: '階段四：逐格同時結算',
    round_end: '階段六：輪次結束',
    finished: '對局結束',
  };

  return `
    <header class="topbar">
      <div class="topbar-left">
        <div class="ribbon-banner">
          ${inBattle ? `第 ${ui.match.round} 輪` : '01 測試對戰台'}
        </div>
        ${
          inBattle
            ? `<span class="round-pill">${ui.match.round} / ${ui.match.maxRounds} 輪</span>
               <span class="hl-yellow" style="font-weight:700;font-size:0.9rem;">${phaseLabels[ui.match.phase] || ''}</span>
               ${
                 isRemoteBattle()
                   ? `<span class="chip green"><span class="conn-dot ${ui.remote.status === 'connected' ? '' : 'off'}"></span> 房號 ${ui.remote.room.code}</span>`
                   : ''
               }`
            : `<span class="hl-yellow" style="font-weight:700;font-size:0.95rem;">明牌手牌 · 暗置行動 · 同時結算</span>`
        }
      </div>
      <div class="topbar-right">
        <button class="btn btn-sm" data-action="open-rules">📖 規則速查表</button>
        <button class="btn btn-sm" data-action="toggle-mute">${ui.muted ? '🔇 靜音' : '🔊 音效'}</button>
        ${
          inBattle
            ? isRemoteBattle()
              ? `<button class="btn btn-sm" data-action="remote-back-lobby">↩ 返回房間</button>`
              : `<button class="btn btn-sm" data-action="back-lobby">↩ 返回設定</button>`
            : ''
        }
      </div>
    </header>
  `;
}

function renderRemoteLobbySection() {
  const r = ui.remote;
  const isFileProto = typeof window !== 'undefined' && !window.location.protocol.startsWith('http');
  const fbCfg = getActiveFirebaseConfig();
  const usingFb = useFirebaseTransport();
  const needFbSetup = usingFb && !fbCfg;

  // If NOT yet in a room: show Create / Join panel
  if (!r.room) {
    let savedSession = null;
    try {
      const raw = sessionStorage.getItem('sketchnote_remote_session');
      if (raw) savedSession = JSON.parse(raw);
    } catch {}

    return `
      <section class="sketch-box taped remote-panel">
        <div class="panel-head" style="flex-wrap:wrap;gap:8px;">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span class="ribbon-banner">🌐 遠端多人對戰連線</span>
            <span class="chip ${fbCfg ? 'green' : 'yellow'}">
              ${fbCfg ? '🔥 Firebase 即時連線就緒（免伺服器・秒開）' : isGitHubPagesHost() ? '⚙️ 請先填入 Firebase Database 網址' : '🔌 本機 WebSocket 模式（也可改接 Firebase）'}
            </span>
          </div>
          <button class="btn btn-xs" data-action="toggle-fb-config">
            ${ui.remote.showFbConfig || needFbSetup ? '✕ 收合 Firebase 設定' : '🔥 Firebase 設定'}
          </button>
        </div>

        ${
          ui.remote.showFbConfig || needFbSetup
            ? `
          <div style="margin:10px 0 14px;padding:12px 14px;background:#FFF9E0;border:2px dashed var(--ink);border-radius:10px;font-size:0.84rem;line-height:1.55;">
            <div style="font-weight:700;margin-bottom:4px;">🔥 Firebase Realtime Database 連線設定（GitHub Pages 永久免冷啟動）</div>
            <div>到 <a href="https://console.firebase.google.com/" target="_blank" rel="noopener">Firebase Console</a> → 建立專案 → <strong>Realtime Database</strong>（選新加坡 <code>asia-southeast1</code>，測試模式啟動）→ 複製資料庫網址貼在下方：</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
              <input class="remote-input" style="flex:1;min-width:260px;" placeholder="貼上 https://你的專案-default-rtdb.asia-southeast1.firebasedatabase.app 或整段 firebaseConfig" value="${r.fbConfigDraft || fbCfg?.databaseURL || ''}" data-input="fb-config" />
              <button class="btn btn-primary btn-sm" data-action="save-fb-config">✓ 儲存並啟用 Firebase</button>
              ${fbCfg && !isHardcodedFirebase() ? `<button class="btn btn-sm" data-action="clear-fb-config">清除</button>` : ''}
            </div>
            ${
              fbCfg
                ? `<div style="margin-top:6px;color:var(--green);font-weight:700;">✓ 目前連線資料庫：<code>${fbCfg.databaseURL}</code></div>`
                : ''
            }
          </div>
        `
            : ''
        }

        ${
          isFileProto && !fbCfg
            ? `
          <div style="margin-bottom:12px;padding:10px 12px;background:#FFF7D6;border:1.8px solid var(--ink);border-radius:8px;font-size:0.84rem;">
            <strong>提示：</strong>你目前是直接雙擊本機檔案開啟，請填入上方 Firebase 網址，或輸入本機伺服器網址：
            <input class="remote-input" style="margin-left:8px;width:260px;" placeholder="http://127.0.0.1:4173" value="${r.serverOrigin}" data-input="remote-server" />
          </div>
        `
            : ''
        }

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin-top:10px;">
          <div style="padding:14px;border:2px dashed var(--ink);border-radius:10px;background:var(--paper);">
            <div style="font-weight:700;font-size:1rem;margin-bottom:8px;">1. 你的玩家暱稱</div>
            <input class="remote-input" style="width:100%;margin-bottom:12px;" maxlength="16" value="${r.nickname}" data-input="remote-nick" placeholder="輸入暱稱" />
            <button class="btn btn-primary" style="width:100%;" data-action="remote-create" ${needFbSetup ? 'disabled' : ''}>🏠 建立遠端新房間</button>
          </div>

          <div style="padding:14px;border:2px dashed var(--ink);border-radius:10px;background:var(--paper);">
            <div style="font-weight:700;font-size:1rem;margin-bottom:8px;">2. 輸入房號加入朋友的房間</div>
            <div style="display:flex;gap:8px;margin-bottom:10px;">
              <input class="remote-input" style="flex:1;text-transform:uppercase;letter-spacing:0.15em;" maxlength="6" value="${r.joinCode}" data-input="remote-code" placeholder="4 碼房號（如 K7P2）" />
              <button class="btn btn-primary" data-action="remote-join" ${needFbSetup ? 'disabled' : ''}>🚀 加入房間</button>
            </div>
            ${
              savedSession
                ? `<button class="btn btn-sm" style="width:100%;" data-action="remote-reconnect" data-code="${savedSession.code}" data-token="${savedSession.token}">⚡ 重新連回原房間（${savedSession.code}）</button>`
                : `<div style="font-size:0.78rem;color:var(--ink-soft);">收到邀請連結（含 <code>?room=XXXX</code>）會自動帶入房號！</div>`
            }
          </div>
        </div>
      </section>
    `;
  }

  // Inside a Remote Waiting Room!
  const myPid = r.yourPid;
  const oppPid = myPid === 'p1' ? 'p2' : 'p1';
  const mySeat = r.room.seats[myPid];
  const oppSeat = r.room.seats[oppPid];
  const inviteUrl = getInviteUrl(r.room.code);
  const deckValid = validateDeckCounts(mySeat.trait, r.deck);

  return `
    <section class="sketch-box taped remote-panel">
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;">
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
          <span style="font-weight:700;">房間代碼：</span>
          <span class="remote-room-code">${r.room.code}</span>
          <button class="btn btn-primary btn-sm" data-action="remote-copy-link">📋 複製邀請連結</button>
        </div>
        <button class="btn btn-danger btn-sm" data-action="remote-leave">✕ 離開房間</button>
      </div>

      <div style="padding:8px 12px;background:#FFFDF0;border:1.8px dashed var(--ink);border-radius:8px;font-size:0.82rem;margin-bottom:16px;word-break:break-all;">
        <strong>分享連結給朋友：</strong> <code>${inviteUrl}</code>
        ${
          !r.serverInfo?.publicUrl && inviteUrl.includes('127.0.0.1')
            ? `<div style="color:var(--red);margin-top:4px;">💡 若朋友不在同一台電腦，請雙擊資料夾內的 <code>啟動遠端多人對戰.bat</code>（或執行 <code>npm run host:public</code>），即可自動產生公開 HTTPS 遠端連線網址！</div>`
            : ''
        }
      </div>

      <div class="setup-grid" style="margin-bottom:16px;">
        <div class="sketch-box player-setup-panel">
          <div class="panel-head">
            <div style="display:flex;align-items:center;gap:8px;">
              ${getIconSvg('playerLeft', 42)}
              <div>
                <div style="font-weight:700;font-size:1.05rem;">${mySeat.name}（你 · ${myPid === 'p1' ? '房主 A' : '玩家 B'}）</div>
                <div style="font-size:0.8rem;color:var(--ink-soft);">特性：${TRAITS[mySeat.trait].name} ｜ 牌庫 ${deckValid.total}/60</div>
              </div>
            </div>
            <button class="btn btn-sm" data-action="open-deck" data-pid="remote">🃏 編輯 60 張牌組</button>
          </div>
          <div class="trait-grid">
            ${Object.values(TRAITS)
              .map(
                (t) => `
              <button class="trait-option ${mySeat.trait === t.id ? 'selected' : ''}" data-action="remote-pick-trait" data-trait="${t.id}">
                <div class="trait-option-top">
                  ${getIconSvg(t.badgeIcon, 22)}
                  <span>${t.name}</span>
                  <span class="trait-cat">${t.category}</span>
                </div>
                <div class="trait-option-desc">${t.summary}</div>
              </button>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="sketch-box player-setup-panel" style="display:flex;flex-direction:column;justify-content:center;">
          ${
            oppSeat
              ? `
            <div style="text-align:center;padding:16px;">
              ${getIconSvg('playerRight', 58)}
              <h3 style="margin:8px 0 6px;">${oppSeat.name}（${oppPid === 'p1' ? '房主 A' : '對手 B'}）</h3>
              <div style="margin-bottom:10px;">
                <span class="chip ${oppSeat.connected ? 'green' : 'red'}"><span class="conn-dot ${oppSeat.connected ? '' : 'off'}"></span> ${oppSeat.connected ? '已連線' : '斷線重連中'}</span>
                <span class="chip yellow">${TRAITS[oppSeat.trait].name}</span>
                <span class="chip ${oppSeat.ready ? 'green' : ''}">${oppSeat.ready ? '✓ 已準備完成' : '⏳ 挑選牌組中…'}</span>
              </div>
              <p style="font-size:0.84rem;color:var(--ink-soft);margin:0;">${TRAITS[oppSeat.trait].summary}</p>
            </div>
          `
              : `
            <div style="text-align:center;padding:28px 16px;color:var(--ink-soft);">
              ${getIconSvg('playerRight', 54)}
              <h3 style="margin:10px 0 6px;color:var(--ink);">等待對手加入房間…</h3>
              <p style="font-size:0.86rem;">請將上方的<strong>邀請連結</strong>或房號 <strong>${r.room.code}</strong> 傳給朋友即可即時連線！</p>
            </div>
          `
          }
        </div>
      </div>

      <div class="lobby-cta" style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
        ${
          myPid === 'p2'
            ? `<button class="btn ${mySeat.ready ? '' : 'btn-primary'}" data-action="remote-toggle-ready">${mySeat.ready ? '✕ 取消準備' : '✓ 準備完成'}</button>`
            : `<button class="btn btn-primary" data-action="remote-start" ${oppSeat && oppSeat.ready && deckValid.valid ? '' : 'disabled'}>
                 ⚔️ ${!oppSeat ? '等待對手加入…' : !oppSeat.ready ? '等待對手點擊準備…' : '開始遠端對戰！'}
               </button>`
        }
      </div>
    </section>
  `;
}

function renderLobby() {
  const modes = [
    {
      id: 'ai',
      title: '單人對戰 AI',
      desc: '你操作玩家 A，AI 會讀取雙方明牌並依照特性邏輯思考排陣與克制。',
    },
    {
      id: 'hotseat',
      title: '雙人熱座對戰',
      desc: '兩位玩家在同一台電腦輪流排陣，附帶遮蔽幕防止偷看。',
    },
    {
      id: 'sandbox',
      title: '雙邊測試沙盒',
      desc: '同時自由控制玩家 A 與 B，附帶血量／資源快速調整工具。',
    },
    {
      id: 'remote',
      title: '🌐 遠端多人對戰',
      desc: '建立房號或透過連結邀請朋友跨網路即時 1v1 心理博弈對戰！',
    },
  ];

  const renderPlayerPanel = (pid) => {
    const isP1 = pid === 'p1';
    const curTrait = isP1 ? ui.p1Trait : ui.p2Trait;
    const deck = isP1 ? ui.p1Deck : ui.p2Deck;
    const valid = validateDeckCounts(curTrait, deck);
    const label = isP1 ? '玩家 A（下方我方）' : ui.mode === 'ai' ? 'AI 對手（上方敵方）' : '玩家 B（上方敵方）';

    return `
      <section class="sketch-box taped player-setup-panel">
        <div class="panel-head">
          <div style="display:flex;align-items:center;gap:8px;">
            ${getIconSvg(isP1 ? 'playerLeft' : 'playerRight', 44)}
            <div>
              <div style="font-weight:700;font-size:1.08rem;">${label}</div>
              <div style="font-size:0.8rem;color:var(--ink-soft);">初始血量：${TRAITS[curTrait].startHp} ｜ 牌庫：${valid.total} 張</div>
            </div>
          </div>
          <button class="btn btn-sm" data-action="open-deck" data-pid="${pid}">🃏 編輯 60 張牌組</button>
        </div>
        <div class="trait-grid">
          ${Object.values(TRAITS)
            .map(
              (t) => `
            <button class="trait-option ${curTrait === t.id ? 'selected' : ''}" data-action="pick-trait" data-pid="${pid}" data-trait="${t.id}">
              <div class="trait-option-top">
                ${getIconSvg(t.badgeIcon, 24)}
                <span>${t.name}</span>
                <span class="trait-cat">${t.category}</span>
              </div>
              <div class="trait-option-desc">${t.summary}</div>
            </button>
          `
            )
            .join('')}
        </div>
      </section>
    `;
  };

  return `
    <main class="lobby-wrap">
      <div class="sketch-box lobby-hero">
        ${getIconSvg('playerLeft', 64)}
        <div class="lobby-hero-title">
          <span class="hl-circle">1 vs 1</span>
          <h1><span class="hl-yellow">心理博弈卡牌對戰</span></h1>
          <p class="lobby-hero-sub">完整實作《基礎規則 v1.2》與五大專屬特性：《月華一》《審判一》《星宿一》《時序一》《善惡一》</p>
        </div>
        ${getIconSvg('playerRight', 64)}
      </div>

      <div class="mode-bar">
        ${modes
          .map(
            (m) => `
          <div class="mode-card ${ui.mode === m.id ? 'active' : ''}" data-action="pick-mode" data-mode="${m.id}">
            <div class="mode-card-title">${ui.mode === m.id ? '✦ ' : ''}${m.title}</div>
            <div class="mode-card-desc">${m.desc}</div>
          </div>
        `
          )
          .join('')}
      </div>

      ${
        ui.mode === 'remote'
          ? renderRemoteLobbySection()
          : `
        <div class="setup-grid">
          ${renderPlayerPanel('p1')}
          ${renderPlayerPanel('p2')}
        </div>

        <div class="lobby-cta">
          <button class="btn btn-primary" data-action="start-match">⚔️ 開始對戰測試！</button>
        </div>
      `
      }
    </main>
  `;
}

function renderTraitResources(p, pid, isSelfActive) {
  const chips = [];

  if (p.enchant && p.enchant.stacks > 0) {
    const el = ELEMENTS[p.enchant.element];
    chips.push(`<span class="chip yellow">✨ ${el.short}附魔 ×${p.enchant.stacks}</span>`);
  }
  if (p.armorBreakTurns > 0) chips.push(`<span class="chip red">💔 破甲 (${p.armorBreakTurns})</span>`);
  if (p.shackleTurns > 0) chips.push(`<span class="chip purple">🔒 禁錮 (${p.shackleTurns})</span>`);
  if (p.nextActionNullified) chips.push(`<span class="chip dark">⛔ 下格無效化</span>`);

  if (p.judgement.publicOpinion > 0) chips.push(`<span class="chip yellow">📣 輿論 ×${p.judgement.publicOpinion}</span>`);
  if (p.virtueSin.salvation > 0) chips.push(`<span class="chip blue">🕊️ 超渡 ×${p.virtueSin.salvation} (-${Math.min(100, p.virtueSin.salvation * 2)}%)</span>`);
  if (p.virtueSin.karmaFire > 0) chips.push(`<span class="chip red">🔥 業火 ×${p.virtueSin.karmaFire} (+${p.virtueSin.karmaFire}%)</span>`);
  if (p.virtueSin.offering > 0) chips.push(`<span class="chip red">🩸 祭品 ×${fmtNum(p.virtueSin.offering)}</span>`);
  if (p.virtueSin.shadowSplitTurns > 0) chips.push(`<span class="chip purple">👤 分影 (${p.virtueSin.shadowSplitTurns})</span>`);
  if (p.virtueSin.tauntedByShadow) chips.push(`<span class="chip dark">👁️ 被嘲諷</span>`);
  if (p.chronos.timeFlawTurns > 0) chips.push(`<span class="chip blue">⏱️ 時隙破綻 +3 (${p.chronos.timeFlawTurns})</span>`);
  if (p.chronos.soulBar > 0) chips.push(`<span class="chip purple">👻 靈魂血條 ${fmtNum(p.chronos.soulBar)}（負血免死）</span>`);
  if (p.chronos.timeMarks.length > 0) {
    for (const tm of p.chronos.timeMarks) {
      chips.push(`<span class="chip blue">📸 時間標記${tm.slotIdx === 1 ? '一' : '二'} (${tm.remainingTurns}格: ${tm.snapshot.label})</span>`);
    }
  }

  if (p.trait === 'moon') {
    chips.push(`<span class="chip dark">🌙 月 ×${p.moon.stacks}</span>`);
    if (p.moon.nightfallCount > 0) {
      const rate = Math.min(100, 50 * Math.pow(1.3, p.moon.nightfallCount));
      chips.push(`<span class="chip purple">🌃 夜幕閃避 ${rate.toFixed(0)}%</span>`);
    }
    const phasesHtml = p.moon.phases
      .map((ph, i) => {
        const info = MOON_PHASES[ph];
        const isCur = ui.match.phase === 'resolving' && ui.match.currentSlotIndex === i;
        return `<span class="moon-dot ${ph} ${isCur ? 'active-slot' : ''}" data-note-moon="${ph}" data-note-slot="${i + 1}">#${i + 1}${info.short}</span>`;
      })
      .join('');
    chips.push(`<span class="moon-phases-bar">${p.moon.isNight ? '【夜幕】' : '【白晝】'}${phasesHtml}</span>`);
  }

  if (p.trait === 'judgement') {
    const j = p.judgement;
    chips.push(`<span class="chip yellow">⚖️ 威望 ${j.prestige}${j.authority ? ' ★權威' : ''}</span>`);
    chips.push(`<span class="chip red">⚠️ 不公 ${j.injustice}${j.unrighteous ? ' ☠不義' : ''}</span>`);
    if (j.currentSlot !== null) {
      const showTheme =
        Boolean(j.currentTheme) &&
        (isSelfActive ||
          ui.mode === 'sandbox' ||
          (ui.match.phase === 'resolving' && ui.match.currentSlotIndex > j.currentSlot) ||
          ui.match.phase === 'round_end' ||
          ui.match.phase === 'finished');
      const tTxt = showTheme ? (j.currentTheme === 'forbid_attack' ? '禁止攻擊' : '禁止治療') : '主題隱藏';
      chips.push(`<span class="chip yellow">📜 審判格 #${j.currentSlot + 1}（${tTxt}）</span>`);
    }
  }

  if (p.trait === 'constellation') {
    const c = p.constellation;
    const palName = c.palace ? PALACES[c.palace].name : '未進宮';
    chips.push(`<span class="chip green">✨ ${palName}</span>`);
    if (c.spirits.length > 0) {
      const spTxt = c.spirits.map((s) => (s.heaven ? PALACES[s.palace].heavenSpiritName : PALACES[s.palace].spiritName)).join(' + ');
      chips.push(`<span class="chip yellow">🐉 召喚：${spTxt}</span>`);
    }
    chips.push(
      `<span class="chip">木${c.fourSymbols.wood} / 水${c.fourSymbols.water} / 金${c.fourSymbols.metal} / 火${c.fourSymbols.fire}</span>`
    );
    if (c.beimingShieldTurns > 0) chips.push(`<span class="chip blue">🛡️ 北冥玄盾 (${c.beimingShieldTurns})</span>`);
    if (c.nirvana) chips.push(`<span class="chip red">🔥 涅槃就緒</span>`);
    const prog = Object.values(PALACES)
      .map((pal) => {
        const cnt = pal.mansions.filter((m) => c.marks.includes(m.id)).length;
        return `${pal.short[0]}${cnt}/7`;
      })
      .join(' ');
    chips.push(`<span class="chip" title="目前已收集七宿進度">⭐ ${prog}</span>`);
  }

  if (p.trait === 'chronos') {
    const ch = p.chronos;
    chips.push(`<span class="chip blue">⏳ 閉環 ${ch.causeLoop}${ch.causeLoop >= 6 ? ' (15格)' : '/6'}</span>`);
    if (ch.debts.length === 0) {
      chips.push(`<span class="chip green">✓ 無因果債務</span>`);
    } else {
      for (const d of ch.debts) {
        const lbl =
          d.type === 'attack' ? '物債' : d.type === 'attr_attack' ? '屬債' : d.type === 'defense' ? '防債' : '盾債';
        chips.push(`<span class="chip red">📜 ${lbl}×${d.layers} (${d.remainingTurns}格)</span>`);
      }
    }
  }

  if (p.trait === 'virtue_sin') {
    const vs = p.virtueSin;
    const stateMap = {
      none: '無狀態',
      saint: '【聖人】',
      heaven_lord: '【天界之主】',
      demon: '【惡魔】',
      demon_lord: '【魔界之主】',
    };
    chips.push(`<span class="chip yellow">☯ ${stateMap[vs.state]}${vs.corrupted ? '（墮化）' : ''}</span>`);
    chips.push(`<span class="chip">功德 ${vs.merit} ｜ 罪孽 ${vs.sin}</span>`);
    if (vs.state === 'heaven_lord') chips.push(`<span class="chip yellow">⚡ 天威 ${vs.heavenMight}</span>`);
    if (vs.saintRoundDR) chips.push(`<span class="chip blue">🛡️ 聖減20%</span>`);
    if (vs.state === 'demon' || vs.state === 'demon_lord') {
      chips.push(`<span class="chip red">🩸 血池 ${fmtNum(vs.bloodPool)}</span>`);
    }
    if (vs.demons.length > 0) {
      chips.push(`<span class="chip dark">👹 魔物：${vs.demons.map((d) => d.name).join('、')}</span>`);
    }
    if (
      vs.state === 'demon' &&
      vs.bloodPool >= 45 &&
      (isSelfActive || ui.mode === 'sandbox') &&
      ui.match.phase === 'placement'
    ) {
      chips.push(
        `<button class="btn btn-xs btn-primary" data-action="open-demon-gate" data-pid="${pid}">🔥 展開【魔界之門】(${Math.floor(vs.bloodPool / 15)} 隻)</button>`
      );
    }
  }

  return chips.join('');
}

function renderCardHtml(card, opts = {}) {
  const { playable = false, used = false, selected = false, compact = false, pid = 'p1', derived = false } = opts;
  const def = CARDS[card.cardId];
  if (!def) return '';
  let markHtml = '';
  if (card.mansionMark) {
    const m = MANSION_BY_ID[card.mansionMark];
    markHtml = `<span class="card-mark-tag mansion">★ ${m.name}</span>`;
  } else if (card.vsMark) {
    markHtml = `<span class="card-mark-tag ${card.vsMark}">${card.vsMark === 'justice' ? '☀ 正義' : '⚔ 殺戮'}</span>`;
  } else if (card.causeMark) {
    markHtml = `<span class="card-mark-tag cause">${card.causeMark === 'attack' ? '因．攻' : '因．防'}</span>`;
  }

  return `
    <div class="game-card ${compact ? 'compact' : ''} ${playable ? 'playable' : ''} ${used ? 'used' : ''} ${selected ? 'selected' : ''} ${derived ? 'derived' : ''}"
         ${playable ? `data-action="play-hand-card" data-pid="${pid}" data-uid="${card.uid}"` : ''}
         data-note-card="${card.cardId}"
         ${card.mansionMark ? `data-note-mansion="${card.mansionMark}"` : ''}
         ${card.vsMark ? `data-note-vs="${card.vsMark}"` : ''}
         ${card.causeMark ? `data-note-cause="${card.causeMark}"` : ''}>
      <div class="card-cat-bar ${def.category}"></div>
      ${getIconSvg(def.icon, compact ? 24 : 28)}
      <div class="card-title">${def.name}</div>
      ${compact ? '' : `<div class="card-desc">${def.shortDesc}</div>`}
      ${markHtml}
    </div>
  `;
}

function isPlayerCurrentlyEditing(pid) {
  const m = ui.match;
  if (!m || m.phase !== 'placement' || ui.hotseatCurtain) return false;
  if (isRemoteBattle()) {
    return pid === ui.remote.yourPid && !m.lockedStatus?.[pid];
  }
  return ui.activePid === pid;
}

function renderPlayerHud(pid, isTop) {
  const m = ui.match;
  const p = m.players[pid];
  const isEditingThis = isPlayerCurrentlyEditing(pid);
  const isSelfLockedRemote = isRemoteBattle() && pid === ui.remote.yourPid && m.lockedStatus?.[pid];
  const hpPct = p.maxHp > 0 ? Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100)) : 0;
  const soulPct = p.maxHp > 0 ? Math.max(0, Math.min(100, (p.chronos.soulBar / p.maxHp) * 100)) : 0;
  // Only grey out own placed cards (NEVER grey out opponent's locked cards before simultaneous reveal!)
  const usedUids = isEditingThis
    ? getUsedCardUids(pid)
    : isSelfLockedRemote && m.placements[pid]
      ? new Set(m.placements[pid].map((o) => o?.card?.uid).filter(Boolean))
      : new Set();

  const handCards = p.hand;
  const derivedCards = isEditingThis && p.judgement.derivedHand.length > 0 ? p.judgement.derivedHand : [];
  const selectedCard = isEditingThis && ui.selectedCardUid ? findHandCardByUid(pid, ui.selectedCardUid) : null;

  const remoteConnBadge =
    isRemoteBattle() && isTop
      ? (() => {
          const s = ui.remote.room.seats[pid];
          return s
            ? `<span class="chip ${s.connected ? 'green' : 'red'}" style="font-size:0.72rem;"><span class="conn-dot ${s.connected ? '' : 'off'}"></span> ${s.connected ? '線上' : '斷線'}</span>`
            : '';
        })()
      : '';

  return `
    <section class="sketch-box player-hud">
      <div class="hud-top">
        <div class="hud-identity">
          ${getIconSvg(isTop ? 'playerRight' : 'playerLeft', 40)}
          <div>
            <div class="hud-name">${p.name} ${p.isAI ? '<span style="font-size:0.74rem;color:var(--ink-soft);">(AI)</span>' : ''} ${remoteConnBadge}</div>
            <span class="trait-badge">${TRAITS[p.trait].name}</span>
          </div>
        </div>
        <div class="hp-wrap">
          <div class="hp-label-row">
            <span>生命值 HP</span>
            <span class="hp-num">${fmtNum(p.hp)} / ${fmtNum(p.maxHp)}${p.chronos.soulBar > 0 ? ` (+${fmtNum(p.chronos.soulBar)} 靈魂)` : ''}</span>
          </div>
          <div class="hp-track">
            <div class="hp-fill ${hpPct <= 30 ? 'low' : ''}" style="width:${hpPct}%"></div>
            ${
              soulPct > 0
                ? `<div class="hp-soul" style="left:${hpPct}%;width:${Math.min(100 - hpPct, soulPct)}%"></div>`
                : ''
            }
          </div>
        </div>
        <div class="deck-counters">
          <span class="deck-pill">牌庫 ${p.deck.length}</span>
          <span class="deck-pill">棄牌 ${p.discard.length}</span>
        </div>
      </div>

      <div class="status-strip">
        ${renderTraitResources(p, pid, isEditingThis || (isRemoteBattle() && pid === ui.remote.yourPid))}
      </div>

      ${
        handCards.length > 0 || derivedCards.length > 0
          ? `
        <div>
          <div class="hand-label">
            <span>${getIconSvg('eye', 16)} ${isTop ? '對手公開明牌手牌' : '我方公開明牌手牌'}（${handCards.length} 張${derivedCards.length ? ` ＋ 3 張審判牌` : ''}）</span>
            ${
              isEditingThis
                ? selectedCard
                  ? `<span class="hl-yellow" style="color:var(--ink);">已選《${CARDS[selectedCard.cardId].name}》→ 請點擊上方任意行動格放入（點牌取消）</span>`
                  : `<span style="color:var(--ink);">點擊卡牌選擇後，再點選要放入的行動格</span>`
                : ''
            }
          </div>
          <div class="hand-strip">
            ${derivedCards
              .map((c) =>
                renderCardHtml(c, {
                  playable: isEditingThis,
                  used: usedUids.has(c.uid),
                  selected: isEditingThis && ui.selectedCardUid === c.uid,
                  compact: false,
                  pid,
                  derived: true,
                })
              )
              .join('')}
            ${handCards
              .map((c) =>
                renderCardHtml(c, {
                  playable: isEditingThis,
                  used: usedUids.has(c.uid),
                  selected: isEditingThis && ui.selectedCardUid === c.uid,
                  compact: isTop && !isEditingThis,
                  pid,
                })
              )
              .join('')}
          </div>
        </div>
      `
          : ''
      }
    </section>
  `;
}

function renderSlotBox(pid, slotIdx) {
  const m = ui.match;
  const p = m.players[pid];
  const isResolvingOrDone = m.phase === 'resolving' || m.phase === 'round_end' || m.phase === 'finished';
  const isEditing = isPlayerCurrentlyEditing(pid);
  const judgeSlot = p.trait === 'judgement' ? p.judgement.currentSlot : null;
  const isJudgeSlot = judgeSlot === slotIdx;

  const lockedOrder = m.placements[pid] ? m.placements[pid][slotIdx] : null;
  const draftOrder = ui.draftSlots[pid][slotIdx];
  const isRemoteSelfLocked = isRemoteBattle() && pid === ui.remote.yourPid && m.lockedStatus?.[pid];
  const isRemoteOppLocked = isRemoteBattle() && pid !== ui.remote.yourPid && m.lockedStatus?.[pid];

  // Opponent facedown during placement
  if (!isResolvingOrDone && !isEditing && !isRemoteSelfLocked) {
    if (lockedOrder || isRemoteOppLocked || (ui.mode === 'sandbox' && draftOrder)) {
      return `
        <div class="slot-box facedown">
          <div class="facedown-q">?</div>
          <div style="font-size:0.72rem;font-weight:700;">已暗置鎖定</div>
        </div>
      `;
    }
    return `
      <div class="slot-box facedown" style="opacity:0.72;">
        <div class="facedown-q">?</div>
        <div style="font-size:0.72rem;">推演中…</div>
      </div>
    `;
  }

  const order = isResolvingOrDone || isRemoteSelfLocked ? lockedOrder : draftOrder;

  // Check if user currently holds a selected hand card to drop into this slot
  const holdingCard = isEditing && ui.selectedCardUid ? findHandCardByUid(pid, ui.selectedCardUid) : null;
  const validDrop = holdingCard ? canPlaceCardInSlot(pid, holdingCard, slotIdx).ok : false;
  const targetCls = holdingCard ? (validDrop ? 'slot-target-ready' : 'slot-target-invalid') : '';

  if (!order || !order.card) {
    const isTarget = ui.selectedSlotIdx === slotIdx;
    return `
      <div class="slot-box empty ${isTarget ? 'target-active' : ''} ${targetCls}"
           ${isEditing ? `data-action="click-slot" data-pid="${pid}" data-slot="${slotIdx}"` : ''}>
        <div style="font-size:0.84rem;font-weight:700;">${isJudgeSlot ? '⚖️ 審判格' : `第 ${slotIdx + 1} 格`}</div>
        <div style="font-size:0.72rem;">
          ${holdingCard ? (validDrop ? `點此放入《${CARDS[holdingCard.cardId].name}》` : '不可放此格') : isJudgeSlot ? '請放審判牌' : '點擊放牌'}
        </div>
      </div>
    `;
  }

  const def = CARDS[order.card.cardId];
  const tags = [];
  if (order.shieldElement) {
    tags.push(`<span class="slot-mini-tag blue">${ELEMENTS[order.shieldElement].short}盾</span>`);
  }
  if (order.repayDebt) {
    tags.push(`<span class="slot-mini-tag purple">還債${order.targetTimeMark ? `#${order.targetTimeMark}` : ''}</span>`);
  }
  if (order.attackFruit) {
    tags.push(`<span class="slot-mini-tag red">攻果 ${ELEMENTS[order.attackFruit.element].short}${order.attackFruit.amount}</span>`);
  }
  if (order.defenseFruit) {
    const mName = order.defenseFruit.mode === 'physical' ? '物' : ELEMENTS[order.defenseFruit.mode].short;
    tags.push(`<span class="slot-mini-tag blue">防果 ${mName}</span>`);
  }
  if (order.useTianqing) {
    tags.push(`<span class="slot-mini-tag">⚡天傾</span>`);
  }
  if (order.card.mansionMark) {
    tags.push(`<span class="slot-mini-tag">${MANSION_BY_ID[order.card.mansionMark].short}</span>`);
  }
  if (order.card.vsMark) {
    tags.push(`<span class="slot-mini-tag ${order.card.vsMark === 'slaughter' ? 'red' : ''}">${order.card.vsMark === 'justice' ? '正義' : '殺戮'}</span>`);
  }

  const noteExtras = [];
  if (order.shieldElement) noteExtras.push(`鎖定防守：${ELEMENTS[order.shieldElement].name}盾`);
  if (order.repayDebt) noteExtras.push(`還債模式${order.targetTimeMark ? `（目標：時間標記${order.targetTimeMark === 1 ? '一' : '二'}）` : ''}`);
  if (order.attackFruit) noteExtras.push(`附掛《攻擊．果》：${ELEMENTS[order.attackFruit.element].name} ${order.attackFruit.amount} 傷`);
  if (order.defenseFruit) noteExtras.push(`附掛《防禦．果》：${order.defenseFruit.mode === 'physical' ? '物理防禦' : ELEMENTS[order.defenseFruit.mode].name + '防禦'}`);
  if (order.useTianqing) noteExtras.push('宣告終結技【天傾】');

  return `
    <div class="slot-box filled ${targetCls}"
         ${isEditing ? `data-action="click-slot" data-pid="${pid}" data-slot="${slotIdx}"` : ''}
         data-note-card="${order.card.cardId}"
         ${order.card.mansionMark ? `data-note-mansion="${order.card.mansionMark}"` : ''}
         ${order.card.vsMark ? `data-note-vs="${order.card.vsMark}"` : ''}
         ${order.card.causeMark ? `data-note-cause="${order.card.causeMark}"` : ''}
         ${noteExtras.length ? `data-note-extra="${noteExtras.join('｜').replace(/"/g, '&quot;')}"` : ''}
         ${isEditing ? `data-note-hint="${holdingCard ? '點擊替換此格卡牌' : '點擊修改設定或退回手牌'}"` : ''}>
      ${getIconSvg(def.icon, 28)}
      <div class="card-title">${def.name}</div>
      ${tags.length ? `<div class="slot-meta-badges">${tags.join('')}</div>` : ''}
      ${holdingCard && validDrop ? `<div style="font-size:0.65rem;color:var(--ink);font-weight:700;">↻ 點擊替換</div>` : ''}
    </div>
  `;
}

function renderClashBoard() {
  const m = ui.match;
  const { bottomPid, topPid } = getPerspectivePids();
  const pActive = m.players[ui.activePid];
  const filledCount = ui.draftSlots[ui.activePid].filter(Boolean).length;
  const remoteWaitingLock = isRemoteBattle() && m.phase === 'placement' && m.lockedStatus?.[ui.remote.yourPid];
  const remoteWaitingDeclare =
    isRemoteBattle() &&
    m.phase === 'declare_judgement' &&
    !(m.players[ui.remote.yourPid].trait === 'judgement' && m.players[ui.remote.yourPid].judgement.nextSlot === null);

  let headerRight = '';
  if (remoteWaitingDeclare) {
    headerRight = `<span class="chip yellow">⏳ 等待對手秘密宣告下一輪審判領域…</span>`;
  } else if (remoteWaitingLock) {
    headerRight = `<span class="chip green">✓ 你已鎖定 5 格，等待對手鎖定後同時翻牌…</span>`;
  } else if (m.phase === 'placement' && !ui.hotseatCurtain) {
    headerRight = `
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
        ${
          ui.mode === 'sandbox'
            ? `<button class="btn btn-sm ${ui.activePid === 'p1' ? 'btn-primary' : ''}" data-action="sandbox-switch" data-pid="p1">控制玩家 A</button>
               <button class="btn btn-sm ${ui.activePid === 'p2' ? 'btn-primary' : ''}" data-action="sandbox-switch" data-pid="p2">控制玩家 B</button>`
            : ''
        }
        <button class="btn btn-sm" data-action="auto-fill">🎲 自動排陣</button>
        <button class="btn btn-sm" data-action="clear-draft">🗑 清空</button>
        <button class="btn btn-primary btn-sm" data-action="confirm-placement" ${filledCount < 5 ? 'disabled' : ''}>
          🔒 鎖定 ${pActive.name} 5 格 (${filledCount}/5)
        </button>
      </div>
    `;
  } else if (m.phase === 'resolving') {
    headerRight = `
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <button class="btn btn-primary btn-sm" data-action="step-resolve">▶ 結算第 ${m.currentSlotIndex + 1} 格</button>
        ${!isRemoteBattle() ? `<button class="btn btn-sm" data-action="toggle-auto">${ui.autoPlaying ? '⏸ 暫停播放' : '⏩ 自動逐步播放'}</button>` : ''}
        <button class="btn btn-sm" data-action="resolve-all">⏭ 一鍵全結算</button>
      </div>
    `;
  } else if (m.phase === 'round_end') {
    if (isRemoteBattle()) {
      const myReady = m.nextRoundReady?.[ui.remote.yourPid];
      const oppPid = ui.remote.yourPid === 'p1' ? 'p2' : 'p1';
      const oppReady = m.nextRoundReady?.[oppPid];
      headerRight = myReady
        ? `<span class="chip green">✓ 已確認下一輪（1/2），等待對手確認…</span>`
        : `<button class="btn btn-primary" data-action="next-round">➡ 進入第 ${m.round + 1} 輪${oppReady ? '（對手已就緒 1/2）' : ''}</button>`;
    } else {
      headerRight = `
        <button class="btn btn-primary" data-action="next-round">➡ 進入第 ${m.round + 1} 輪（抽 10 張明牌）</button>
      `;
    }
  } else if (m.phase === 'finished') {
    headerRight = `
      <button class="btn btn-primary" data-action="rematch">🔄 再開一局</button>
    `;
  }

  return `
    <section class="sketch-box clash-board">
      <div class="clash-header">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          ${getIconSvg('shackle', 22)}
          <span style="font-weight:700;font-size:1rem;">1～5 號行動對決格</span>
          ${
            m.phase === 'placement' && pActive.trait === 'chronos' && !remoteWaitingLock
              ? `<span style="font-size:0.78rem;color:var(--blue);font-weight:700;">（點擊已放格可附掛《攻擊．果／防禦．果》或切換【還債模式】）</span>`
              : ''
          }
        </div>
        ${headerRight}
      </div>

      ${
        m.phase === 'finished'
          ? `
        <div class="sketch-box winner-banner" style="margin-bottom:12px;">
          <div class="hl-circle">GAME OVER</div>
          <h2>${m.winner === 'draw' ? '🤝 雙方平手！' : `🏆 ${m.players[m.winner].name} 獲勝！`}</h2>
          <div>${m.winReason}</div>
        </div>
      `
          : ''
      }

      <div class="slots-grid">
        ${[0, 1, 2, 3, 4]
          .map((i) => {
            const isCurRes = m.phase === 'resolving' && m.currentSlotIndex === i;
            const isJustResolved =
              (m.phase === 'resolving' && m.currentSlotIndex - 1 === i) ||
              (m.phase === 'round_end' && i === 4);
            const isResolved = m.slotReports.some((r) => r.slotIndex === i);
            const isJ =
              (m.players.p1.trait === 'judgement' && m.players.p1.judgement.currentSlot === i) ||
              (m.players.p2.trait === 'judgement' && m.players.p2.judgement.currentSlot === i);
            return `
            <div class="slot-column ${isCurRes || isJustResolved ? 'active-resolving' : ''} ${isResolved ? 'resolved' : ''} ${isJ ? 'judge-slot' : ''}">
              <div class="slot-num">
                <span>#${i + 1}</span>
                ${isResolved ? '<span style="color:var(--green);">✓</span>' : ''}
              </div>
              ${renderSlotBox(topPid, i)}
              <div class="vs-spark">VS</div>
              ${renderSlotBox(bottomPid, i)}
            </div>
          `;
          })
          .join('')}
      </div>

      ${
        ui.mode === 'sandbox'
          ? `
        <div class="sandbox-bar" style="margin-top:10px;">
          <strong>🧪 沙盒快速調試：</strong>
          <button class="btn btn-xs" data-action="sb-tweak" data-pid="p1" data-what="hp-20">A 扣20血</button>
          <button class="btn btn-xs" data-action="sb-tweak" data-pid="p2" data-what="hp-20">B 扣20血</button>
          <button class="btn btn-xs" data-action="sb-tweak" data-pid="p1" data-what="boost">A +資源</button>
          <button class="btn btn-xs" data-action="sb-tweak" data-pid="p2" data-what="boost">B +資源</button>
          <button class="btn btn-xs" data-action="sb-ai-fill" data-pid="p2">🤖 AI 幫 B 排陣</button>
        </div>
      `
          : ''
      }
    </section>
  `;
}

function renderNotebookLog() {
  const m = ui.match;
  const items = [];

  if (m.roundStartLogs && m.roundStartLogs.length > 0) {
    items.push(`<div class="log-slot-head">📌 第 ${m.round} 輪開局</div>`);
    for (const l of m.roundStartLogs) {
      items.push(`<div class="log-item ${l.kind}">${l.text}</div>`);
    }
  }

  for (const rep of m.slotReports) {
    const c1 = CARDS[rep.p1Card.cardId]?.name || rep.p1Card.cardId;
    const c2 = CARDS[rep.p2Card.cardId]?.name || rep.p2Card.cardId;
    items.push(
      `<div class="log-slot-head">⚔️ R${rep.round} 第 ${rep.slotIndex + 1} 格：${m.players.p1.name}《${c1}》 vs ${m.players.p2.name}《${c2}》</div>`
    );
    if (rep.logs.length === 0) {
      items.push(`<div class="log-item">雙方平和結算，無額外數值變動。</div>`);
    } else {
      for (const l of rep.logs) {
        items.push(`<div class="log-item ${l.kind}">${l.text}</div>`);
      }
    }
    items.push(
      `<div class="log-item" style="font-size:0.75rem;color:var(--ink-soft);">格末血量：${m.players.p1.name} ${fmtNum(rep.hpAfter.p1)} ｜ ${m.players.p2.name} ${fmtNum(rep.hpAfter.p2)}</div>`
    );
  }

  if (items.length === 0) {
    items.push(`<div class="log-item">對戰紀錄將以逐格公式明細記錄在此，方便核對每一筆小數傷害、反傷、附魔與特性觸發！</div>`);
  }

  // Collapsible previous rounds history
  const prevHistory = (m.history || []).filter((h) => h.round < m.round).reverse();
  const prevHtml = prevHistory.length
    ? prevHistory
        .map(
          (h) => `
      <details style="margin-top:6px;border-top:1.5px dashed var(--marker-grey);padding-top:4px;">
        <summary style="cursor:pointer;font-weight:700;font-size:0.8rem;color:var(--ink-soft);">📂 查看第 ${h.round} 輪紀錄（${h.reports.length} 格）</summary>
        <div style="display:flex;flex-direction:column;gap:4px;margin-top:4px;">
          ${h.reports
            .map(
              (rep) => `
            <div class="log-slot-head" style="font-size:0.76rem;">R${rep.round} #${rep.slotIndex + 1}：${CARDS[rep.p1Card.cardId]?.name} vs ${CARDS[rep.p2Card.cardId]?.name}</div>
            ${rep.logs.map((l) => `<div class="log-item ${l.kind}" style="font-size:0.75rem;">${l.text}</div>`).join('')}
          `
            )
            .join('')}
        </div>
      </details>
    `
        )
        .join('')
    : '';

  return `
    <aside class="sketch-box taped notebook-col">
      <div style="display:flex;align-items:center;justify-content:space-between;">
        <span style="font-weight:700;font-size:0.98rem;">📝 結算筆記本（R${m.round}）</span>
        <span style="font-size:0.75rem;color:var(--ink-soft);">精確小數明細</span>
      </div>
      <div class="ink-rule"></div>
      <div class="log-list">${items.join('')}${prevHtml}</div>
    </aside>
  `;
}

function renderBattle() {
  const { bottomPid, topPid } = getPerspectivePids();
  return `
    <div class="battle-shell">
      <div class="arena-col">
        ${renderPlayerHud(topPid, true)}
        ${renderClashBoard()}
        ${renderPlayerHud(bottomPid, false)}
      </div>
      ${renderNotebookLog()}
    </div>
  `;
}

// =========================================================================
// MODALS
// =========================================================================

function renderJudgementDeclareModal() {
  const m = ui.match;
  if (!m || m.phase !== 'declare_judgement') return '';
  let pid;
  if (isRemoteBattle()) {
    const mine = ui.remote.yourPid;
    if (m.players[mine].trait === 'judgement' && m.players[mine].judgement.nextSlot === null) {
      pid = mine;
    } else {
      return '';
    }
  } else {
    pid = ['p1', 'p2'].find(
      (id) => m.players[id].trait === 'judgement' && m.players[id].judgement.nextSlot === null
    );
  }
  if (!pid) return '';
  const p = m.players[pid];
  const selSlot = ui.judgeDraftSlot ?? 2;
  const selTheme = ui.judgeDraftTheme || 'forbid_attack';

  return `
    <div class="modal-backdrop">
      <div class="sketch-box taped modal-card">
        <div class="modal-head">
          <div class="ribbon-banner">⚖️ ${p.name} 展開審判領域</div>
        </div>
        <p style="margin:0 0 10px;font-size:0.9rem;">
          請秘密指定<strong>下一輪（第 ${m.round + 1} 輪）</strong>的審判格位與隱藏審判主題（下一輪開局將公開格位，主題隱藏至翻牌時才公告）：
        </p>
        <div style="font-weight:700;margin-top:8px;">1. 選擇第 ${m.round + 1} 輪審判格位</div>
        <div class="option-grid">
          ${[0, 1, 2, 3, 4]
            .map(
              (i) => `
            <button class="choice-btn ${selSlot === i ? 'active' : ''}" data-action="set-judge-slot" data-slot="${i}">第 ${i + 1} 格</button>
          `
            )
            .join('')}
        </div>
        <div style="font-weight:700;margin-top:12px;">2. 秘密選定審判主題</div>
        <div class="option-grid" style="grid-template-columns:1fr 1fr;">
          <button class="choice-btn ${selTheme === 'forbid_attack' ? 'active' : ''}" data-action="set-judge-theme" data-theme="forbid_attack">
            ⚔️ 禁止攻擊<br/><span style="font-size:0.75rem;font-weight:400;">猜中疊威望＋無效攻擊＋神罰制裁</span>
          </button>
          <button class="choice-btn ${selTheme === 'forbid_heal' ? 'active' : ''}" data-action="set-judge-theme" data-theme="forbid_heal">
            💚 禁止治療<br/><span style="font-size:0.75rem;font-weight:400;">無不公風險，抓中回 5 血＋神罰詛咒</span>
          </button>
        </div>
        <div style="text-align:right;margin-top:16px;">
          <button class="btn btn-primary" data-action="confirm-judge-declare" data-pid="${pid}">✓ 確認宣告並進入排陣</button>
        </div>
      </div>
    </div>
  `;
}

function renderSlotConfigModal() {
  if (!ui.slotModal || !ui.match) return '';
  const { pid, slotIdx } = ui.slotModal;
  const p = ui.match.players[pid];
  const opp = ui.match.players[pid === 'p1' ? 'p2' : 'p1'];
  const order = ui.draftSlots[pid][slotIdx];
  if (!order || !order.card) return '';
  const def = CARDS[order.card.cardId];

  const isShield = order.card.cardId === 'element_shield';
  const isChronos = p.trait === 'chronos';
  const canRepayAtk =
    isChronos &&
    order.card.cardId === 'basic_slash' &&
    p.chronos.debts.some((d) => d.type === 'attack' || d.type === 'attr_attack');
  const canRepayDef =
    isChronos &&
    ((order.card.cardId === 'guard' && p.chronos.debts.some((d) => d.type === 'defense')) ||
      (order.card.cardId === 'element_shield' && p.chronos.debts.some((d) => d.type === 'attr_defense')));
  const canTianqing =
    p.trait === 'virtue_sin' &&
    p.virtueSin.state === 'heaven_lord' &&
    p.virtueSin.heavenMight >= 4 &&
    order.card.cardId === 'basic_slash';

  const otherAtkSlot = ui.draftSlots[pid].findIndex((o, i) => i !== slotIdx && o?.attackFruit);
  const otherDefSlot = ui.draftSlots[pid].findIndex((o, i) => i !== slotIdx && o?.defenseFruit);

  return `
    <div class="modal-backdrop">
      <div class="sketch-box taped modal-card">
        <div class="modal-head">
          <div style="display:flex;align-items:center;gap:8px;">
            ${getIconSvg(def.icon, 30)}
            <strong style="font-size:1.1rem;">第 ${slotIdx + 1} 格設定：《${def.name}》</strong>
          </div>
          <button class="btn btn-sm" data-action="close-slot-modal">✕ 關閉</button>
        </div>
        <p style="margin:0 0 10px;font-size:0.84rem;color:var(--ink-soft);">${def.detail}</p>

        ${
          isShield
            ? `
          <div style="margin:10px 0;">
            <strong>🛡️ 秘密鎖定防守屬性（100% 減免同屬性並反彈 10%）：</strong>
            <div class="option-grid">
              ${SHIELD_ELEMENTS.map(
                (el) => `
                <button class="choice-btn ${order.shieldElement === el ? 'active' : ''}" data-action="slot-set-shield" data-el="${el}">
                  ${ELEMENTS[el].name}
                </button>
              `
              ).join('')}
            </div>
          </div>
        `
            : ''
        }

        ${
          canTianqing
            ? `
          <div style="margin:10px 0;padding:10px;border:1.8px solid var(--ink);border-radius:8px;background:#FFF9DC;">
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-weight:700;">
              <input type="checkbox" ${order.useTianqing ? 'checked' : ''} data-action="slot-toggle-tianqing" />
              ⚡ 宣告終結技【天傾】（消耗全部 ${p.virtueSin.heavenMight} 層天威：基礎 +${3 * p.virtueSin.heavenMight}、最終 ×2、敵掛分影）
            </label>
          </div>
        `
            : ''
        }

        ${
          canRepayAtk || canRepayDef
            ? `
          <div style="margin:10px 0;padding:10px;border:1.8px solid var(--ink);border-radius:8px;background:var(--blue-soft);">
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-weight:700;">
              <input type="checkbox" ${order.repayDebt ? 'checked' : ''} data-action="slot-toggle-repay" />
              ⏳ 切換為【還債模式】（抵銷對應因果債務，不對敵人攻防）
            </label>
            ${
              order.repayDebt && canRepayAtk && opp.chronos.timeMarks.length > 0
                ? `
              <div style="margin-top:8px;font-size:0.84rem;">
                選擇還債結算快照：
                ${opp.chronos.timeMarks
                  .map(
                    (tm) => `
                  <button class="btn btn-xs ${(order.targetTimeMark || opp.chronos.timeMarks[0].slotIdx) === tm.slotIdx ? 'btn-primary' : ''}"
                          data-action="slot-set-timemark" data-tm="${tm.slotIdx}">
                    時間標記${tm.slotIdx === 1 ? '一' : '二'}（${tm.snapshot.label}）
                  </button>
                `
                  )
                  .join('')}
              </div>
            `
                : ''
            }
          </div>
        `
            : ''
        }

        ${
          isChronos
            ? `
          <div style="margin:10px 0;padding:10px;border:1.8px solid var(--ink);border-radius:8px;background:var(--paper);">
            <div style="font-weight:700;margin-bottom:6px;">🍎 附掛 0 行動《攻擊．果》（每輪限 1 次${otherAtkSlot !== -1 ? `，目前掛於第 ${otherAtkSlot + 1} 格` : ''}）</div>
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer;margin-bottom:6px;">
              <input type="checkbox" ${order.attackFruit ? 'checked' : ''} ${otherAtkSlot !== -1 ? 'disabled' : ''} data-action="slot-toggle-atkfruit" />
              於本格雙方主行動後施放《攻擊．果》
            </label>
            ${
              order.attackFruit
                ? `
              <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:6px;">
                <label>屬性：
                  <select data-action="slot-atkfruit-el" style="padding:3px 6px;border:1.5px solid var(--ink);border-radius:6px;">
                    ${CHRONOS_ATTACK_ELEMENTS.map(
                      (el) => `<option value="${el}" ${order.attackFruit.element === el ? 'selected' : ''}>${ELEMENTS[el].name}</option>`
                    ).join('')}
                  </select>
                </label>
                <label>宣告整數傷害 X：
                  <input type="number" min="1" max="100" value="${order.attackFruit.amount}" data-action="slot-atkfruit-amt"
                         style="width:72px;padding:3px 6px;border:1.5px solid var(--ink);border-radius:6px;font-weight:700;" />
                </label>
              </div>
            `
                : ''
            }

            <div class="ink-rule" style="margin:10px 0;"></div>
            <div style="font-weight:700;margin-bottom:6px;">🛡️ 附掛 0 行動《防禦．果》（每輪限 1 次${otherDefSlot !== -1 ? `，目前掛於第 ${otherDefSlot + 1} 格` : ''}）</div>
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer;margin-bottom:6px;">
              <input type="checkbox" ${order.defenseFruit ? 'checked' : ''} ${otherDefSlot !== -1 ? 'disabled' : ''} data-action="slot-toggle-deffruit" />
              於本格附掛 100% 格擋《防禦．果》（1 比 1 債務）
            </label>
            ${
              order.defenseFruit
                ? `
              <label>防禦類型：
                <select data-action="slot-deffruit-mode" style="padding:3px 6px;border:1.5px solid var(--ink);border-radius:6px;">
                  ${CHRONOS_ATTACK_ELEMENTS.map(
                    (el) => `<option value="${el}" ${order.defenseFruit.mode === el ? 'selected' : ''}>${el === 'physical' ? '物理防禦' : ELEMENTS[el].name + '防禦'}</option>`
                  ).join('')}
                </select>
              </label>
            `
                : ''
            }
          </div>
        `
            : ''
        }

        <div style="display:flex;justify-content:space-between;margin-top:14px;">
          <button class="btn btn-danger btn-sm" data-action="slot-remove">↩ 退回手牌</button>
          <button class="btn btn-primary btn-sm" data-action="close-slot-modal">✓ 完成設定</button>
        </div>
      </div>
    </div>
  `;
}

function renderDeckEditorModal() {
  if (!ui.deckEditorPid) return '';
  const pid = ui.deckEditorPid;
  const isRemoteDeck = pid === 'remote';
  const traitId = isRemoteDeck
    ? ui.remote.room?.seats[ui.remote.yourPid]?.trait || ui.remote.trait
    : pid === 'p1'
      ? ui.p1Trait
      : ui.p2Trait;
  const deck = isRemoteDeck ? ui.remote.deck : pid === 'p1' ? ui.p1Deck : ui.p2Deck;
  const valid = validateDeckCounts(traitId, deck);
  const availCards = Object.values(CARDS).filter(
    (c) => !c.isDerived && (c.isBase || c.trait === traitId)
  );

  return `
    <div class="modal-backdrop">
      <div class="sketch-box taped modal-card wide">
        <div class="modal-head">
          <div>
            <strong style="font-size:1.15rem;">🃏 編輯 60 張牌組 — ${isRemoteDeck ? '我的遠端牌組' : pid === 'p1' ? '玩家 A' : '玩家 B / AI'}（${TRAITS[traitId].name}）</strong>
            <div style="font-size:0.84rem;margin-top:3px;color:${valid.valid ? 'var(--green)' : 'var(--red)'};font-weight:700;">
              總張數：${valid.total} / 60 ${valid.valid ? '✓ 牌組符合規範' : `⚠ ${valid.errors.join('；')}`}
            </div>
          </div>
          <div style="display:flex;gap:6px;">
            <button class="btn btn-sm" data-action="deck-reset">↺ 重置推薦牌組</button>
            <button class="btn btn-primary btn-sm" data-action="close-deck" ${valid.valid ? '' : 'disabled'}>✓ 完成</button>
          </div>
        </div>
        <div class="deck-editor-list">
          ${availCards
            .map((c) => {
              const qty = deck[c.id] || 0;
              return `
              <div class="deck-row">
                <div class="deck-row-info" data-note-card="${c.id}" style="cursor:help;">
                  ${getIconSvg(c.icon, 24)}
                  <div>
                    <div style="font-weight:700;font-size:0.88rem;">${c.name}</div>
                    <div style="font-size:0.72rem;color:var(--ink-soft);">上限 ${c.maxCopies} 張${!c.isBase ? ' · 特性牌' : ''}</div>
                  </div>
                </div>
                <div class="deck-qty">
                  <button class="btn btn-xs" data-action="deck-delta" data-card="${c.id}" data-delta="-1">－</button>
                  <span style="min-width:24px;text-align:center;">${qty}</span>
                  <button class="btn btn-xs" data-action="deck-delta" data-card="${c.id}" data-delta="1">＋</button>
                </div>
              </div>
            `;
            })
            .join('')}
        </div>
      </div>
    </div>
  `;
}

function renderHotseatCurtain() {
  if (!ui.hotseatCurtain) return '';
  return `
    <div class="modal-backdrop">
      <div class="sketch-box taped modal-card curtain-box">
        ${getIconSvg('shackle', 46)}
        <h2>換手暗置排陣</h2>
        <p>${ui.hotseatCurtain.reason}</p>
        <button class="btn btn-primary" data-action="dismiss-curtain">我是 ${ui.match.players[ui.hotseatCurtain.nextPid].name}，開始排陣</button>
      </div>
    </div>
  `;
}

function renderRulesModal() {
  if (!ui.rulesModal) return '';
  const tabs = [
    { id: 'base', label: '基礎規則 v1.2' },
    { id: 'moon', label: '月華一 v1.1' },
    { id: 'judgement', label: '審判一 v1.1' },
    { id: 'constellation', label: '星宿一 v1.1' },
    { id: 'chronos', label: '時序一 v1.0' },
    { id: 'virtue_sin', label: '善惡一 v1.1' },
  ];

  const bodies = {
    base: `
      <p><strong>核心流程：</strong>雙方各 100 血、60 張牌庫（基礎牌上限 15 張）。每輪抽 <strong>10 張公開明牌</strong> → 秘密排入 <strong>1～5 號行動格</strong> → 同時翻開逐格結算 → 其餘 5 張進棄牌堆。先降至 ≤ 0 血落敗；打滿 60 輪比剩餘血量。</p>
      <table>
        <tr><th>卡牌</th><th>效果重點</th></tr>
        <tr><td>基礎劍招</td><td>3 物理傷；若帶有附魔則消耗全部層數轉為該屬性（火 +2/層、水 +1/層且回 1 血、雷 +1/層）。</td></tr>
        <tr><td>防禦／閃避／屬性盾</td><td>防禦 100% 擋物理；閃避 50% 全免；屬性盾 100% 擋鎖定元素並反彈 10%（允許小數）。</td></tr>
        <tr><td>治療／破甲／禁錮／淨化</td><td>治療回 2（本格受 ≥1 傷只回 1，先補血再判死）；破甲/禁錮使敵下格防禦/閃避失效；淨化抵抗同格負面效果。</td></tr>
      </table>
    `,
    moon: `
      <p><strong>天象與月相：</strong>每輪獨立判定 80%【夜幕】（5 格各抽 60% 新月／30% 弦月／10% 滿月）或 20%【白晝】。</p>
      <table>
        <tr><th>月相</th><th>固定基礎倍率</th><th>暗傷抗閃避</th><th>格末自動《蓄能》</th><th>特殊效果</th></tr>
        <tr><td>新月</td><td>×1.1</td><td>10%</td><td>0 月</td><td>《蝕月禁典》每耗 1 月 +1 傷並降閃 1%</td></tr>
        <tr><td>弦月</td><td>×1.2</td><td>20%</td><td>+1 月</td><td>《蝕月禁典》每耗 1 月 +2 傷並削實傷 10% 上限</td></tr>
        <tr><td>滿月</td><td>×1.6</td><td>40%</td><td>+3 月</td><td>暗傷無視暗盾；《蝕月》每耗 1 月 +3 傷，≥31 月無法閃避</td></tr>
      </table>
      <p><strong>專屬牌：</strong>《夜幕降臨》（耗 1 月：白晝轉夜幕＋本輪閃避 ×1.3）、《月相強化》（耗 2 月升格下格；原滿月再耗 2 月無效化敵下格）、《蝕月禁典》（耗盡全部月，0 月基礎 2、≥1 月基礎 3）。</p>
    `,
    judgement: `
      <p><strong>提前宣告：</strong>每輪開局宣告「下一輪」審判格與隱藏主題（禁止攻擊／禁止治療），第 2 輪起獲得「有罪／無罪／不予評價」三張衍生牌。</p>
      <ul>
        <li><strong>禁止攻擊猜中：</strong>+1【威望】（3 層觸發【權威】清空不公）＋無效敵攻擊＋《神罰．制裁》（4+3n，權威 ×1.2）；猜錯耗【權威】或 +1【不公】（3 層【不義】清威望並給敵 1【輿論】）。</li>
        <li><strong>禁止治療（無不公懲罰）：</strong>抓中有罪回 5 血＋無效敵回血＋《神罰．詛咒》（5 傷並永久 -5 上限）；無罪猜中回 4 血；其餘回 3 血。</li>
        <li><strong>不予評價：</strong>跳過判定直接打 3 雷傷《神罰》（無法閃避與盾擋）。專屬牌：《明辨》（穩回 2 血＋5% 威望）、《天罰》（2 雷傷無法閃避，可被雷盾擋）。</li>
      </ul>
    `,
    constellation: `
      <p><strong>56 雙印記與方案 B：</strong>開局 60 張牌中 56 張永久附帶二十八宿印記（僅當前宮位標記生效）。集齊七宿依序觸發：進宮《四靈》 → 本宮升級《天靈》 → 他宮發動雙屬性【跨宮合擊】（皆清空全部標記）。</p>
      <ul>
        <li><strong>東宮青龍（木→風）：</strong>物轉木、控場延長 2 格、10 木觸發《四海回春》（+20 上限、回 10 血、返 1 木）、風傷吸血 20%。</li>
        <li><strong>北宮玄武（水→冰）：</strong>物轉水、玄武受擊減傷疊水、防禦擋水且回 1 血、冰傷命中凍結敵方下一行動。</li>
        <li><strong>西宮白虎（物理）：</strong>基礎劍招 +1、高頻連協追擊與無限成長暴擊／暴傷，《虎嘯山河》25 物理爆發。</li>
        <li><strong>南宮朱雀（火）：</strong>每格穩定灼燒疊火、10/20/30 層自動《南明神焰》（10 火傷）；≥30 層跨宮保留雙召喚並獲一次性【涅槃】復活。</li>
      </ul>
    `,
    chronos: `
      <p><strong>零隨機借貸精算：</strong>每輪 0 行動附掛《攻擊．果》（自訂屬性與整數 X，扣血轉【靈魂血條】與【負血】免死，拍下【時間標記】快照）與《防禦．果》（100% 擋傷，1 比 1 債務）。</p>
      <ul>
        <li><strong>還債與閉環：</strong>用【因】劍招對快照結算（無條件捨去）抵銷債務與靈魂血條；非物理還債 +1【因果閉環】，達 6 層後續新攻擊債延至 15 格。</li>
        <li><strong>1 血鎖血規則：</strong>尚有未還清攻擊債時，非還債傷害至多使敵方剩 1 血。</li>
        <li><strong>違約懲罰：</strong>攻擊債到期永久扣 <code>2 × 剩餘層數</code> 最大血量並使敵回血；防禦債到期扣 <code>max(2, 2D)</code> 最大血量。</li>
      </ul>
    `,
    virtue_sin: `
      <p><strong>開局 105 血雙軌成長：</strong>全牌庫貼【正義／殺戮】標記，狀態切換即時重洗牌庫與棄牌堆。</p>
      <ul>
        <li><strong>善線（聖人 20 功德 → 天界之主 40 功德）：</strong>打正義牌附 2 光傷，格擋疊敵【超渡】（-2%/層）。晉升天界之主將《防禦》轉為《無敵》（功德 ≥11 耗 10 免疫一切手牌傷害並疊【天威】），4 天威可宣告【天傾】（基礎 +3k、最終 ×2、溢層回血＋掛【分影】）並帶一次【奪捨】復活。聖人誤打殺戮有【墮化】風險。</li>
        <li><strong>惡線（惡魔 20 罪孽 → 魔界之主 45 血池）：</strong>掉血與打殺戮疊【血池】（每 10 層 +1 傷，被擋削上限疊【祭品】降敵閃避）。達 45 層可展開【魔界之門】每 15 層召喚 1 隻永久駐場魔物（噬魂犬／骷髏／魔將／無相影魔／焚世骨龍）。</li>
      </ul>
    `,
  };

  return `
    <div class="modal-backdrop">
      <div class="sketch-box taped modal-card wide">
        <div class="modal-head">
          <div class="ribbon-banner">📖 完整正式規則速查</div>
          <button class="btn btn-sm" data-action="close-rules">✕ 關閉</button>
        </div>
        <div class="rules-tabs">
          ${tabs
            .map(
              (t) => `<button class="btn btn-sm ${ui.rulesTab === t.id ? 'btn-primary' : ''}" data-action="rules-tab" data-tab="${t.id}">${t.label}</button>`
            )
            .join('')}
        </div>
        <div class="rules-body">${bodies[ui.rulesTab] || ''}</div>
      </div>
    </div>
  `;
}

function render(opts = {}) {
  // Capture scroll positions so clicking buttons (e.g. Deck Editor + / -) NEVER jumps back to top!
  const prevModal = appEl.querySelector('.modal-card');
  const savedModalScroll = prevModal && !opts.resetModalScroll ? prevModal.scrollTop : null;
  const prevLog = appEl.querySelector('.log-list');
  const savedLogScroll = prevLog ? prevLog.scrollTop : null;
  const logWasAtBottom = prevLog
    ? prevLog.scrollHeight - prevLog.scrollTop - prevLog.clientHeight < 28
    : false;
  const savedHandScrolls = Array.from(appEl.querySelectorAll('.hand-strip')).map((el) => el.scrollLeft);
  const winX = window.scrollX;
  const winY = window.scrollY;

  appEl.innerHTML = `
    ${renderTopbar()}
    ${ui.screen === 'lobby' ? renderLobby() : renderBattle()}
    ${renderDeckEditorModal()}
    ${renderJudgementDeclareModal()}
    ${renderSlotConfigModal()}
    ${renderHotseatCurtain()}
    ${renderRulesModal()}
    ${
      ui.toast
        ? `<div style="position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:200;background:#1E1E22;color:#FFCD28;padding:8px 18px;border-radius:999px;font-weight:700;box-shadow:0 4px 14px rgba(0,0,0,0.28);">${ui.toast}</div>`
        : ''
    }
  `;

  // Restore scroll positions cleanly
  const nextModal = appEl.querySelector('.modal-card');
  if (nextModal && savedModalScroll !== null) {
    nextModal.scrollTop = savedModalScroll;
  }
  const nextHands = appEl.querySelectorAll('.hand-strip');
  nextHands.forEach((el, idx) => {
    if (savedHandScrolls[idx] !== undefined) el.scrollLeft = savedHandScrolls[idx];
  });
  const nextLog = appEl.querySelector('.log-list');
  if (nextLog) {
    if (opts.scrollLogBottom || logWasAtBottom) {
      nextLog.scrollTop = nextLog.scrollHeight;
    } else if (savedLogScroll !== null) {
      nextLog.scrollTop = savedLogScroll;
    }
  }
  if (opts.scrollTop) {
    window.scrollTo({ top: 0, behavior: 'instant' });
  } else {
    window.scrollTo(winX, winY);
  }
}

// =========================================================================
// INDEPENDENT SKETCHNOTE STICKY-NOTE POPOVER (replaces OS native title tooltip)
// =========================================================================

const CATEGORY_LABELS = {
  attack: '攻擊',
  enchant: '附魔',
  defense: '防禦',
  heal: '回復',
  control: '干擾',
  utility: '輔助',
  judgement: '審判牌',
};

let stickyEl = null;
function ensureStickyNoteEl() {
  if (!stickyEl && typeof document !== 'undefined') {
    stickyEl = document.createElement('div');
    stickyEl.id = 'card-sticky-note';
    stickyEl.className = 'sticky-note-popover';
    stickyEl.setAttribute('role', 'tooltip');
    document.body.appendChild(stickyEl);
  }
  return stickyEl;
}

function hideStickyNote() {
  if (stickyEl) stickyEl.classList.remove('visible');
}

function positionStickyNote(clientX, clientY) {
  if (!stickyEl) return;
  const pad = 14;
  const rect = stickyEl.getBoundingClientRect();
  const w = rect.width || 288;
  const h = rect.height || 150;
  let x = clientX + 16;
  let y = clientY + 16;
  if (x + w + pad > window.innerWidth) x = Math.max(pad, clientX - w - 16);
  if (y + h + pad > window.innerHeight) y = Math.max(pad, clientY - h - 14);
  stickyEl.style.left = `${x}px`;
  stickyEl.style.top = `${y}px`;
}

function showStickyNoteForTarget(targetEl, clientX, clientY) {
  const el = ensureStickyNoteEl();
  if (!el) return;

  const cardId = targetEl.dataset.noteCard;
  const moonKey = targetEl.dataset.noteMoon;

  if (cardId && CARDS[cardId]) {
    const def = CARDS[cardId];
    const extras = [];
    if (targetEl.dataset.noteMansion && MANSION_BY_ID[targetEl.dataset.noteMansion]) {
      const m = MANSION_BY_ID[targetEl.dataset.noteMansion];
      extras.push(`<div><strong>★ 星宿印記【${m.name}】</strong>：${m.desc}（僅處於對應宮位時生效）</div>`);
    }
    if (targetEl.dataset.noteVs) {
      extras.push(
        targetEl.dataset.noteVs === 'justice'
          ? '<div><strong>☀ 【正義】標記</strong>：打出獲得功德，防禦格擋成功附加【超渡】</div>'
          : '<div><strong>⚔ 【殺戮】標記</strong>：打出獲得罪孽，攻擊命中附加【業火】</div>'
      );
    }
    if (targetEl.dataset.noteCause) {
      extras.push(
        targetEl.dataset.noteCause === 'attack'
          ? '<div><strong>⏳ 【攻擊．因】標記</strong>：可切換還債模式抵銷攻擊債務</div>'
          : '<div><strong>⏳ 【防禦．因】標記</strong>：可切換還債模式 1 比 1 抵銷防禦債務</div>'
      );
    }
    if (targetEl.dataset.noteExtra) {
      for (const line of targetEl.dataset.noteExtra.split('｜')) {
        extras.push(`<div>📌 ${line}</div>`);
      }
    }
    if (targetEl.dataset.noteHint) {
      extras.push(`<div style="color:var(--ink-soft);">💡 ${targetEl.dataset.noteHint}</div>`);
    }

    el.innerHTML = `
      <div class="sticky-note-head">
        ${getIconSvg(def.icon, 26)}
        <div class="sticky-note-title">《${def.name}》</div>
        <span class="sticky-note-cat">${CATEGORY_LABELS[def.category] || '卡牌'}</span>
      </div>
      <div class="sticky-note-body">${def.detail}</div>
      ${extras.length ? `<div class="sticky-note-extra">${extras.join('')}</div>` : ''}
    `;
    el.classList.add('visible');
    positionStickyNote(clientX, clientY);
  } else if (moonKey && MOON_PHASES[moonKey]) {
    const ph = MOON_PHASES[moonKey];
    const slotNum = targetEl.dataset.noteSlot || '';
    el.innerHTML = `
      <div class="sticky-note-head">
        ${getIconSvg('moon', 24)}
        <div class="sticky-note-title">第 ${slotNum} 格：【${ph.name}】</div>
        <span class="sticky-note-cat">月相</span>
      </div>
      <div class="sticky-note-body">
        固定基礎傷害倍率：<strong>×${ph.mult}</strong><br/>
        暗屬性抗閃避：<strong>${Math.round(ph.antiDodge * 100)}%</strong><br/>
        格末自動《蓄能》：<strong>+${ph.charge} 層【月】</strong>
        ${ph.pierceDark ? '<br/><strong>★ 滿月專屬：暗傷無視暗屬性盾且不反傷</strong>' : ''}
      </div>
    `;
    el.classList.add('visible');
    positionStickyNote(clientX, clientY);
  }
}

let activeNoteTarget = null;
appEl.addEventListener('pointerover', (e) => {
  const target = e.target.closest('[data-note-card], [data-note-moon]');
  if (target) {
    activeNoteTarget = target;
    showStickyNoteForTarget(target, e.clientX, e.clientY);
  }
});
appEl.addEventListener('pointermove', (e) => {
  const target = e.target.closest('[data-note-card], [data-note-moon]');
  if (!target) {
    if (activeNoteTarget) {
      activeNoteTarget = null;
      hideStickyNote();
    }
    return;
  }
  if (target !== activeNoteTarget) {
    activeNoteTarget = target;
    showStickyNoteForTarget(target, e.clientX, e.clientY);
  } else {
    positionStickyNote(e.clientX, e.clientY);
  }
});
appEl.addEventListener('pointerleave', () => {
  activeNoteTarget = null;
  hideStickyNote();
});
appEl.addEventListener('pointerdown', () => {
  hideStickyNote();
});

// =========================================================================
// EVENT DELEGATION
// =========================================================================

appEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;

  if (action === 'toggle-mute') {
    ui.muted = sfx.toggleMute();
    render();
  } else if (action === 'open-rules') {
    ui.rulesModal = true;
    render();
  } else if (action === 'close-rules') {
    ui.rulesModal = false;
    render();
  } else if (action === 'rules-tab') {
    ui.rulesTab = btn.dataset.tab;
    render();
  } else if (action === 'pick-mode') {
    ui.mode = btn.dataset.mode;
    if (ui.mode === 'remote') fetchServerInfo();
    render();
  } else if (action === 'pick-trait') {
    const pid = btn.dataset.pid;
    const t = btn.dataset.trait;
    if (pid === 'p1') {
      ui.p1Trait = t;
      ui.p1Deck = { ...PRESET_DECKS[t] };
    } else {
      ui.p2Trait = t;
      ui.p2Deck = { ...PRESET_DECKS[t] };
    }
    sfx.cardPlace();
    render();
  } else if (action === 'open-deck') {
    ui.deckEditorPid = btn.dataset.pid;
    render();
  } else if (action === 'close-deck') {
    const wasRemote = ui.deckEditorPid === 'remote';
    ui.deckEditorPid = null;
    if (wasRemote && ui.remote.room) {
      remoteClient.send({ type: 'update_setup', deck: ui.remote.deck });
    }
    render();
  } else if (action === 'deck-reset') {
    const pid = ui.deckEditorPid;
    if (pid === 'remote') {
      const t = ui.remote.room?.seats[ui.remote.yourPid]?.trait || ui.remote.trait;
      ui.remote.deck = { ...PRESET_DECKS[t] };
    } else if (pid === 'p1') ui.p1Deck = { ...PRESET_DECKS[ui.p1Trait] };
    else ui.p2Deck = { ...PRESET_DECKS[ui.p2Trait] };
    render();
  } else if (action === 'deck-delta') {
    const pid = ui.deckEditorPid;
    const cid = btn.dataset.card;
    const delta = Number(btn.dataset.delta);
    const deck = pid === 'remote' ? ui.remote.deck : pid === 'p1' ? ui.p1Deck : ui.p2Deck;
    const maxC = CARDS[cid].maxCopies;
    deck[cid] = Math.max(0, Math.min(maxC, (deck[cid] || 0) + delta));
    render();
  } else if (action === 'start-match') {
    startMatch();
  } else if (action === 'rematch') {
    if (isRemoteBattle()) {
      remoteClient.send({ type: 'rematch' });
    } else {
      startMatch();
    }
  } else if (action === 'back-lobby') {
    stopAutoPlay();
    ui.screen = 'lobby';
    render({ scrollTop: true });
  } else if (action === 'toggle-fb-config') {
    ui.remote.showFbConfig = !ui.remote.showFbConfig;
    render();
  } else if (action === 'save-fb-config') {
    const parsed = parseFirebaseConfigInput(ui.remote.fbConfigDraft);
    if (!parsed || !parsed.databaseURL) {
      showToast('格式無效：請貼上 https:// 開頭的 Firebase Realtime Database 網址或 firebaseConfig');
      return;
    }
    saveLocalFirebaseConfig(parsed);
    ui.remote.showFbConfig = false;
    showToast('✓ 已儲存 Firebase 設定，現在可以直接建立或加入遠端房間！');
    render();
  } else if (action === 'clear-fb-config') {
    clearLocalFirebaseConfig();
    ui.remote.fbConfigDraft = '';
    showToast('已清除本機 Firebase 設定');
    render();
  } else if (action === 'remote-create') {
    remoteClient.send(
      {
        type: 'create_room',
        name: ui.remote.nickname || '玩家 A',
        trait: ui.remote.trait,
        deck: ui.remote.deck,
      },
      ui.remote.serverOrigin || null
    );
    fetchServerInfo();
  } else if (action === 'remote-join') {
    const code = (ui.remote.joinCode || '').trim().toUpperCase();
    if (!code) {
      showToast('請輸入 4 碼房號');
      return;
    }
    remoteClient.send(
      {
        type: 'join_room',
        code,
        name: ui.remote.nickname || '玩家 B',
        trait: ui.remote.trait,
        deck: ui.remote.deck,
      },
      ui.remote.serverOrigin || null
    );
  } else if (action === 'remote-reconnect') {
    remoteClient.send(
      {
        type: 'join_room',
        code: btn.dataset.code,
        token: btn.dataset.token,
      },
      ui.remote.serverOrigin || null
    );
  } else if (action === 'remote-leave') {
    remoteClient.send({ type: 'leave_room' });
    remoteClient.setSession(null, null);
    ui.remote.room = null;
    ui.remote.yourPid = null;
    ui.match = null;
    ui.screen = 'lobby';
    try { sessionStorage.removeItem('sketchnote_remote_session'); } catch {}
    render();
  } else if (action === 'remote-pick-trait') {
    const t = btn.dataset.trait;
    ui.remote.trait = t;
    ui.remote.deck = { ...PRESET_DECKS[t] };
    remoteClient.send({ type: 'update_setup', trait: t, deck: ui.remote.deck, ready: false });
    sfx.cardPlace();
  } else if (action === 'remote-toggle-ready') {
    const cur = ui.remote.room?.seats[ui.remote.yourPid]?.ready || false;
    remoteClient.send({ type: 'update_setup', ready: !cur });
    sfx.cardPlace();
  } else if (action === 'remote-start') {
    remoteClient.send({ type: 'start_remote_match' });
  } else if (action === 'remote-back-lobby') {
    remoteClient.send({ type: 'back_to_room_lobby' });
  } else if (action === 'remote-copy-link') {
    const url = getInviteUrl(ui.remote.room.code);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).then(
        () => showToast('已複製邀請連結！直接傳給朋友即可開戰'),
        () => showToast(`邀請連結：${url}`)
      );
    } else {
      showToast(`邀請連結：${url}`);
    }
  } else if (action === 'set-judge-slot') {
    ui.judgeDraftSlot = Number(btn.dataset.slot);
    render();
  } else if (action === 'set-judge-theme') {
    ui.judgeDraftTheme = btn.dataset.theme;
    render();
  } else if (action === 'confirm-judge-declare') {
    const pid = btn.dataset.pid;
    const slot = ui.judgeDraftSlot ?? 2;
    const theme = ui.judgeDraftTheme || 'forbid_attack';
    ui.judgeDraftSlot = 2;
    ui.judgeDraftTheme = 'forbid_attack';
    if (isRemoteBattle()) {
      remoteClient.send({ type: 'declare_judgement', slotIndex: slot, theme });
    } else {
      declareNextJudgement(ui.match, pid, slot, theme);
    }
    sfx.cardPlace();
    render();
  } else if (action === 'click-slot') {
    handleSlotClick(btn.dataset.pid, Number(btn.dataset.slot));
  } else if (action === 'play-hand-card') {
    const pid = btn.dataset.pid;
    const uid = btn.dataset.uid;
    const card = findHandCardByUid(pid, uid);
    if (card) handleHandCardClick(pid, card);
  } else if (action === 'close-slot-modal') {
    ui.slotModal = null;
    render();
  } else if (action === 'slot-remove') {
    const { pid, slotIdx } = ui.slotModal;
    ui.slotModal = null;
    removeSlotCard(pid, slotIdx);
  } else if (action === 'slot-set-shield') {
    const { pid, slotIdx } = ui.slotModal;
    ui.draftSlots[pid][slotIdx].shieldElement = btn.dataset.el;
    sfx.cardPlace();
    render();
  } else if (action === 'slot-set-timemark') {
    const { pid, slotIdx } = ui.slotModal;
    ui.draftSlots[pid][slotIdx].targetTimeMark = Number(btn.dataset.tm);
    render();
  } else if (action === 'auto-fill') {
    autoFillPlacement(ui.activePid);
  } else if (action === 'clear-draft') {
    ui.draftSlots[ui.activePid] = [null, null, null, null, null];
    ui.selectedCardUid = null;
    ui.selectedSlotIdx = null;
    sfx.cardRemove();
    render();
  } else if (action === 'confirm-placement') {
    confirmActivePlacement();
  } else if (action === 'dismiss-curtain') {
    ui.hotseatCurtain = null;
    render();
  } else if (action === 'sandbox-switch') {
    ui.activePid = btn.dataset.pid;
    ui.selectedCardUid = null;
    ui.selectedSlotIdx = null;
    render();
  } else if (action === 'sb-ai-fill') {
    const pid = btn.dataset.pid;
    ui.draftSlots[pid] = aiBuildPlacement(ui.match, pid);
    submitPlacement(ui.match, pid, ui.draftSlots[pid]);
    showToast(`AI 已幫 ${ui.match.players[pid].name} 完成排陣並鎖定`);
    render();
  } else if (action === 'sb-tweak') {
    const p = ui.match.players[btn.dataset.pid];
    const what = btn.dataset.what;
    if (what === 'hp-20') {
      p.hp = Math.max(1, p.hp - 20);
      if (p.trait === 'virtue_sin' && (p.virtueSin.state === 'demon' || p.virtueSin.state === 'demon_lord')) {
        p.virtueSin.bloodPool += 20;
      }
    } else if (what === 'boost') {
      if (p.trait === 'moon') p.moon.stacks += 10;
      else if (p.trait === 'judgement') { p.judgement.prestige += 1; syncMaxHp(p); }
      else if (p.trait === 'constellation') {
        p.constellation.fourSymbols.wood += 5;
        p.constellation.fourSymbols.water += 5;
        p.constellation.fourSymbols.metal += 5;
        p.constellation.fourSymbols.fire += 5;
      } else if (p.trait === 'chronos') p.chronos.causeLoop += 2;
      else if (p.trait === 'virtue_sin') {
        p.virtueSin.merit += 10;
        p.virtueSin.sin += 10;
        if (p.virtueSin.state === 'demon') p.virtueSin.bloodPool += 25;
        if (p.virtueSin.state === 'heaven_lord') p.virtueSin.heavenMight += 2;
      }
    }
    render();
  } else if (action === 'open-demon-gate') {
    if (isRemoteBattle()) {
      remoteClient.send({ type: 'open_demon_gate' });
    } else {
      const res = triggerDemonGateAction(ui.match, btn.dataset.pid);
      if (res.ok) {
        sfx.victory();
        showToast(res.logs[0]?.text || '魔界之門已展開！');
      }
      render();
    }
  } else if (action === 'step-resolve') {
    stepResolveOne();
  } else if (action === 'toggle-auto') {
    toggleAutoResolve();
  } else if (action === 'resolve-all') {
    resolveAllNow();
  } else if (action === 'next-round') {
    if (isRemoteBattle()) {
      remoteClient.send({ type: 'next_round' });
    } else {
      beginRoundFlow();
      sfx.reveal();
      render();
    }
  }
});

appEl.addEventListener('input', (e) => {
  const k = e.target?.dataset?.input;
  if (!k) return;
  if (k === 'remote-nick') ui.remote.nickname = e.target.value;
  else if (k === 'remote-code') ui.remote.joinCode = e.target.value.toUpperCase();
  else if (k === 'remote-server') ui.remote.serverOrigin = e.target.value;
  else if (k === 'fb-config') ui.remote.fbConfigDraft = e.target.value;
});

appEl.addEventListener('change', (e) => {
  const el = e.target;
  const action = el.dataset.action;
  if (!action || !ui.slotModal) return;
  const { pid, slotIdx } = ui.slotModal;
  const order = ui.draftSlots[pid][slotIdx];
  if (!order) return;

  if (action === 'slot-toggle-tianqing') {
    order.useTianqing = el.checked;
  } else if (action === 'slot-toggle-repay') {
    order.repayDebt = el.checked;
  } else if (action === 'slot-toggle-atkfruit') {
    order.attackFruit = el.checked ? { element: 'fire', amount: 8 } : null;
  } else if (action === 'slot-atkfruit-el' && order.attackFruit) {
    order.attackFruit.element = el.value;
  } else if (action === 'slot-atkfruit-amt' && order.attackFruit) {
    order.attackFruit.amount = Math.max(1, Math.floor(Number(el.value) || 1));
  } else if (action === 'slot-toggle-deffruit') {
    order.defenseFruit = el.checked ? { mode: 'physical' } : null;
  } else if (action === 'slot-deffruit-mode' && order.defenseFruit) {
    order.defenseFruit.mode = el.value;
  }
  render();
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && (ui.selectedCardUid || ui.selectedSlotIdx !== null)) {
    ui.selectedCardUid = null;
    ui.selectedSlotIdx = null;
    render();
  }
});

if (ui.mode === 'remote') {
  fetchServerInfo();
}
render();
