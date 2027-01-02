import {
  CARDS,
  CHRONOS_ATTACK_ELEMENTS,
  CROSS_PALACE_COMBOS,
  DREAM_SHOP_ITEMS,
  ELEMENTS,
  FINANCE_BONDS,
  FINANCE_CDS,
  MANSION_BY_ID,
  MOON_PHASES,
  PALACES,
  PRESET_DECKS,
  SHIELD_ELEMENTS,
  TRAITS,
  validateDeckCounts,
} from '../data/cards.js';
import {
  createMatchState,
  fmtNum,
  getOrderShieldElements,
  getShieldMaxChoices,
  syncMaxHp,
} from '../engine/state.js';
import {
  computeFinanceUtilityPreview,
  getFinanceFireTrueDmg,
  getFinanceLeisureAtkBonus,
  getFinanceTotalLoanPrincipal,
  getFinanceWorkDR,
} from '../engine/finance.js';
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
import {
  aiBuildPlacement,
  aiChooseOtherworldDomain,
  aiDeclareNextJudgement,
  aiRunFinancePhase,
  aiRunMagicChoice,
  aiRunMagicExpose,
} from '../ai/bot.js';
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
  p1FinanceN: 28,
  p2FinanceN: 28,
  p1Deck: { ...PRESET_DECKS.moon },
  p2Deck: { ...PRESET_DECKS.judgement },
  // Finance modal draft controls
  finDraft: {
    cdTerm: 2,
    cdAmount: 20,
    bondTier: 'bond_ig',
    bondAmount: 20,
    loanAmount: 20,
    consumption: null,
  },

  match: null,
  activePid: 'p1', // whose placement is currently being edited
  draftSlots: {
    p1: [null, null, null, null, null],
    p2: [null, null, null, null, null],
  },
  selectedCardUid: null, // click hand card -> then click target slot!
  selectedSlotIdx: null, // optional: click empty slot -> then click hand card
  hotseatCurtain: null, // null | { nextPid, reason }
  magicPerformDraft: { p1: true, p2: true }, // 魔術一: whether to consume 【魔術表演】 when placing 【謎底】
  magicExposePicks: [], // 魔術一 Stage D: 2 selected slot indices 0..4 for 《揭露》

  // Remote multiplayer state
  remote: {
    status: 'idle', // 'idle' | 'connected' | 'reconnecting' | 'disconnected' | 'error'
    serverOrigin: '', // optional manual server origin (used only if opened via file://)
    serverInfo: null, // { publicUrl, lanUrls, port }
    fbConfigDraft: '',
    showFbConfig: false,
    nickname: initialRoomParam ? '玩家 B' : '玩家 A',
    trait: initialRoomParam ? 'judgement' : 'moon',
    financeN: 28,
    deck: { ...(initialRoomParam ? PRESET_DECKS.judgement : PRESET_DECKS.moon) },
    joinCode: initialRoomParam,
    room: null, // { code, status, seats: { p1, p2 } }
    yourPid: null, // 'p1' | 'p2'
    token: null,
    lastSyncedRound: 0,
  },

  // Modals
  deckEditorPid: null, // 'p1' | 'p2' | 'remote' | null
  viewDeckPid: null, // 'p1' | 'p2' | null (in-match initial 60-card decklist viewer)
  dreamShopPid: null, // 'p1' | 'p2' | null (《夢裡什麼都有商店》)
  dreamHideSlotDraft: 0, // 0..4 secret slot selection draft for 《你猜我在哪》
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
  ui.magicPerformDraft = { p1: true, p2: true };
  ui.magicExposePicks = [];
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
    p1FinanceN: ui.p1FinanceN,
    p2FinanceN: ui.p2FinanceN,
    p1IsAI: false,
    p2IsAI: ui.mode === 'ai',
  });
  ui.screen = 'battle';
  ui.activePid = 'p1';
  ui.hotseatCurtain = null;
  ui.finDraft.consumption = null;
  resetDrafts();
  beginRoundFlow();
  sfx.reveal();
  render({ scrollTop: true });
}

function autoRunAIFinanceAndRoundStart() {
  if (!ui.match) return;
  if (ui.match.phase === 'finance_pre_r1' || ui.match.phase === 'finance_round_end') {
    for (const pid of ['p1', 'p2']) {
      const p = ui.match.players[pid];
      if (p.isAI && p.trait === 'finance' && p.finance?.pendingPhase) {
        aiRunFinancePhase(ui.match, pid);
      }
    }
  }
  if (ui.match.phase === 'choose_otherworld' && ui.match.pendingOtherworldChoice) {
    const ownerPid = ui.match.pendingOtherworldChoice.ownerPid;
    if (ui.match.players[ownerPid].isAI) {
      const pick = aiChooseOtherworldDomain(ui.match, ownerPid);
      if (pick) chooseOtherworldDomain(ui.match, ownerPid, pick);
    }
  }
  for (const pid of ['p1', 'p2']) {
    const p = ui.match.players[pid];
    if (p.isAI && p.trait === 'judgement' && p.judgement.nextSlot === null) {
      const dec = aiDeclareNextJudgement(ui.match, pid);
      declareNextJudgement(ui.match, pid, dec.slot, dec.theme);
    }
  }
  if (ui.match.phase === 'magic_expose') {
    for (const pid of ['p1', 'p2']) {
      if (ui.match.players[pid].isAI) aiRunMagicExpose(ui.match, pid);
    }
  }
  if (ui.match.phase === 'magic_choice') {
    for (const pid of ['p1', 'p2']) {
      if (ui.match.players[pid].isAI) aiRunMagicChoice(ui.match, pid);
    }
  }
}

function beginRoundFlow() {
  stopAutoPlay();
  resetDrafts();
  ui.finDraft.consumption = null;
  startNewRound(ui.match);
  autoRunAIFinanceAndRoundStart();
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
  return [...p.hand, ...p.judgement.derivedHand, ...(p.dream?.shopHand || [])].find((c) => c.uid === uid) || null;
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
  if (card.cardId === 'dream_wake' && slotIdx !== 4) {
    return { ok: false, reason: '《夢，該醒了》僅能配置於第 5 格（本輪最後一個行動）' };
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
    order.shieldElements = ['fire'];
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
    shieldElements: o.shieldElements || (o.shieldElement ? [o.shieldElement] : null),
    useTianqing: Boolean(o.useTianqing),
    repayDebt: Boolean(o.repayDebt),
    targetTimeMark: o.targetTimeMark || null,
    attackFruit: o.attackFruit || null,
    defenseFruit: o.defenseFruit || null,
    magicPerform: Boolean(o.magicPerform),
    disguiseCardId: o.disguiseCardId || null,
    disguiseShieldElement: o.disguiseShieldElement || null,
  }));
}

function confirmActivePlacement() {
  const pid = ui.activePid;
  const slots = ui.draftSlots[pid];
  const p = ui.match.players[pid];

  // Apply 魔術一 perform toggle cleanly onto slotOrders
  if (p.trait === 'magic' && slots.every((s) => s && s.card)) {
    const hasMyst = slots.some((s) => s.card.mystery);
    const wantsPerf = Boolean(ui.magicPerformDraft[pid] && hasMyst && p.magic.hasPerformance);
    for (const s of slots) {
      s.magicPerform = false;
      if (!wantsPerf) {
        s.disguiseCardId = null;
        s.disguiseShieldElement = null;
      }
    }
    if (wantsPerf) slots[0].magicPerform = true;
  }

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
    autoRunAIFinanceAndRoundStart();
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
  autoRunAIFinanceAndRoundStart();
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
  autoRunAIFinanceAndRoundStart();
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
    finance_pre_r1: '開局前初始理財（Pre-R1）',
    finance_round_end: '輪末金融理財與消費結算',
    magic_expose: '魔術翻牌：《揭露》推理推敲',
    magic_choice: '魔術識破失敗：選項 1／2 決斷',
    choose_otherworld: '選擇展開【異界空間】',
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
        <span style="font-size:0.74rem;color:var(--ink-soft);font-family:var(--font-num);font-weight:700;">v1.9</span>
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
          ${
            mySeat.trait === 'finance'
              ? `
            <div class="finance-n-bar">
              <span>🏖️ 【金融一】開局標記自訂：<strong>休閒 ${mySeat.financeN ?? ui.remote.financeN} 張</strong> ／ <strong>工作 ${60 - (mySeat.financeN ?? ui.remote.financeN)} 張</strong></span>
              <input type="range" min="20" max="40" value="${mySeat.financeN ?? ui.remote.financeN}" data-input="remote-finance-n" />
            </div>
          `
              : ''
          }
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
        ${
          curTrait === 'finance'
            ? `
          <div class="finance-n-bar">
            <span>🏖️ 【金融一】開局標記自訂（n ∈ [20, 40]）：<strong>休閒 ${isP1 ? ui.p1FinanceN : ui.p2FinanceN} 張</strong> ／ <strong>工作 ${60 - (isP1 ? ui.p1FinanceN : ui.p2FinanceN)} 張</strong></span>
            <input type="range" min="20" max="40" value="${isP1 ? ui.p1FinanceN : ui.p2FinanceN}" data-input="${isP1 ? 'p1-finance-n' : 'p2-finance-n'}" />
          </div>
        `
            : ''
        }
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
          <p class="lobby-hero-sub">完整實作《基礎規則 v1.3》與九大專屬特性：《月華》《審判》《星宿》《時序》《善惡》《夢貘》《異界》《金融》《魔術》</p>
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

// Per-render registry of passive/status sticky-note entries
let passiveNotes = new Map();
let passiveNoteSeq = 0;
function registerPassiveNote(entry) {
  const id = `pn_${++passiveNoteSeq}`;
  passiveNotes.set(id, entry);
  return id;
}

function renderTraitResources(p, pid, isSelfActive) {
  const chips = [];
  const addChip = (cls, label, note) => {
    const nid = registerPassiveNote(note);
    chips.push(`<span class="chip ${cls}" data-note-passive="${nid}">${label}</span>`);
  };

  // === Base & Control Statuses ===
  if (p.enchant && p.enchant.stacks > 0) {
    const el = ELEMENTS[p.enchant.element];
    const st = p.enchant.stacks;
    const extraText =
      p.enchant.element === 'fire'
        ? `額外 <strong>+${st * 2} 火傷</strong>（下次劍招基礎總計 ${3 + st * 2} 火傷）`
        : p.enchant.element === 'water'
          ? `額外 <strong>+${st} 水傷並回復 ${st} 血</strong>（下次劍招基礎總計 ${3 + st} 水傷）`
          : `額外 <strong>+${st} 雷傷</strong>（下次劍招基礎總計 ${3 + st} 雷傷；若敵同格《閃避》判定失敗額外固定 <strong>+2 雷傷</strong>）`;
    addChip('yellow', `✨ ${el.short}附魔 ×${st}`, {
      icon: p.enchant.element,
      title: `${el.name}附魔（×${st} 層）`,
      badge: '附魔',
      body: `下一次《基礎劍招》將消耗全部層數並整次轉為<strong>${el.name}</strong>，${extraText}。`,
      extra: '同屬性可無限疊加並跨輪保留；打出異屬性附魔會取代並重置為 1 層。',
    });
  }
  if (p.armorBreakTurns > 0) {
    addChip('red', `💔 破甲 (${p.armorBreakTurns})`, {
      icon: 'armor_break',
      title: `破甲狀態（剩餘 ${p.armorBreakTurns} 行動）`,
      badge: '負面',
      body: '生效期間打出的《防禦》（含物理《防禦．果》）失效；若為星宿【玄武】，受擊減傷亦暫時失效。',
      extra: '不會影響《無敵》的絕對抗性。',
    });
  }
  if (p.shackleTurns > 0) {
    addChip('purple', `🔒 禁錮 (${p.shackleTurns})`, {
      icon: 'shackle',
      title: `禁錮狀態（剩餘 ${p.shackleTurns} 行動）`,
      badge: '負面',
      body: '生效期間打出的《閃避》直接失效（無法進行閃避判定）。',
    });
  }
  if (p.nextActionNullified) {
    const srcName = p.nextActionNullifySource === 'ice' ? '【北宮．玄武】冰屬性凍結' : '滿月《月相強化》';
    addChip('dark', '⛔ 下格無效化', {
      icon: 'shackle',
      title: '行動無效化',
      badge: '控場',
      body: `受到 <strong>${srcName}</strong> 影響，下一行動格打出的卡牌直接進入棄牌堆，不觸發攻防與輔助效果。`,
      extra: '不影響月華格末《蓄能》、既有機制召喚物、審判牌與《無敵》。',
    });
  }

  // === Cross-Trait Debuffs / Marks ===
  if (p.judgement.publicOpinion > 0) {
    addChip('yellow', `📣 輿論 ×${p.judgement.publicOpinion}`, {
      icon: 'scales',
      title: `輿論反制（×${p.judgement.publicOpinion} 層）`,
      badge: '反制標記',
      body: '當對手【審判一】在「禁止攻擊」主題猜中時，自動消耗 1 層【輿論】使其該次審判完全無效，並反令對手 +1【不公】。',
      extra: '不干擾「禁止治療」與「不予評價」。',
    });
  }
  if (p.virtueSin.salvation > 0) {
    const redPct = Math.min(100, p.virtueSin.salvation * 2);
    addChip('blue', `🕊️ 超渡 ×${p.virtueSin.salvation} (-${redPct}%)`, {
      icon: 'halohands',
      title: `超渡減傷（${p.virtueSin.salvation} 層）`,
      badge: '減益',
      body: `每層使自身造成的攻擊傷害降低 2%（採加算累計），目前造成傷害 <strong>-${redPct}%</strong>（50 層降至 0 傷）。`,
    });
  }
  if (p.virtueSin.karmaFire > 0) {
    addChip('red', `🔥 業火 ×${p.virtueSin.karmaFire} (+${p.virtueSin.karmaFire}%)`, {
      icon: 'fire',
      title: `業火易傷（${p.virtueSin.karmaFire} 層）`,
      badge: '減益',
      body: `每層使自身承受的攻擊傷害提高 1%（採加算累計），目前承傷 <strong>+${p.virtueSin.karmaFire}%</strong>。`,
      extra: '聖人／天界聖光傷與魔物連協傷不吃【業火】增傷。',
    });
  }
  if (p.virtueSin.offering > 0) {
    const tiers = Math.floor(p.virtueSin.offering / 5);
    addChip('red', `🩸 祭品 ×${fmtNum(p.virtueSin.offering)}`, {
      icon: 'halohands',
      title: `祭品（${fmtNum(p.virtueSin.offering)} 層）`,
      badge: '減益',
      body: `每完整 5 層使閃避率降低 4%（目前 <strong>-${tiers * 4}%</strong>），且每次受敵攻擊命中時令敵額外獲得 <strong>+${tiers} 層【罪孽】</strong>。`,
    });
  }
  if (p.virtueSin.shadowSplitTurns > 0) {
    addChip('purple', `👤 分影 (${p.virtueSin.shadowSplitTurns})`, {
      icon: 'invincible',
      title: `分影標記（剩餘 ${p.virtueSin.shadowSplitTurns} 行動）`,
      badge: '天界減益',
      body: '持有【分影】期間，若擊殺處於【天界之主】的對手，會觸發其一次性【奪捨】復活並反奪我方血量與最大血量上限。',
    });
  }
  if (p.virtueSin.tauntedByShadow) {
    addChip('dark', '👁️ 被嘲諷', {
      icon: 'halohands',
      title: '無相影魔【嘲諷】',
      badge: '控場',
      body: '下一次攻擊將強制改打在《無相影魔》身上，對敵方本體造成 0 點傷害後移除此狀態。',
    });
  }
  if (p.chronos.timeFlawTurns > 0) {
    addChip('blue', `⏱️ 時隙破綻 +4 (${p.chronos.timeFlawTurns})`, {
      icon: 'time_flaw',
      title: `時隙破綻（剩餘 ${p.chronos.timeFlawTurns} 階段）`,
      badge: '易傷',
      body: '承受攻擊傷害（含敵方【攻擊．因】對快照還債結算）固定 <strong>+4 點</strong>，計算於【因果閉環】增傷與敵方百分比減傷／增傷之前。',
      extra: '不影響《攻擊．果》本身與間接非攻擊傷害。',
    });
  }
  if (p.dream?.disturb > 0) {
    addChip('purple', `💢 擾夢 ×${p.dream.disturb}`, {
      icon: 'dream',
      title: `擾夢（${p.dream.disturb} 層）`,
      badge: '夢貘減益',
      body: `放大對手【夢貘一】退場終結技與收頭技傷害：<br/>• 《起床氣》：10 + 2×${p.dream.disturb} = <strong>${10 + 2 * p.dream.disturb} 暗傷</strong><br/>• 《夢醒時分》：15 + 2×${p.dream.disturb} = <strong>${15 + 2 * p.dream.disturb} 暗傷</strong><br/>• 《夢，該醒了》：額外 <strong>+${2 * p.dream.disturb} 暗傷</strong>`,
      extra: '上述技能結算後將清空全部【擾夢】。',
    });
  }
  if (p.dream?.radiations?.length > 0) {
    const cnt = p.dream.radiations.length;
    const remList = p.dream.radiations.map((r) => `${r.remainingTurns}格`).join('、');
    addChip('red', `☢️ 輻射 ×${cnt} (-${cnt * 3}/格)`, {
      icon: 'dream_nuke',
      title: `核彈【輻射】（共 ${cnt} 層獨立計時）`,
      badge: '不可淨化',
      body: `每次行動格開始時，每層承受 <strong>3 點毒屬性傷害</strong>（目前下格跳毒 <strong>${cnt * 3} 傷</strong>），並各倒數 1 行動。<br/>各層剩餘時間：<strong>${remList}</strong>`,
      extra: '不屬於敵方本體傷害、不可被《淨化》消除、亦不被毒《屬性盾》阻擋。',
    });
  }
  if (p.dream?.dazeTurns > 0) {
    addChip('purple', `😵 迷離 (${p.dream.dazeTurns}格)`, {
      icon: 'dream_sleep',
      title: `迷離狀態（剩餘 ${p.dream.dazeTurns} 行動）`,
      badge: '45% 干擾',
      body: '生效期間打出非特性衍生之一般手牌時，有 <strong>45% 固定機率直接無效化</strong>（進入棄牌堆，不觸發攻防與輔助效果）。',
      extra: '審判衍生牌、《無敵》與夢境商店牌等特性衍生牌不受【迷離】無效化。',
    });
  }
  if (p.otherworld?.resentment > 0) {
    addChip('purple', `👁️ 怨念 ×${p.otherworld.resentment}`, {
      icon: 'otherworld',
      title: `怨念（${p.otherworld.resentment} 層）`,
      badge: '異界減益',
      body: '每打出一張帶【汙染】的牌便疊加 +1【怨念】。<br/>當【異界空間】展開時，雙方所有【怨念】將 <strong>1 比 1 轉化為【苦痛】</strong>（第 5 輪起展開再 +1、第 10 輪起共 +2）。',
    });
  }
  if (p.otherworld?.pain > 0 || ui.match?.otherworldDomain) {
    const myPain = p.otherworld?.pain || 0;
    const oppP = ui.match?.players?.[pid === 'p1' ? 'p2' : 'p1'];
    const oppPain = oppP?.otherworld?.pain || 0;
    const sum = myPain + oppPain;
    const prob = sum > 0 ? ((myPain / sum) * 100).toFixed(1) : '50.0';
    const execDmg = myPain >= 20 ? myPain * 4 : myPain * 2;
    addChip(myPain >= 20 ? 'dark' : 'red', `🩸 苦痛 ×${myPain} (${prob}%｜結算-${execDmg})`, {
      icon: 'end_is_near',
      title: `苦痛（${myPain} 層${myPain >= 20 ? ' ★≥20 翻倍警告' : ''}）`,
      badge: '空間處刑',
      body: `• 當前馬太效應中招機率：<strong>${prob}%</strong>（${myPain} ÷ ${sum}）<br/>• 空間第 10 格大結算絕對穿透暗傷：<strong>${execDmg} 點</strong>（每層 2 傷，≥20 層翻倍為每層 4 傷，無視閃避／屬性盾／所有減傷）。`,
      extra: '空間內單方面造傷可轉移 1 層給對方（歸零自動保底回 1 層）；雙方互傷各 +1 層。',
      wide: true,
    });
  }
  if (p.chronos.soulBar > 0) {
    addChip('purple', `👻 靈魂血條 ${fmtNum(p.chronos.soulBar)}（負血免死）`, {
      icon: 'hourglass',
      title: `靈魂血條（${fmtNum(p.chronos.soulBar)} 點）`,
      badge: '負血免死',
      body: '只要持有靈魂血條（> 0），便處於【負血】狀態，<strong>不會因當前血量 ≤ 0 而死亡</strong>；直至靈魂血條歸零時解除【負血】並立即判定生死。',
      extra: '若對方的攻擊債務到期違約，將清除對應靈魂血條並回復等量血量。',
    });
  }
  if (p.chronos.timeMarks.length > 0) {
    for (const tm of p.chronos.timeMarks) {
      addChip('blue', `📸 時間標記${tm.slotIdx === 1 ? '一' : '二'} (${tm.remainingTurns}格: ${tm.snapshot.label})`, {
        icon: 'time_flaw',
        title: `時間標記${tm.slotIdx === 1 ? '一' : '二'}（剩餘 ${tm.remainingTurns} 行動）`,
        badge: '狀態快照',
        body: `凍結狀態：<strong>${tm.snapshot.label}</strong>。<br/>敵方【時序一】可以【攻擊．因】劍招對此快照結算還債（傷害無條件捨去）。`,
        extra: '每人至多同時持有 2 個時間標記，到期自動消散。',
      });
    }
  }

  // === 月華一 Resources ===
  if (p.trait === 'moon') {
    const n = p.moon.stacks;
    const base = n >= 1 ? 3 : 2;
    addChip('dark', `🌙 月 ×${n}`, {
      icon: 'moon',
      title: `專屬資源【月】（目前 ${n} 層）`,
      badge: '月華資源',
      body: `永久累積無上限，供《夜幕降臨》(耗1)、《月相強化》(耗2/4)、《蝕月禁典》(耗盡) 使用。<br/>若此刻施放《蝕月禁典》預估暗傷：<br/>• 新月 <strong>${fmtNum(base * 1.1 + n)}</strong>｜弦月 <strong>${fmtNum(base * 1.2 + 2 * n)}</strong>｜滿月 <strong>${fmtNum(base * 1.6 + 3 * n)}</strong>`,
      extra: n >= 31 ? '★ 已達 31 層以上：滿月《蝕月禁典》將無法被閃避且無視暗盾！' : '滿月消耗 ≥ 31 層【月】時《蝕月禁典》無法閃避。',
    });
    if (p.moon.nightfallCount > 0) {
      const rate = Math.min(100, 50 * Math.pow(1.3, p.moon.nightfallCount));
      addChip('purple', `🌃 夜幕閃避 ${rate.toFixed(0)}%`, {
        icon: 'nightfall',
        title: `夜幕降臨閃避加成（本輪 ${p.moon.nightfallCount} 次）`,
        badge: '本輪增益',
        body: `本輪打出《閃避》的基礎閃避率提升為 <strong>${rate.toFixed(1)}%</strong>（50% × 1.3^${p.moon.nightfallCount}，上限 100%）。`,
      });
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

  // === 審判一 Resources ===
  if (p.trait === 'judgement') {
    const j = p.judgement;
    const pMult = Math.pow(j.authority ? 0.8 : 0.9, j.prestige);
    const sanction = (4 + 3 * j.prestige) * (j.authority ? 1.2 : 1.0);
    addChip('yellow', `⚖️ 威望 ${j.prestige}${j.authority ? ' ★權威' : ''}`, {
      icon: 'scales',
      title: `威望 ${j.prestige} 層${j.authority ? ' ＋【權威】強化中' : ''}`,
      badge: '審判被動',
      body: `• 最大血量上限：<strong>+${j.prestige * (j.authority ? 10 : 5)}</strong><br/>• 實受傷害倍率：<strong>×${(pMult * 100).toFixed(1)}%</strong>（每層${j.authority ? '減傷 20%' : '減傷 10%'}）<br/>• 當前《神罰．制裁》原始雷傷：<strong>${fmtNum(sanction)}</strong>`,
      extra: j.authority
        ? '★ 持有【權威】：《神罰．制裁》×1.2，且「禁止攻擊」猜錯時可消耗權威抵銷 1 次【不公】懲罰！'
        : '累積達 3 層【威望】立即觸發【權威】並清空全部【不公／不義】。',
    });

    const iMult = Math.pow(j.unrighteous ? 1.15 : 1.1, j.injustice);
    addChip('red', `⚠️ 不公 ${j.injustice}${j.unrighteous ? ' ☠不義' : ''}`, {
      icon: 'guilty',
      title: `不公 ${j.injustice} 層${j.unrighteous ? ' ＋【不義】惡化中' : ''}`,
      badge: '審判懲罰',
      body: `• 最大血量上限：<strong>-${j.injustice * (j.unrighteous ? 10 : 5)}</strong><br/>• 實受傷害倍率：<strong>×${(iMult * 100).toFixed(1)}%</strong>（每層${j.unrighteous ? '易傷 15%' : '易傷 10%'}）`,
      extra: j.unrighteous
        ? '☠ 已處於【不義】：需重新累積 3 層【威望】觸發【權威】才能清除。'
        : '達 3 層【不公】會觸發【不義】：清空所有威望／權威並送給敵方 1 層【輿論】。',
    });

    if (j.currentSlot !== null) {
      const showTheme =
        Boolean(j.currentTheme) &&
        (isSelfActive ||
          ui.mode === 'sandbox' ||
          (ui.match.phase === 'resolving' && ui.match.currentSlotIndex > j.currentSlot) ||
          ui.match.phase === 'round_end' ||
          ui.match.phase === 'finished');
      const tTxt = showTheme ? (j.currentTheme === 'forbid_attack' ? '禁止攻擊' : '禁止治療') : '主題隱藏';
      addChip('yellow', `📜 審判格 #${j.currentSlot + 1}（${tTxt}）`, {
        icon: 'discern',
        title: `本輪審判格：第 ${j.currentSlot + 1} 格`,
        badge: tTxt,
        body: '審判方於此格僅能配置三張衍生審判牌（有罪／無罪／不予評價），翻牌時正式公告主題並結算。',
        extra:
          tTxt === '禁止攻擊'
            ? '禁止攻擊：抓中敵方主動攻擊或猜中未攻 → +1 威望＋《神罰．制裁》（猜錯吃不公）。'
            : tTxt === '禁止治療'
              ? '禁止治療（無不公懲罰）：抓中敵方實際回血 → 回 5 血＋無效敵回血＋《神罰．詛咒》5 傷＆永降 5 上限。'
              : '主題將於該格翻牌結算時揭曉！',
      });
    }
  }

  // === 星宿一 Resources (Palace, Spirits, Four Symbols, AND Detailed Held Marks!) ===
  if (p.trait === 'constellation') {
    const c = p.constellation;
    const palObj = c.palace ? PALACES[c.palace] : null;
    const palDescMap = {
      qinglong:
        '• 物理攻擊轉為<strong>木屬性</strong>（木傷 20% 無視木盾）<br/>• 每層【四象．木】+10% 機率變異為<strong>風屬性</strong>（風傷吸血 20%）<br/>• 卡牌木／風傷 >0 疊 +1 木；滿 10 木自動《四海回春》（+20 上限、回 10 血、返 1 木）<br/>• 《破甲／禁錮》持續時間延長為 <strong>2 行動</strong>',
      xuanwu:
        '• 物理攻擊轉為<strong>水屬性</strong>（水傷 >10 永久 +2 最大血量上限）<br/>• 《防禦》額外 100% 擋水傷，且成功格擋回 1 血<br/>• 打帶星宿印記牌 +1 水（玄武印記 +2 水）<br/>• 每層【四象．水】+3% 機率變異為<strong>冰屬性</strong>（命中凍結敵下格並清四象水）',
      baihu:
        '• 《基礎劍招》固定基礎傷害 <strong>+1（3→4）</strong><br/>• 物理攻擊自帶 <strong>25% 基礎暴率、+50% 基礎暴傷</strong><br/>• 每層【四象．金】額外 +2.5% 暴率（上限 100%）、+5% 暴傷（無上限）',
      zhuque:
        '• 卡牌火屬性傷害 >0 時，50% 疊 +2【四象．火】、50% 疊 +1 火<br/>• 整局首次達 <strong>10 / 20 / 30 層火</strong> 自動免費施放《南明神焰》（10 火傷）<br/>• 滿 30 層跨宮合擊可<strong>保留朱雀雙召喚並獲得【涅槃】復活</strong>',
    };
    addChip('green', `✨ ${palObj ? palObj.name : '未進宮'}`, {
      icon: 'star',
      title: palObj ? `當前宮位：【${palObj.name}】` : '尚未進宮（無宮位狀態）',
      badge: '星宿宮位',
      body: palObj
        ? palDescMap[palObj.id]
        : '打出帶星宿印記的卡牌可收集對應七宿；集齊任一宮位全部 7 宿後，立即清空全部標記並發動《四靈》進宮！',
      extra: '規則重點：二十八星宿個別強化效果「僅於處於對應宮位時生效」。',
      wide: true,
    });

    if (c.spirits.length > 0) {
      const spTxt = c.spirits
        .map((s) => (s.heaven ? PALACES[s.palace].heavenSpiritName : PALACES[s.palace].spiritName))
        .join(' + ');
      const spLines = c.spirits.map((s) => {
        if (s.palace === 'qinglong') {
          return `• <strong>《${s.heaven ? '天靈．青龍' : '青龍'}》</strong>：每格 ${s.heaven ? '30%' : '20%'} 疊 +1 木並打 <strong>${s.heaven ? '7' : '5'} 木傷</strong>（可轉風吸血）`;
        }
        if (s.palace === 'xuanwu') {
          return `• <strong>《${s.heaven ? '天靈．玄武' : '玄武'}》</strong>：受擊（無破甲）${s.heaven ? '80%' : '50%'} 減傷 <strong>${s.heaven ? '7' : '5'} 點</strong>並疊 +${s.heaven ? '8' : '5'} 四象水`;
        }
        if (s.palace === 'baihu') {
          return `• <strong>《${s.heaven ? '天靈．白虎' : '白虎'}》</strong>：物理命中 >0 時連協追加 <strong>${s.heaven ? '4' : '2'} 物理傷</strong>（可暴擊）並疊 +1 四象金`;
        }
        return `• <strong>《${s.heaven ? '天靈．朱雀' : '朱雀'}》</strong>：每格穩定造成 <strong>${s.heaven ? '2' : '1'} 火傷</strong>並疊 +${s.heaven ? '3' : '1'} 四象火`;
      });
      addChip('yellow', `🐉 召喚：${spTxt}`, {
        icon: 'star',
        title: `場上星宿召喚物（${c.spirits.length} 隻）`,
        badge: '召喚被動',
        body: spLines.join('<br/>'),
        extra: '召喚物傷害屬於被動開火，不計入主動攻擊違規，且可穿透《無敵》。',
        wide: true,
      });
    }

    const fs = c.fourSymbols;
    const windPct = Math.min(100, fs.wood * 10);
    const icePct = Math.min(100, fs.water * 3);
    const hasZi = c.palace === 'baihu' && c.marks.includes('bh_zi');
    const hasShen = c.palace === 'baihu' && c.marks.includes('bh_shen');
    const critPct = Math.min(100, 25 + fs.metal * 2.5 + (hasZi ? 5 : 0));
    const critBonus = 50 + fs.metal * 5 + (hasShen ? 10 : 0);
    const firedTh = [10, 20, 30].map((t) => `${t}${c.fireThresholdsTriggered?.[t] ? '✓' : ''}`).join('/');
    addChip('', `木${fs.wood} / 水${fs.water} / 金${fs.metal} / 火${fs.fire}`, {
      icon: 'star',
      title: '四象層數即時換算',
      badge: '四象資源',
      body: `• <strong>木 ${fs.wood}</strong>：木轉風機率 <strong>${windPct}%</strong>（滿 10 觸發《四海回春》）<br/>• <strong>水 ${fs.water}</strong>：水轉冰機率 <strong>${icePct}%</strong>（命中凍結敵下格）<br/>• <strong>金 ${fs.metal}</strong>：白虎暴率 <strong>${fmtNum(critPct)}%</strong>／暴傷 <strong>+${critBonus}%</strong><br/>• <strong>火 ${fs.fire}</strong>：《南明神焰》門檻 [${firedTh}]（≥30 跨宮保朱雀）`,
      wide: true,
    });

    if (c.beimingShieldTurns > 0) {
      addChip('blue', `🛡️ 北冥玄盾 (${c.beimingShieldTurns})`, {
        icon: 'shield',
        title: `北冥玄盾（剩餘 ${c.beimingShieldTurns} 行動）`,
        badge: '天靈增益',
        body: '生效期間獲得 <strong>25% 最終減傷</strong>（所有承傷 ×0.75）。',
      });
    }
    if (c.nirvana) {
      const zq = c.spirits.find((s) => s.palace === 'zhuque');
      addChip('red', '🔥 涅槃就緒', {
        icon: 'fire',
        title: '【涅槃】一次性復活（就緒）',
        badge: '免死復活',
        body: zq?.heaven
          ? '致死時自動復活至 <strong>20 血</strong>，並免費施放一次 <strong>10 火傷《南明神焰》</strong>（移除天靈朱雀，整局限 1 次）。'
          : '致死時自動復活至 <strong>10 血</strong>（移除朱雀，整局限 1 次）。',
      });
    }

    // ⭐ Detailed hoverable chips for EACH of the 4 Palaces' Held Marks!
    const palChips = Object.values(PALACES).map((pal) => {
      const heldList = pal.mansions.filter((m) => c.marks.includes(m.id));
      const missingList = pal.mansions.filter((m) => !c.marks.includes(m.id));
      const isCurPal = c.palace === pal.id;
      const curSpirit = c.palace ? c.spirits.find((s) => s.palace === c.palace) : null;

      let goalHint = '';
      if (!c.palace) {
        goalHint = `集齊 7 宿發動《四靈．${pal.short}》進入【${pal.name}】`;
      } else if (isCurPal) {
        goalHint = curSpirit?.heaven
          ? '本宮已升級為《天靈》最終形態'
          : `再次集齊 7 宿升級《${pal.heavenSpiritName}》並施放進階大招`;
      } else {
        const combo = CROSS_PALACE_COMBOS[`${c.palace}->${pal.id}`];
        if (combo) {
          const enh = Boolean(curSpirit?.heaven || (c.palace === 'zhuque' && fs.fire >= 30));
          const hits = enh ? combo.enhHits : combo.baseHits;
          const hitTxt = hits.map((h) => `${h.amount}${ELEMENTS[h.element].short}`).join(' + ');
          goalHint = `集齊 7 宿觸發跨宮合擊《${enh ? combo.enhName : combo.baseName}》（${hitTxt}）並轉進${pal.short}宮`;
        }
      }

      const rowsHtml = [
        ...heldList.map(
          (m) =>
            `<div class="mansion-note-row"><span><strong>✓【${m.short}】</strong></span><span>${m.desc}</span></div>`
        ),
        ...missingList.map(
          (m) =>
            `<div class="mansion-note-row missing"><span>○【${m.short}】</span><span>${m.desc}（尚未取得）</span></div>`
        ),
      ].join('');

      const nid = registerPassiveNote({
        icon: 'star',
        title: `【${pal.name}】標記（${heldList.length}/7）`,
        badge: isCurPal ? '生效中' : '未進此宮',
        body:
          heldList.length === 0
            ? `<div style="color:var(--ink-soft);">目前尚未持有此宮位任何星宿標記。</div><div class="mansion-note-list">${rowsHtml}</div>`
            : `<div>${isCurPal ? '<strong>★ 以下已持有標記正即時生效：</strong>' : '<strong>※ 非當前宮位（僅計七宿進度，暫不觸發個別加成）：</strong>'}</div><div class="mansion-note-list">${rowsHtml}</div>`,
        extra: goalHint,
        wide: true,
      });

      return `<span class="palace-mini-chip ${isCurPal ? 'active-palace' : ''} ${heldList.length > 0 ? 'has-marks' : ''}" data-note-passive="${nid}">${pal.short[0]}${heldList.length}/7</span>`;
    });
    chips.push(`<span class="palace-prog-group">⭐${palChips.join('')}</span>`);
  }

  // === 時序一 Resources ===
  if (p.trait === 'chronos') {
    const ch = p.chronos;
    const loopPct = ch.causeLoop * 4;
    addChip('blue', `⏳ 閉環 ${ch.causeLoop} (+${loopPct}%${ch.causeLoop >= 6 ? ' · 15格' : ''})`, {
      icon: 'hourglass',
      title: `因果閉環（目前 ${ch.causeLoop} 層 · 最終攻擊 +${loopPct}%）`,
      badge: ch.causeLoop >= 6 ? '15 格延長中' : '時序資源',
      body: `以非物理（附魔）《基礎劍招》還債時 +1 層。<br/>• <strong>最終增傷（無上限）</strong>：每層使攻擊傷害（含還債快照結算）提高 <strong>+4%</strong>（目前 ×${(1 + 0.04 * ch.causeLoop).toFixed(2)}，計於【時隙破綻】+4 之後、敵方減傷之前）。<br/>• <strong>延長債期</strong>：達 6 層（嚴格 >5）時，新獲得攻擊債延長為 <strong>15 行動</strong>；也可耗 1 層覆蓋舊時間標記。`,
      wide: true,
    });
    if (ch.debts.length === 0) {
      addChip('green', '✓ 無因果債務', {
        icon: 'hourglass',
        title: '目前無任何因果債務',
        badge: '安全',
        body: '可透過點擊已放置行動格附掛 0 行動《攻擊．果》或《防禦．果》透支未來。',
      });
    } else {
      for (const d of ch.debts) {
        const isAtk = d.type === 'attack' || d.type === 'attr_attack';
        const lbl =
          d.type === 'attack' ? '物債' : d.type === 'attr_attack' ? '屬債' : d.type === 'defense' ? '防債' : '盾債';
        const fullName =
          d.type === 'attack'
            ? '因果．攻擊（物理）'
            : d.type === 'attr_attack'
              ? '因果．屬性攻擊'
              : d.type === 'defense'
                ? '因果．防禦'
                : '因果．屬性盾';
        const repayWay =
          d.type === 'attack'
            ? '打出純物理《基礎劍招》並勾選【還債模式】對快照抵銷'
            : d.type === 'attr_attack'
              ? '打出附魔《基礎劍招》並勾選【還債模式】對快照抵銷（同時 +1 因果閉環）'
              : d.type === 'defense'
                ? '打出 1 張《防禦》並勾選【還債模式】1 比 1 抵銷'
                : '打出 1 張《屬性盾》並勾選【還債模式】1 比 1 抵銷';
        const penaltyTxt = isAtk
          ? `自身最大血量永久 <strong>-${d.layers * 2}</strong>，且敵方清除對應靈魂血條並回血`
          : `自身最大血量永久 <strong>-${fmtNum(Math.max(2, d.blockedDmg * 2))}</strong>（實擋 ${fmtNum(d.blockedDmg)}，保底扣 2）`;
        addChip('red', `📜 ${lbl}×${d.layers} (${d.remainingTurns}格)`, {
          icon: 'hourglass',
          title: `【${fullName}】×${d.layers} 層`,
          badge: `剩 ${d.remainingTurns} 行動`,
          body: `• <strong>還債方式</strong>：${repayWay}<br/>• <strong>到期違約懲罰</strong>：${penaltyTxt}`,
          extra: isAtk ? '⚠ 持有未清償攻擊債期間，我方非還債傷害至多使敵方剩 1 血！' : '防禦債固定 10 行動，不受因果閉環延長。',
          wide: true,
        });
      }
    }
  }

  // === 善惡一 Resources ===
  if (p.trait === 'virtue_sin') {
    const vs = p.virtueSin;
    const stateMap = {
      none: '無狀態',
      saint: '【聖人】',
      heaven_lord: '【天界之主】',
      demon: '【惡魔】',
      demon_lord: '【魔界之主】',
    };
    const stateDetail = {
      none: '牌庫標記 50% 正義／50% 殺戮。累積 20 功德進入【聖人】，累積 20 罪孽進入【惡魔】。',
      saint: '標記 80% 正義／20% 殺戮。打正義牌附 <strong>2 光傷</strong>；正義格擋成功疊 +2【超渡】並啟本輪 20% 減傷；達 40 功德晉升【天界之主】。誤打殺戮牌有【墮化】風險！',
      heaven_lord: '最終形態鎖定（100% 正義）。《防禦》全轉《無敵》（功德 ≥11 耗 10 全免手牌傷並疊【天威】），打正義牌 +2 功德與 2 光傷；帶一次性【奪捨】復活。',
      demon: '標記 20% 正義／80% 殺戮。掉血與打殺戮累積【血池】（每 10 層 +1 傷，被擋削敵 1 上限疊【祭品】）；滿 45 血池可展開【魔界之門】。誤打正義牌扣 1 罪孽自傷 1 血（0 罪孽則退出）。',
      demon_lord: '最終形態鎖定（100% 殺戮）。打殺戮牌 +2 罪孽（攻擊命中 +4 罪孽與 +1 業火）；我方攻擊造傷 >0 時場上全體魔物依序連協開火！',
    };
    addChip('yellow', `☯ ${stateMap[vs.state]}${vs.corrupted ? '（墮化）' : ''}`, {
      icon: 'halohands',
      title: `善惡形態：${stateMap[vs.state]}`,
      badge: vs.lockedFinal ? '最終形態' : '成長階段',
      body: stateDetail[vs.state],
      extra: vs.corrupted ? '☠ 永久【墮化】標記：受到光屬性傷害 ×1.50、受到暗屬性傷害 ×0.90。' : null,
      wide: true,
    });

    addChip('', `功德 ${vs.merit} ｜ 罪孽 ${vs.sin}`, {
      icon: 'halohands',
      title: `功德 ${vs.merit} ／ 罪孽 ${vs.sin}`,
      badge: '陣營資源',
      body: '• <strong>功德</strong>：20 進【聖人】、40 晉升【天界之主】；天界《無敵》功德 ≥11 耗 10 全免手牌傷害；【奪捨】每 10 功德折算 1 血。<br/>• <strong>罪孽</strong>：20 進【惡魔】；惡魔誤打正義牌時每張耗 1 罪孽。',
    });

    if (vs.state === 'heaven_lord') {
      addChip('yellow', `⚡ 天威 ${vs.heavenMight}`, {
        icon: 'invincible',
        title: `天威（目前 ${vs.heavenMight} 層）`,
        badge: vs.heavenMight >= 4 ? '可宣告天傾！' : '天界資源',
        body: `《無敵》擋下原始傷 ≥3 獲 +1 層（≥10 獲 +2 層）。<br/>達 <strong>4 層</strong>時可於《基礎劍招》宣告【天傾】：消耗全部 ${vs.heavenMight} 層，基礎 +${vs.heavenMight * 3}、最終 ×2、敵掛 5 格【分影】${vs.heavenMight >= 5 ? `，並溢層回 ${(vs.heavenMight - 4) * 10} 血` : ''}。`,
      });
    }
    if (vs.saintRoundDR) {
      addChip('blue', '🛡️ 聖減20%', {
        icon: 'shield',
        title: '聖人本輪減傷（20%）',
        badge: '本輪生效',
        body: '本輪已透過正義防禦牌成功格擋，本輪剩餘行動承受傷害 <strong>×0.80</strong>（同輪不疊加）。',
      });
    }
    if (vs.state === 'demon' || vs.state === 'demon_lord') {
      const flatBonus = Math.floor(vs.bloodPool / 10);
      addChip('red', `🩸 血池 ${fmtNum(vs.bloodPool)}`, {
        icon: 'fire',
        title: `血池（${fmtNum(vs.bloodPool)} 層）`,
        badge: flatBonus > 0 ? `+${flatBonus} 固傷` : '惡魔資源',
        body: `每掉 1 血（或惡魔打殺戮牌）+1 層。<br/>• 目前每完整 10 層提供：攻擊最終傷害 <strong>+${flatBonus} 固定傷害</strong>；若攻擊被擋／閃避，改為永久削減敵方 1 點最大血量上限並疊【祭品】。<br/>• 達 45 層可展開【魔界之門】（每 15 層召喚 1 隻永久魔物）。`,
        wide: true,
      });
    }
    if (vs.demons.length > 0) {
      const dLines = vs.demons.map((d) => {
        if (d.id === 'soul_hound') return '• <strong>《噬魂犬》</strong>：連協 1 暗傷並回復我方 1 血';
        if (d.id === 'skeleton') return '• <strong>《骷髏》</strong>：連協 2 暗傷';
        if (d.id === 'demon_general') {
          return `• <strong>《魔將》</strong>：蓄力→5 無屬性重擊循環（目前：${d.chargeReady ? '<strong>重擊就緒 5 傷</strong>' : '待蓄力'}）`;
        }
        if (d.id === 'faceless_shadow') {
          return `• <strong>《無相影魔》</strong>：連協 2 暗傷，10% 附加【嘲諷】（已觸發 ${d.tauntsUsed}/3 次）`;
        }
        return '• <strong>《焚世骨龍》</strong>：連協 2 暗傷；致死時自爆反炸 20 並鎖血 1 點至輪末';
      });
      addChip('dark', `👹 魔物：${vs.demons.map((d) => d.name).join('、')}`, {
        icon: 'halohands',
        title: `駐場魔物軍團（共 ${vs.demons.length} 隻）`,
        badge: '連協進攻',
        body: `每當我方本格攻擊對敵造成 >0 傷害時，依序觸發連協：<br/>${dLines.join('<br/>')}`,
        extra: '魔物傷害不吃【業火】與【血池】增傷（暗傷對【墮化】仍 ×0.90）。',
        wide: true,
      });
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

  // === 夢貘一 Resources ===
  if (p.trait === 'dream' && p.dream) {
    const dm = p.dream;
    const branchNames = { power: '力大無窮', wish: '心想事成', chaos: '邏輯崩壞' };
    const stageLabel =
      dm.stage === 'awake'
        ? '☀️ 清醒期'
        : dm.stage === 'sleep'
          ? '😴【睡眠】'
          : `🌈【深眠．${branchNames[dm.branch] || ''}】`;
    const stageBody =
      dm.stage === 'awake'
        ? '• 任一格結算後最終血量 ≥ 結算前（無損）→ <strong>+1【睡意】</strong>。<br/>• 格末達 <strong>8 層【睡意】</strong>立即進入【睡眠】！'
        : dm.stage === 'sleep'
          ? '• <strong>強化《屬性盾》</strong>：成功擋 35% 反彈 +3 睡意；受非指定本體傷耗 1 睡意回 50%（保底 3 血）；空盾使敵下次攻擊 -2。<br/>• <strong>強化《治療》</strong>：未受攻回 5 血 +3 睡意；受攻回 2 血並牌面 -1 睡意。<br/>• 格末無損 +1 睡意；受本體傷淨損血 -1 睡意並給敵 +1【擾夢】。<br/>• 達 <strong>22 層</strong>進【深度休眠】；歸零退出並發動《起床氣》！'
          : dm.branch === 'power'
            ? '• 繼承強化盾療（不疊睡意）。受 ≤5 本體傷減 1；受 >5 本體傷淨損血扣 2 睡意、敵 +1 擾夢、反彈 2 暗傷。<br/>• 全攻擊牌帶【夢遊】：耗 4 睡意將《基礎劍招》轉為 <strong>《夢影交纏》</strong>（max(10, 20 − ⌊睡意/2⌋) 暗傷、無視暗盾、<strong>保留既有附魔</strong>）。<br/>• 睡意 <4 打【夢遊】劍招：正常打劍招並將剩餘睡意轉【殘夢】，格末發動 <strong>《夢醒時分》</strong>（15+2×擾夢；≥2 殘夢返還 5 睡意且無睡意朦朧）！'
            : dm.branch === 'wish'
              ? '• 繼承強化盾療（不疊睡意）。受 >5 本體傷淨損血扣 2 睡意、敵 +1 擾夢、自回 1 血（≤2 睡意直接退出發動《起床氣》）。<br/>• 出牌階段開啟 <strong>《夢裡什麼都有商店》</strong> 購買 5 種衍生牌（未使用牌輪末銷毀返 ⌈50%⌉ 睡意）。<br/>• ⚠ 若輪末【睡意】為 0 層，將強制無《起床氣》退場、清空敵【擾夢】並吃滿 3 行動【睡意朦朧】！'
              : '• 繼承強化盾療（不疊睡意）。每格開始自動耗 1 睡意回 <strong>2.5 血</strong>；受敵攻（每格 1 次）耗 1 睡意減 3 傷並附加 <strong>+2【擾夢】</strong>。<br/>• 每輪鎖定後、第 1 格前有 <strong>30% 觸發時間錯配</strong>：重排雙方一般手牌（審判格／時序果牌留原格），自獲 +2【殘夢】、敵受 8 暗傷 +2【擾夢】、支付 5 睡意（不足直接清空於第 1 格前發動《起床氣》）。';

    addChip(dm.stage === 'deep_sleep' ? 'purple' : dm.stage === 'sleep' ? 'blue' : 'yellow', stageLabel, {
      icon: 'dream',
      title: `夢貘睡眠階段：${stageLabel}`,
      badge: dm.stage === 'deep_sleep' ? '美夢時刻' : dm.stage === 'sleep' ? '一階強化' : '蓄眠中',
      body: stageBody,
      wide: true,
    });

    const nextEntangle = Math.max(10, 20 - Math.floor(dm.sleepiness / 2));
    addChip('yellow', `💤 睡意 ${dm.sleepiness}${dm.stage === 'awake' ? '/8' : dm.stage === 'sleep' ? '/22' : ''}`, {
      icon: 'dream',
      title: `睡意資源（目前 ${dm.sleepiness} 層）`,
      badge: '夢貘核心',
      body:
        dm.stage === 'deep_sleep' && dm.branch === 'power'
          ? `【力大無窮】期間每次【夢遊】劍招消耗 4 層。<br/>若此刻打出【夢遊】劍招：${dm.sleepiness >= 4 ? `轉為《夢影交纏》造成 <strong>${nextEntangle} 點穿暗盾暗傷</strong>` : `不足 4 層，將轉為 ${dm.sleepiness}【殘夢】並觸發<strong>《夢醒時分》</strong>`}。`
          : '• 達 8 層進【睡眠】、達 22 層進【深度休眠】。<br/>• 處於【深度休眠】時無法再自然累積睡意（僅商店未使用牌退費可返還）。',
    });

    if (dm.remnant > 0) {
      addChip('purple', `✨ 殘夢 ×${dm.remnant}`, {
        icon: 'dream',
        title: `殘夢（${dm.remnant} 層）`,
        badge: '退眠增益',
        body: `• 發動《起床氣》時每層縮短 1 行動【睡意朦朧】（目前可減至 <strong>${Math.max(0, 3 - dm.remnant)} 行動</strong>）。<br/>• 發動《夢醒時分》時若持有 ≥2 層，退出後立即返還 <strong>5 層【睡意】</strong>！`,
      });
    }
    if (dm.stage === 'awake' && dm.drowsyTurns > 0) {
      addChip('red', `😪 睡意朦朧 (${dm.drowsyTurns}格)`, {
        icon: 'dream_sleep',
        title: `睡意朦朧（剩餘 ${dm.drowsyTurns} 行動）`,
        badge: '醒後狀態',
        body: '僅於【清醒期】生效：自身攻擊傷害 <strong>-1 點</strong>（最低 0），同時打出基礎《閃避》時最終閃避率 <strong>+20%</strong>（上限 100%）。',
      });
    }
    if (dm.nextEnemyAtkMinus2) {
      addChip('blue', '🛡️ 空盾減傷 (-2)', {
        icon: 'element_shield',
        title: '強化《屬性盾》空盾效果',
        badge: '待觸發',
        body: '使敵方下一次攻擊牌造成的傷害固定降低 <strong>2 點</strong>（最低降至 0）。',
      });
    }
    if (dm.hideSlot !== null || dm.hideActive) {
      const showSlot = dm.hideSlot !== null && (isSelfActive || ui.mode === 'sandbox');
      addChip('purple', showSlot ? `🫣 躲藏於第 ${dm.hideSlot + 1} 格` : '🫣 躲藏中（格位隱藏）', {
        icon: 'dream_hide',
        title: '《你猜我在哪》生效中',
        badge: '持續至輪末',
        body: showSlot
          ? `你秘密躲藏於 <strong>第 ${dm.hideSlot + 1} 格</strong>：其餘 4 格受敵方本體傷歸 0；第 ${dm.hideSlot + 1} 格受敵方本體傷 <strong>×2.5 倍</strong>（不受當格效果影響之攻擊維持 1 倍）。`
          : '對手本輪已發動《你猜我在哪》秘密躲藏於第 1～5 格其中一格：未選格本體傷歸 0，抓中該格本體傷 ×2.5 倍！',
      });
    }
    if (
      dm.stage === 'deep_sleep' &&
      dm.branch === 'wish' &&
      (isSelfActive || ui.mode === 'sandbox') &&
      ui.match.phase === 'placement'
    ) {
      chips.push(
        `<button class="btn btn-xs btn-primary" data-action="open-dream-shop" data-pid="${pid}">🛍️ 夢裡什麼都有商店 (${dm.sleepiness} 睡意)</button>`
      );
    }
  }

  // === 異界一 Resources ===
  if (p.trait === 'otherworld' && p.otherworld) {
    const ow = p.otherworld;
    const mirrorMult = Math.max(0.7, Math.pow(0.97, ow.mirror));
    const mirrorRedPct = ((1 - mirrorMult) * 100).toFixed(1);
    const shadowsCount = Math.min(4, Math.floor(ow.mirror / 5));
    addChip(ow.mirror >= 5 ? 'purple' : '', `🪞 鏡影 ${ow.mirror}/20 (-${mirrorRedPct}%)`, {
      icon: 'otherworld',
      title: `【汙染．鏡影】進化（${ow.mirror} / 20 層）`,
      badge: ow.mirror >= 12 ? '減傷封頂 30%' : '乘法減傷',
      body: `• 常駐減傷：每層乘法 3%（0.97^n），目前實受傷害倍率 <strong>${(mirrorMult * 100).toFixed(1)}%</strong>（上限 -30%，第 12 層封頂）。<br/>• 展開【異界空間．鏡影】門檻（每 5 層 1 隻）：目前可召喚 <strong>${shadowsCount} 隻鏡中影魔</strong>（最高 4 隻）。`,
      wide: true,
    });

    const healNoHit = Math.min(4, 2 + ow.rule);
    const healHit = Math.min(4, 1 + ow.rule);
    const tabooCount = Math.min(4, Math.floor(ow.rule / 5));
    addChip(ow.rule >= 5 ? 'green' : '', `📜 規則 ${ow.rule}/20 (治${healNoHit}/${healHit})`, {
      icon: 'otherworld',
      title: `【汙染．規則】進化（${ow.rule} / 20 層）`,
      badge: ow.rule >= 3 ? '治療封頂 4 血' : '治療強化',
      body: `• 常駐強化：基礎《治療》額外 +1 血/層（單次上限 4 血），目前無損回 <strong>${healNoHit} 血</strong>、受擊回 <strong>${healHit} 血</strong>。<br/>• 展開【異界空間．怪談】門檻（每 5 層 1 種）：目前可設 <strong>${tabooCount} 種禁忌基礎牌</strong>（最高 4 種）。`,
      wide: true,
    });

    const shieldCh = 1 + Math.min(2, ow.endless);
    const endlessDrPct = ow.endless > 2 ? Math.min(40, (ow.endless - 2) * 4) : 0;
    const mazeCount = Math.min(4, Math.floor(ow.endless / 5));
    addChip(ow.endless >= 5 ? 'blue' : '', `🌀 無盡 ${ow.endless}/20 (${shieldCh}盾/${endlessDrPct}%減)`, {
      icon: 'element_shield',
      title: `【汙染．無盡】進化（${ow.endless} / 20 層）`,
      badge: ow.endless >= 12 ? '未擋減傷封頂 40%' : '多盾減傷',
      body: `• 第 1～2 層：《屬性盾》可同時宣告 <strong>${shieldCh} 種屬性</strong>（上限 3 屬性）。<br/>• 第 3 層起：打出《屬性盾》未擋到對應屬性時減傷 <strong>${endlessDrPct}%</strong>（上限 40%，第 12 層封頂，與【鏡影】乘法疊算）。<br/>• 展開【異界空間．迷域】門檻（每 5 層 1 格）：目前可設 <strong>${mazeCount} 格【迷航】</strong>（最高 4 格，單次 +3 苦痛）。`,
      wide: true,
    });

    if (ow.pendingDesperateLock) {
      addChip('red', '🔒 絕境鎖血 1 HP（下輪開空間）', {
        icon: 'otherworld',
        title: '條件 2：絕境鎖血生效中',
        badge: '本輪不死',
        body: '本輪剩餘行動格內維持至少 <strong>1 血不死</strong>；下一輪開始時立即以 +5【怨念】代價展開【異界空間】！',
      });
    } else if (ow.domainUsed) {
      addChip('', ui.match?.otherworldDomain?.ownerPid === pid ? '🌌 異界空間展開中' : '🌌 異界空間已用盡', {
        icon: 'otherworld',
        title: '異界空間次數狀態',
        badge: '每場限 1 次',
        body: ui.match?.otherworldDomain?.ownerPid === pid
          ? '目前正處於 10 行動【異界空間】內！'
          : '本場對局之【異界空間】已展開完畢，後續無法再次展開，亦不再觸發絕境鎖血。',
      });
    } else {
      const maxEvo = Math.max(ow.mirror, ow.rule, ow.endless);
      addChip(maxEvo >= 5 ? 'yellow' : '', maxEvo >= 5 ? '🌌 空間資格就緒 (≥5)' : `🌌 空間資格 ${maxEvo}/5`, {
        icon: 'otherworld',
        title: '【異界空間】展開資格',
        badge: maxEvo >= 5 ? '已達標' : '累積中',
        body: '任一進化層數達 <strong>5 層</strong>即具備展開資格：達成「敵方抽滿 10 張【汙染】手牌」或「我方致命傷觸發絕境鎖血」時展開唯一一次 10 行動【異界空間】！',
      });
    }
  }

  // === 金融一 v1.1 Resources ===
  if (p.trait === 'finance' && p.finance) {
    const f = p.finance;
    const totalLoan = getFinanceTotalLoanPrincipal(p);
    const lPct = (getFinanceLeisureAtkBonus(p) * 100).toFixed(1);
    const wPct = (getFinanceWorkDR(p) * 100).toFixed(1);
    const fTrue = getFinanceFireTrueDmg(p);
    const cdTxt = f.cds.length
      ? f.cds.map((c) => `${c.name} $${fmtNum(c.principal)}(剩${c.remainingRounds}輪)`).join('、')
      : '無';
    const bondTxt = f.bonds.length
      ? f.bonds.map((b) => `${b.name} $${fmtNum(b.principal)}(剩${b.remainingRounds}輪)`).join('、')
      : '無';
    const loanTxt = f.loans.length
      ? f.loans.map((l) => `$${fmtNum(l.principal)}(剩${l.remainingRounds}輪)`).join('、')
      : '無';

    addChip('yellow', `💰 現金 $${fmtNum(f.cash)}｜專投 $${fmtNum(f.investCash)}｜活存 $${fmtNum(f.savings)}`, {
      icon: 'finance',
      title: `${p.name} 財務與持倉總覽（公開）`,
      badge: `休${f.leisureCount}/工${60 - f.leisureCount}`,
      body: `• <strong>生活現金</strong>：$${fmtNum(f.cash)}（可消費／投資／還貸）<br/>• <strong>專用投資金</strong>：$${fmtNum(f.investCash)}（僅可定存／債券／股票，不計活存息）<br/>• <strong>活存餘額</strong>：$${fmtNum(f.savings)}（下輪末 +10% 派息）<br/>• <strong>股票</strong>：${f.shares} 股 × 獨立市價 $${f.stockPrice.toFixed(1)} = $${fmtNum(f.shares * f.stockPrice)}（5% 股息）<br/>• <strong>定存</strong>：${cdTxt}<br/>• <strong>債券</strong>：${bondTxt}<br/>• <strong>貸款</strong>：${loanTxt}`,
      wide: true,
    });

    addChip(f.utility > 0 ? 'green' : '', `📈 效用 U=${fmtNum(f.utility)}（休+${lPct}%／工-${wPct}%）`, {
      icon: 'finance',
      title: `本輪個人效用 U = ${fmtNum(f.utility)}`,
      badge: '雙時刻增幅',
      body: `• <strong>【休閒時刻】</strong>：主動攻擊傷害 <strong>+${lPct}%</strong>（上限 +170%）；攻擊命中即時賺副業 <strong>+$2/擊</strong>（每輪上限 $6）。<br/>• <strong>【工作時刻】</strong>：承受最終傷害降低 <strong>-${wPct}%</strong>（上限 -45%）；有效結算每張輪末領 <strong>$10 工資</strong>。`,
      extra: '第 1 輪 U=0 無增幅；被無效化之牌不計入 Nt / Lt 與副業變現。',
      wide: true,
    });

    if (f.fireActive) {
      addChip('red', `🔥 FIRE 財富自由（穿防盾40%＋真傷${fmtNum(fTrue)}）`, {
        icon: 'finance',
        title: '【財富自由 FIRE】啟動中！',
        badge: '終極強化',
        body: `僅於打出【休閒】攻擊牌時觸發：<br/>• 穿透敵方 <strong>40% 常駐被動減傷</strong><br/>• 撞上對應《屬性盾》造成 <strong>40% 穿透傷害且免除敵方反傷</strong><br/>• 附加 <strong>${fmtNum(fTrue)} 點無屬性固定真實傷害</strong>（上限 10；遭物理防禦／閃避／無敵完全歸零時不觸發）。`,
        wide: true,
      });
    } else {
      addChip('', `💵 副業 $${fmtNum(f.sideHustleRound)}/$6｜工${f.workPlayedRound} 休${f.leisurePlayedRound}`, {
        icon: 'finance',
        title: '本輪工資與副業進度',
        badge: '輪內累計',
        body: `• 本輪已結算【工作】牌：<strong>${f.workPlayedRound} 張</strong>（輪末發放 $${f.workPlayedRound * 10} 工資）<br/>• 本輪已結算【休閒】牌：<strong>${f.leisurePlayedRound} 張</strong>（影響下輪效用倍率）<br/>• 本輪副業變現：<strong>$${fmtNum(f.sideHustleRound)} / $6</strong><br/>• 嚴格 FIRE 門檻：輪末無未清償貸款（D=0）、無貸款違約，且被動投資收入 <strong>≥ $8</strong>。`,
      });
    }

    if (totalLoan > 0) {
      addChip('red', `🏦 負債 $${fmtNum(totalLoan)} (-${fmtNum(totalLoan * 0.08)}U · 禁FIRE)`, {
        icon: 'finance',
        title: `未清償貸款本金 $${fmtNum(totalLoan)} / $60`,
        badge: '背債禁FIRE',
        body: `• 每輪支付 <strong>15% 利息（$${fmtNum(totalLoan * 0.15)}）</strong>，固定 2 輪到期還本（可於 Step D 提前還清）。<br/>• 持有期間每輪扣除效用負債壓力 <strong>-${fmtNum(totalLoan * 0.08)}</strong>，且嚴格禁止觸發【財富自由 FIRE】！`,
      });
    }
    if (f.bankrupt) {
      addChip('dark', '☠️ 信用破產', {
        icon: 'finance',
        title: '永久狀態：【信用破產】',
        badge: '永久負面',
        body: '因貸款強制清算後仍存缺口而觸發：本場對局永久<strong>不可再申請新貸款，亦不可再認購任何新債券</strong>（仍可使用活存、定存與股票）。',
      });
    }
  }

  // === 魔術一 v1.0 Resources ===
  if (p.trait === 'magic' && p.magic) {
    const mg = p.magic;
    const handCap = Math.max(6, 10 - mg.setback);
    addChip(mg.setback >= 3 ? 'red' : mg.setback > 0 ? 'yellow' : 'green', `🎩 挫敗 ${mg.setback}/4（手牌上限 ${handCap}）`, {
      icon: 'magic',
      title: `魔術【挫敗】（${mg.setback} / 4 層）`,
      badge: `上限 ${handCap} 張`,
      body: `每次開演遭敵方 2 張《揭露》貼中【謎底】時 +1 層（最高 4 層），每層使手牌上限減少 1 張（最低降至 6 張）。<br/>每次發動輪末<strong>《成功演出》</strong>可消除 1 層【挫敗】並自下輪起恢復手牌上限！`,
    });

    const unlockedList = [];
    if (mg.unlockedSlash) unlockedList.push('劍招+1基傷');
    if (mg.unlockedFire) unlockedList.push('無附魔自動火');
    if (mg.unlockedWater) unlockedList.push('疊水不重置');
    if (mg.unlockedLightning) unlockedList.push('雷傷無視雷盾');
    if (mg.unlockedDodge) unlockedList.push('閃避80%');
    const funcSealed = ['heal', 'purify', 'armor_break', 'shackle'].filter((id) => mg.sealedTypes.includes(id));
    if (funcSealed.length > 0) unlockedList.push(`功能+上限(${funcSealed.length}/4)`);

    addChip(unlockedList.length > 0 ? 'purple' : '', `✨ 謎底被動 ${unlockedList.length ? `(${unlockedList.join('・')})` : '尚未解鎖'}`, {
      icon: 'magic',
      title: '已解鎖永久「．謎底」被動',
      badge: `${unlockedList.length} 項生效`,
      body: unlockedList.length
        ? [
            mg.unlockedSlash ? '• <strong>《基礎劍招．謎底》</strong>：基礎劍招固定基礎傷害 +1（3→4）' : '',
            mg.unlockedFire ? '• <strong>《火附魔．謎底》</strong>：無其他附魔打劍招自動附 1 層火附魔（+2 火傷）' : '',
            mg.unlockedWater ? '• <strong>《水附魔．謎底》</strong>：有火／雷附魔時打流水不重置，額外疊 +1 傷與 +1 血' : '',
            mg.unlockedLightning ? '• <strong>《雷附魔．謎底》</strong>：所有雷傷（含《成功演出》2 雷）永久無視雷盾且不反傷' : '',
            mg.unlockedDodge ? '• <strong>《閃避．謎底》</strong>：基礎《閃避》機率永久提升至 80%' : '',
            funcSealed.length > 0
              ? `• <strong>功能牌永久上限</strong>：已解鎖 ${funcSealed.map((id) => `《${CARDS[id].name}》`).join('、')}（各 +10 上限與回 10 血）`
              : '',
          ]
            .filter(Boolean)
            .join('<br/>')
        : '透過「開演且敵方 2 張《揭露》全落空 → 選項 2（揭開謎底）」即可解鎖對應基礎牌之永久強化，同時永久封鎖該牌種之【謎底】資格。',
      wide: true,
    });

    if (mg.sealedTypes.length > 0) {
      addChip('', `🔒 封鎖資格 (${mg.sealedTypes.length}種)`, {
        icon: 'shackle',
        title: `已封鎖【謎底】資格之牌種（${mg.sealedTypes.length} 種）`,
        badge: '不再貼謎底',
        body: `以下牌種於本場剩餘時間內永久不會再被附加【謎底】暗牌標記：<br/><strong>${mg.sealedTypes.map((id) => `《${CARDS[id]?.name || id}》`).join('、')}</strong>`,
      });
    }
    if (mg.scheduledSuccessShow) {
      addChip('yellow', '🎆 預約《成功演出》8傷', {
        icon: 'magic',
        title: '本輪已預約《成功演出》',
        badge: '第 5 格後自動',
        body: '第 5 格結算完畢且雙方存活時自動觸發：造成 <strong>2火＋2水＋2毒＋2雷（共 8 點）</strong>絕對穿透元素傷（僅受敵第 5 格屬性盾擋對應系；解鎖雷附魔謎底後 2 雷穿盾），並消除 1 層【挫敗】！',
      });
    }
    if (mg.physRewindActive) {
      addChip('blue', `🔄 物傷回溯 (${fmtNum(mg.roundPhysDmgTaken)})`, {
        icon: 'shield',
        title: '《防禦．謎底》整輪物理回溯',
        badge: '第 5 格後回血',
        body: `只要撐過第 5 格仍存活，輪末立即回復本輪第 1～5 格累計承受之實際物理傷害總和（目前累計 <strong>${fmtNum(mg.roundPhysDmgTaken)}</strong> 點）。`,
      });
    }
    if (mg.elemRewindActive) {
      addChip('blue', `🔄 屬傷回溯 (${fmtNum(mg.roundElemDmgTaken)})`, {
        icon: 'element_shield',
        title: '《屬性盾．謎底》整輪元素回溯',
        badge: '第 5 格後回血',
        body: `只要撐過第 5 格仍存活，輪末立即回復本輪第 1～5 格累計承受之合法元素傷害總和（目前累計 <strong>${fmtNum(mg.roundElemDmgTaken)}</strong> 點；排除審判神罰、無屬性真傷與異界苦痛）。`,
      });
    }
  }

  return chips.join('');
}

function renderCardHtml(card, opts = {}) {
  const { playable = false, used = false, selected = false, compact = false, pid = 'p1', derived = false, isOpponentView = false } = opts;

  // 魔術一 STRICT HIDDEN CARD MASKING: Opponent NEVER sees 【謎底】 real card face!
  const hideMysteryFace =
    card.masked ||
    card.cardId === '__hidden_mystery__' ||
    (card.mystery && isOpponentView && ui.mode !== 'sandbox');

  if (hideMysteryFace) {
    const nid = registerPassiveNote({
      icon: 'magic',
      title: '對手隱藏暗牌：【謎底】',
      badge: '不公開資訊',
      body: '《魔術一》每輪隨機將最多 2 張未封鎖資格的手牌設為【謎底】暗牌，抽牌階段對敵方完全保密！<br/>若對手消耗【魔術表演】開演，你將於翻牌後獲得 2 張《揭露》推敲並貼出【破綻】。',
    });
    return `
      <div class="game-card mystery-hidden ${compact ? 'compact' : ''}" data-note-passive="${nid}">
        <div class="card-cat-bar utility"></div>
        ${getIconSvg('magic', compact ? 24 : 28)}
        <div class="card-title">謎底暗牌</div>
        ${compact ? '' : `<div class="card-desc">牌面隱藏</div>`}
        ${card.polluted ? `<div class="card-mark-row"><span class="card-mark-tag polluted">☣ 汙染</span></div>` : ''}
      </div>
    `;
  }

  const def = CARDS[card.cardId];
  if (!def) return '';
  const markTags = [];
  if (card.mansionMark) {
    const m = MANSION_BY_ID[card.mansionMark];
    markTags.push(`<span class="card-mark-tag mansion">★ ${m.name}</span>`);
  } else if (card.vsMark) {
    markTags.push(`<span class="card-mark-tag ${card.vsMark}">${card.vsMark === 'justice' ? '☀ 正義' : '⚔ 殺戮'}</span>`);
  } else if (card.causeMark) {
    markTags.push(`<span class="card-mark-tag cause">${card.causeMark === 'attack' ? '因．攻' : '因．防'}</span>`);
  } else if (card.dreamWalk) {
    markTags.push(`<span class="card-mark-tag dreamwalk">💤 夢遊</span>`);
  }
  if (card.owColor) {
    const oc =
      card.owColor === 'mirror'
        ? { cls: 'ow-mirror', lbl: '🪞 鏡面' }
        : card.owColor === 'define'
          ? { cls: 'ow-define', lbl: '📜 定義' }
          : { cls: 'ow-chaos', lbl: '🌀 混亂' };
    markTags.push(`<span class="card-mark-tag ${oc.cls}">${oc.lbl}</span>`);
  }
  if (card.polluted) {
    markTags.push(`<span class="card-mark-tag polluted">☣ 汙染</span>`);
  }
  if (card.finTag) {
    markTags.push(
      card.finTag === 'leisure'
        ? `<span class="card-mark-tag fin-leisure">🏖️ 休閒</span>`
        : `<span class="card-mark-tag fin-work">💼 工作</span>`
    );
  }
  if (card.mystery) {
    markTags.push(`<span class="card-mark-tag magic-mystery">🎩 謎底</span>`);
  }
  const markHtml = markTags.length ? `<div class="card-mark-row">${markTags.join('')}</div>` : '';

  return `
    <div class="game-card ${compact ? 'compact' : ''} ${playable ? 'playable' : ''} ${used ? 'used' : ''} ${selected ? 'selected' : ''} ${derived ? 'derived' : ''} ${card.polluted ? 'is-polluted' : ''} ${card.mystery ? 'is-mystery' : ''}"
         ${playable ? `data-action="play-hand-card" data-pid="${pid}" data-uid="${card.uid}"` : ''}
         data-note-card="${card.cardId}"
         ${card.mansionMark ? `data-note-mansion="${card.mansionMark}"` : ''}
         ${card.vsMark ? `data-note-vs="${card.vsMark}"` : ''}
         ${card.causeMark ? `data-note-cause="${card.causeMark}"` : ''}
         ${card.dreamWalk ? `data-note-dreamwalk="1"` : ''}
         ${card.owColor ? `data-note-owcolor="${card.owColor}"` : ''}
         ${card.polluted ? `data-note-polluted="1"` : ''}
         ${card.finTag ? `data-note-fintag="${card.finTag}"` : ''}
         ${card.mystery ? `data-note-mystery="1"` : ''}>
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
  const shopCards = p.dream?.shopHand || []; // Purchased shop cards are PUBLIC to both players!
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

  const traitDef = TRAITS[p.trait];
  let traitExtra = null;
  if (p.trait === 'constellation') {
    const heldNames = p.constellation.marks.map((id) => MANSION_BY_ID[id]?.name).filter(Boolean);
    traitExtra = heldNames.length
      ? `目前已持有 ${heldNames.length} 個星宿標記：${heldNames.join('、')}`
      : '目前尚未持有任何星宿標記（移到下方 青／玄／白／朱 進度條可看七宿完整效果）';
  }
  const traitNoteId = registerPassiveNote({
    icon: traitDef.badgeIcon,
    title: `特性：《${traitDef.name}》`,
    badge: traitDef.category,
    body: traitDef.summary,
    extra: traitExtra,
    wide: true,
  });

  return `
    <section class="sketch-box player-hud">
      <div class="hud-top">
        <div class="hud-identity">
          ${getIconSvg(isTop ? 'playerRight' : 'playerLeft', 40)}
          <div>
            <div class="hud-name">${p.name} ${p.isAI ? '<span style="font-size:0.74rem;color:var(--ink-soft);">(AI)</span>' : ''} ${remoteConnBadge}</div>
            <span class="trait-badge" data-note-passive="${traitNoteId}" style="cursor:help;">${traitDef.name}</span>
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
          <span class="deck-pill clickable" data-action="open-view-deck" data-pid="${pid}" title="查看完整初始 60 張牌組">牌庫 ${p.deck.length}</span>
          <span class="deck-pill">棄牌 ${p.discard.length}</span>
          <button class="btn btn-xs" data-action="open-view-deck" data-pid="${pid}">📋 查看牌組</button>
        </div>
      </div>

      <div class="status-strip">
        ${renderTraitResources(p, pid, isEditingThis || (isRemoteBattle() && pid === ui.remote.yourPid))}
      </div>

      ${
        handCards.length > 0 || derivedCards.length > 0 || shopCards.length > 0
          ? `
        <div>
          <div class="hand-label">
            <span>${getIconSvg('eye', 16)} ${isTop ? '對手公開明牌手牌' : '我方公開明牌手牌'}（${handCards.length} 張${derivedCards.length ? ` ＋ 3 張審判牌` : ''}${shopCards.length ? ` ＋ ${shopCards.length} 張商店牌` : ''}）</span>
            ${
              isEditingThis
                ? selectedCard
                  ? `<span class="hl-yellow" style="color:var(--ink);">已選《${CARDS[selectedCard.cardId].name}》→ 請點擊上方任意${selectedCard.cardId === 'dream_wake' ? '第 5 行動格' : '行動格'}放入（點牌取消）</span>`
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
            ${shopCards
              .map((c) =>
                renderCardHtml(c, {
                  playable: isEditingThis,
                  used: usedUids.has(c.uid),
                  selected: isEditingThis && ui.selectedCardUid === c.uid,
                  compact: isTop && !isEditingThis,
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
                  isOpponentView: isTop && !isEditingThis,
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
  const isResolvingOrDone =
    m.phase === 'magic_expose' ||
    m.phase === 'magic_choice' ||
    m.phase === 'resolving' ||
    m.phase === 'round_end' ||
    m.phase === 'finished';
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

  // 魔術一: Display disguised face when in magic_expose/magic_choice (for opponent) or Option 1 (disguise)!
  const isOppInspectingMagic =
    (m.phase === 'magic_expose' || m.phase === 'magic_choice') &&
    ((isRemoteBattle() && pid !== ui.remote.yourPid) || (!isRemoteBattle() && ui.mode !== 'sandbox' && p.isAI));
  const shownCardId =
    (order.magicMode === 'disguise' && order.disguiseCardId) ||
    (isOppInspectingMagic && order.disguiseCardId)
      ? order.disguiseCardId
      : order.card.cardId;
  const def = CARDS[shownCardId] || CARDS[order.card.cardId];
  const tags = [];
  const shieldElems =
    shownCardId === 'element_shield' && order.magicMode === 'disguise' && order.disguiseShieldElement
      ? [order.disguiseShieldElement]
      : getOrderShieldElements(order);
  if (shieldElems.length > 0 && !isOppInspectingMagic && order.magicMode !== 'mystery_skill') {
    tags.push(`<span class="slot-mini-tag blue">${shieldElems.map((el) => ELEMENTS[el].short).join('/')}盾</span>`);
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
  if (order.card.dreamWalk) {
    tags.push(`<span class="slot-mini-tag purple">夢遊</span>`);
  }
  if (order.card.polluted) {
    tags.push(`<span class="slot-mini-tag purple">☣汙染</span>`);
  }
  if (order.card.finTag) {
    tags.push(
      order.card.finTag === 'leisure'
        ? `<span class="slot-mini-tag">🏖️休</span>`
        : `<span class="slot-mini-tag blue">💼工</span>`
    );
  }
  if (order.magicCaughtNullified) {
    tags.push(`<span class="slot-mini-tag red">❌識破無效</span>`);
  } else if (order.magicMode === 'mystery_skill') {
    tags.push(`<span class="slot-mini-tag">🎩謎底強化</span>`);
  } else if (order.magicMode === 'disguise') {
    tags.push(`<span class="slot-mini-tag purple">🎭戲法成真</span>`);
  } else if (order.magicExposed) {
    tags.push(`<span class="slot-mini-tag blue">🔍破綻(空)</span>`);
  } else if (!isOppInspectingMagic && order.card.mystery) {
    tags.push(`<span class="slot-mini-tag purple">🎩謎底${order.disguiseCardId ? `→${CARDS[order.disguiseCardId].name}` : ''}</span>`);
  }

  const noteExtras = [];
  if (shieldElems.length > 0) noteExtras.push(`鎖定防守：${shieldElems.map((el) => ELEMENTS[el].name).join('、')}盾`);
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
         ${order.card.dreamWalk ? `data-note-dreamwalk="1"` : ''}
         ${order.card.owColor ? `data-note-owcolor="${order.card.owColor}"` : ''}
         ${order.card.polluted ? `data-note-polluted="1"` : ''}
         ${order.card.finTag ? `data-note-fintag="${order.card.finTag}"` : ''}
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
  const remoteWaitingOwChoice =
    isRemoteBattle() &&
    m.phase === 'choose_otherworld' &&
    m.pendingOtherworldChoice?.ownerPid !== ui.remote.yourPid;
  const remoteWaitingFinance =
    isRemoteBattle() &&
    (m.phase === 'finance_pre_r1' || m.phase === 'finance_round_end') &&
    !m.players[ui.remote.yourPid]?.finance?.pendingPhase;
  const remoteWaitingMagicExpose =
    isRemoteBattle() &&
    m.phase === 'magic_expose' &&
    !(
      m.players[ui.remote.yourPid === 'p1' ? 'p2' : 'p1']?.magic?.performingRound &&
      !m.players[ui.remote.yourPid === 'p1' ? 'p2' : 'p1']?.magic?.exposeResolved
    );
  const remoteWaitingMagicChoice =
    isRemoteBattle() &&
    m.phase === 'magic_choice' &&
    !(
      m.players[ui.remote.yourPid]?.magic?.performingRound &&
      !m.players[ui.remote.yourPid]?.magic?.caughtMystery &&
      !m.players[ui.remote.yourPid]?.magic?.choiceResolved
    );

  let headerRight = '';
  if (remoteWaitingMagicExpose) {
    headerRight = `<span class="chip purple">🎭 對手正檢視你的 5 張【演藝】牌面並貼出 2 張《揭露》…</span>`;
  } else if (remoteWaitingMagicChoice) {
    headerRight = `<span class="chip purple">🎩 你的 2 張《揭露》落空！等待對手選擇選項 1／2…</span>`;
  } else if (remoteWaitingFinance) {
    headerRight = `<span class="chip yellow">⏳ 等待對手完成《金融一》資產配置與消費結算…</span>`;
  } else if (remoteWaitingOwChoice) {
    headerRight = `<span class="chip purple">⏳ 等待對手選擇展開【異界空間】…</span>`;
  } else if (remoteWaitingDeclare) {
    headerRight = `<span class="chip yellow">⏳ 等待對手秘密宣告下一輪審判領域…</span>`;
  } else if (remoteWaitingLock) {
    headerRight = `<span class="chip green">✓ 你已鎖定 5 格，等待對手鎖定後同時翻牌…</span>`;
  } else if (m.phase === 'placement' && !ui.hotseatCurtain) {
    const magicHasDraftMystery =
      pActive.trait === 'magic' && ui.draftSlots[ui.activePid].some((s) => s?.card?.mystery);
    headerRight = `
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
        ${
          ui.mode === 'sandbox'
            ? `<button class="btn btn-sm ${ui.activePid === 'p1' ? 'btn-primary' : ''}" data-action="sandbox-switch" data-pid="p1">控制玩家 A</button>
               <button class="btn btn-sm ${ui.activePid === 'p2' ? 'btn-primary' : ''}" data-action="sandbox-switch" data-pid="p2">控制玩家 B</button>`
            : ''
        }
        ${
          pActive.trait === 'magic' && pActive.magic.hasPerformance && magicHasDraftMystery
            ? `<button class="btn btn-sm ${ui.magicPerformDraft[ui.activePid] ? 'btn-primary' : ''}" data-action="toggle-magic-perform" data-pid="${ui.activePid}">
                 ${ui.magicPerformDraft[ui.activePid] ? '🎭 本輪開演（已啟用）' : '⏸ 本輪停演（按原牌結算）'}
               </button>`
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

      ${
        m.otherworldDomain
          ? (() => {
              const dom = m.otherworldDomain;
              const domNames = {
                mirror: '【異界空間．鏡影】',
                folklore: '【異界空間．怪談】',
                maze: '【異界空間．迷域】',
              };
              const p1Pain = m.players.p1.otherworld?.pain || 0;
              const p2Pain = m.players.p2.otherworld?.pain || 0;
              const totalP = p1Pain + p2Pain || 1;
              const detailTxt =
                dom.type === 'mirror'
                  ? `鏡中影魔 ×${dom.shadows}（每格各自 50% 疊 +1 苦痛）`
                  : dom.type === 'folklore'
                    ? `公開禁忌牌：${dom.tabooCards.map((id) => `《${CARDS[id]?.name || id}》`).join('、')}`
                    : `【迷航】格（單次 +3 苦痛）：${dom.mazeSlots.map((s) => `第 ${s + 1} 格`).join('、')}`;
              return `
                <div class="ow-domain-banner">
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                    ${getIconSvg('otherworld', 22)}
                    <strong>${domNames[dom.type]}</strong>
                    <span class="chip purple">進度 ${dom.elapsedSlots} / ${dom.totalSlots} 行動（剩 ${dom.totalSlots - dom.elapsedSlots} 格）</span>
                    <span class="chip red">苦痛比：${m.players.p1.name} ${p1Pain} (${((p1Pain / totalP) * 100).toFixed(0)}%) vs ${m.players.p2.name} ${p2Pain} (${((p2Pain / totalP) * 100).toFixed(0)}%)</span>
                  </div>
                  <div style="font-size:0.79rem;margin-top:4px;color:var(--ink);">
                    ${detailTxt} ｜ 空間內雙方免死・召喚物封鎖（影魔除外）・第 10 格結束【苦痛】絕對穿透暗傷處刑（≥20 層翻倍）
                  </div>
                </div>
              `;
            })()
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
            const isMazeSlot = (() => {
              const dom = m.otherworldDomain;
              if (!dom || dom.type !== 'maze') return false;
              const baseOffset =
                m.phase === 'resolving' || m.phase === 'round_end'
                  ? dom.elapsedSlots - m.currentSlotIndex
                  : dom.elapsedSlots;
              return dom.mazeSlots.includes(baseOffset + i);
            })();
            return `
            <div class="slot-column ${isCurRes || isJustResolved ? 'active-resolving' : ''} ${isResolved ? 'resolved' : ''} ${isJ ? 'judge-slot' : ''} ${isMazeSlot ? 'maze-slot' : ''}">
              <div class="slot-num">
                <span>#${i + 1}</span>
                ${isMazeSlot ? '<span class="slot-mini-tag purple">🌀迷航</span>' : ''}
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

function renderMagicExposeModal() {
  const m = ui.match;
  if (!m || m.phase !== 'magic_expose') return '';
  let exposerPid = null;
  if (isRemoteBattle()) {
    const mine = ui.remote.yourPid;
    const opp = mine === 'p1' ? 'p2' : 'p1';
    if (m.players[opp]?.magic?.performingRound && !m.players[opp]?.magic?.exposeResolved) {
      exposerPid = mine;
    }
  } else {
    exposerPid = ['p1', 'p2'].find((id) => {
      const opp = id === 'p1' ? 'p2' : 'p1';
      return !m.players[id].isAI && m.players[opp]?.magic?.performingRound && !m.players[opp]?.magic?.exposeResolved;
    });
  }
  if (!exposerPid) return '';

  const targetPid = exposerPid === 'p1' ? 'p2' : 'p1';
  const exposer = m.players[exposerPid];
  const target = m.players[targetPid];
  const targetSlots = m.placements[targetPid] || [];
  const openCounts = target.magic.roundOpenHandCounts || {};
  const openSummary = Object.entries(openCounts)
    .map(([cid, cnt]) => `${CARDS[cid]?.name || cid}×${cnt}`)
    .join('、');

  return `
    <div class="modal-backdrop">
      <div class="sketch-box taped modal-card wide">
        <div class="modal-head">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            ${getIconSvg('magic', 32)}
            <div>
              <strong style="font-size:1.14rem;">🔍 ${exposer.name} 推理推敲：貼出 2 張《揭露》【破綻】</strong>
              <div style="font-size:0.8rem;color:var(--ink-soft);">
                對手 <strong>${target.name}</strong> 已消耗【魔術表演】開演！請從下方 5 張翻開的【演藝】牌面中選出 <strong>2 格</strong>貼上【破綻】（貼中【謎底】即識破無效化並令對方 +1 挫敗）。
              </div>
            </div>
          </div>
          <span class="chip yellow">已選 ${ui.magicExposePicks.length} / 2 格</span>
        </div>

        <div style="padding:8px 12px;background:#FFF9E0;border:1.8px dashed var(--ink);border-radius:8px;font-size:0.8rem;margin-bottom:12px;">
          👁️ <strong>對手本輪抽牌公開明牌參考（不含暗牌）：</strong>${openSummary || '（無公開明牌）'}
        </div>

        <div class="slots-grid" style="margin-bottom:14px;">
          ${targetSlots
            .map((o, idx) => {
              const shownId = o?.disguiseCardId || o?.card?.cardId;
              const def = CARDS[shownId];
              const picked = ui.magicExposePicks.includes(idx);
              return `
                <button class="slot-box filled ${picked ? 'slot-target-ready' : ''}" style="cursor:pointer;"
                        data-action="magic-toggle-expose" data-slot="${idx}">
                  <div style="font-family:var(--font-num);font-weight:700;font-size:0.82rem;">第 ${idx + 1} 格</div>
                  ${getIconSvg(def?.icon || 'cards', 30)}
                  <div class="card-title">${def?.name || shownId}</div>
                  <span class="slot-mini-tag ${picked ? 'red' : ''}">${picked ? '🔍 已貼【破綻】' : '點擊選取'}</span>
                </button>
              `;
            })
            .join('')}
        </div>

        <div style="text-align:right;">
          <button class="btn btn-primary" data-action="magic-confirm-expose" data-pid="${exposerPid}" ${ui.magicExposePicks.length !== 2 ? 'disabled' : ''}>
            🔍 確認貼出 2 張《揭露》（${ui.magicExposePicks.length}/2）
          </button>
        </div>
      </div>
    </div>
  `;
}

const MYSTERY_SKILL_DESCRIPTIONS = {
  basic_slash: '當格 6 物理傷（可吃附魔；已解鎖火附魔謎底無其他附魔則打 8 火傷）＋ 永久《基礎劍招》固定基傷 +1（3→4）',
  fire_enchant: '當格疊 1 火附魔 ＋ 永久無其他附魔打劍招自動附 1 層火附魔（轉火 +2 火傷）',
  water_enchant: '當格疊 1 水附魔 ＋ 永久在已有火／雷附魔時打流水不重置原屬性，額外疊 +1 傷與 +1 血',
  lightning_enchant: '當格下次劍招轉雷 +3 雷傷（保留閃避失敗 +2）＋ 永久所有雷傷（含《成功演出》2 雷）無視雷盾且不反傷',
  guard: '當格標記【物理損傷回溯】：第 5 格結束仍存活時，一口氣回復本輪第 1～5 格實受物理傷害總和',
  dodge: '當格 100% 閃避（仍吃禁錮與無法閃避）＋ 永久基礎《閃避》機率由 50% 提升至 80%',
  element_shield: '當格標記【元素損傷回溯】：第 5 格結束仍存活時，一口氣回復本輪第 1～5 格合法元素傷害總和（排除神罰與真傷）',
  heal: '同步執行《治療》原卡效果 ＋ 立即「最大血量上限永久 +10」並「即時回復 10 血」',
  purify: '同步執行《淨化》原卡效果 ＋ 立即「最大血量上限永久 +10」並「即時回復 10 血」',
  armor_break: '同步執行《破甲》原卡效果 ＋ 立即「最大血量上限永久 +10」並「即時回復 10 血」',
  shackle: '同步執行《禁錮》原卡效果 ＋ 立即「最大血量上限永久 +10」並「即時回復 10 血」',
};

function renderMagicChoiceModal() {
  const m = ui.match;
  if (!m || m.phase !== 'magic_choice') return '';
  let magicPid = null;
  if (isRemoteBattle()) {
    const mine = ui.remote.yourPid;
    if (m.players[mine]?.magic?.performingRound && !m.players[mine]?.magic?.caughtMystery && !m.players[mine]?.magic?.choiceResolved) {
      magicPid = mine;
    }
  } else {
    magicPid = ['p1', 'p2'].find(
      (id) => !m.players[id].isAI && m.players[id]?.magic?.performingRound && !m.players[id]?.magic?.caughtMystery && !m.players[id]?.magic?.choiceResolved
    );
  }
  if (!magicPid) return '';

  const p = m.players[magicPid];
  const slots = m.placements[magicPid] || [];
  let targetIdx = slots.findIndex((o) => o?.card?.mystery && o?.disguiseCardId);
  if (targetIdx === -1) targetIdx = slots.findIndex((o) => o?.card?.mystery);
  if (targetIdx === -1) return '';
  const targetOrder = slots[targetIdx];
  const origId = targetOrder.card.cardId;
  const disguiseId = targetOrder.disguiseCardId || origId;

  return `
    <div class="modal-backdrop">
      <div class="sketch-box taped modal-card">
        <div class="modal-head">
          <div class="ribbon-banner">🎭 ${p.name} 演出躲過《揭露》！請選擇選項 1／2</div>
        </div>
        <p style="margin:0 0 12px;font-size:0.88rem;">
          對手 2 張《揭露》（第 ${p.magic.exposedSlots.map((i) => i + 1).join('、')} 格）全部落空！請決定第 <strong>${targetIdx + 1} 格【謎底】</strong>（原牌《${CARDS[origId].name}》${disguiseId !== origId ? `／偽裝《${CARDS[disguiseId].name}》` : ''}）的結算方式（兩種選項皆會預約第 5 格後 8 傷穿透《成功演出》並消 1 挫敗）：
        </p>

        <div style="display:flex;flex-direction:column;gap:10px;">
          <button class="choice-btn" style="text-align:left;padding:12px 14px;" data-action="magic-confirm-choice" data-pid="${magicPid}" data-opt="1" data-slot="${targetIdx}">
            <div style="font-size:1rem;margin-bottom:4px;">✨ 選項 1（戲法成真）：依《${CARDS[disguiseId].name}》結算</div>
            <div style="font-size:0.8rem;font-weight:400;color:var(--ink-soft);">本格正式執行指定變形牌《${CARDS[disguiseId].name}》效果，<strong>不封鎖《${CARDS[origId].name}》之【謎底】資格</strong>，並預約輪末《成功演出》。</div>
          </button>

          <button class="choice-btn active" style="text-align:left;padding:12px 14px;" data-action="magic-confirm-choice" data-pid="${magicPid}" data-opt="2" data-slot="${targetIdx}">
            <div style="font-size:1rem;margin-bottom:4px;">🎩 選項 2（揭開謎底）：發動《${CARDS[origId].name}．謎底》永久強化！</div>
            <div style="font-size:0.8rem;font-weight:400;color:var(--ink);">${MYSTERY_SKILL_DESCRIPTIONS[origId] || ''}</div>
            <div style="font-size:0.75rem;color:var(--red);margin-top:4px;">※ 發動後永久封鎖《${CARDS[origId].name}》之【謎底】資格，並預約輪末《成功演出》。</div>
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderFinanceModal() {
  const m = ui.match;
  if (!m || (m.phase !== 'finance_pre_r1' && m.phase !== 'finance_round_end')) return '';
  let pid = null;
  if (isRemoteBattle()) {
    const mine = ui.remote.yourPid;
    if (m.players[mine]?.finance?.pendingPhase) pid = mine;
  } else {
    pid = ['p1', 'p2'].find((id) => !m.players[id].isAI && m.players[id].finance?.pendingPhase);
  }
  if (!pid) return '';
  const p = m.players[pid];
  const f = p.finance;
  const isPreR1 = f.pendingPhase === 'pre_r1';
  const totalInvestAvail = Math.round((f.investCash + f.cash) * 100) / 100;
  const totalLoan = getFinanceTotalLoanPrincipal(p);
  const maxCash = Math.floor(f.cash * 10) / 10;

  // Default consumption draft to min(cash, 20) (avoiding accidental low-consumption penalty!)
  if (!isPreR1 && (ui.finDraft.consumption === null || ui.finDraft.consumption > f.cash)) {
    ui.finDraft.consumption = Math.min(Math.floor(f.cash), 20);
  }
  const ctVal = isPreR1 ? 0 : Math.max(0, Math.min(f.cash, Number(ui.finDraft.consumption ?? 0)));
  const preview = isPreR1 ? null : computeFinanceUtilityPreview(p, ctVal);
  const maxBuyShares = f.stockPrice > 0 ? Math.floor(totalInvestAvail / f.stockPrice) : 0;

  return `
    <div class="modal-backdrop">
      <div class="sketch-box taped modal-card wide">
        <div class="modal-head">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            ${getIconSvg('finance', 32)}
            <div>
              <strong style="font-size:1.15rem;">💼 ${p.name} — ${isPreR1 ? '開局前初始理財（Pre-R1）' : `第 ${m.round} 輪末：金融投資與消費結算`}</strong>
              <div style="font-size:0.8rem;color:var(--ink-soft);">
                ${isPreR1 ? '此時段不進行消費、不計息，可將專用投資金 $20（或合併生活現金／貸款）預先投入定存、債券或股票。' : '請自由操作五大金融工具並設定本輪消費 Ct（低消 $20）；結算後剩餘生活現金將自動轉入活存（下輪 +10% 派息）。'}
              </div>
            </div>
          </div>
          ${f.bankrupt ? '<span class="chip dark">☠️ 信用破產（禁貸／禁新債）</span>' : ''}
        </div>

        <div class="fin-kpi-strip">
          <span class="chip yellow">💵 生活現金 $${fmtNum(f.cash)}</span>
          <span class="chip blue">🎯 專用投資金 $${fmtNum(f.investCash)}</span>
          <span class="chip green">📈 可用於投資 $${fmtNum(totalInvestAvail)}</span>
          <span class="chip">📊 股票 ${f.shares} 股（$${f.stockPrice.toFixed(1)}）</span>
          ${!isPreR1 ? `<span class="chip ${f.passiveIncomeRound >= 8 ? 'green' : ''}">✨ 本輪被動收入 $${fmtNum(f.passiveIncomeRound)} / $8</span>` : ''}
          ${totalLoan > 0 ? `<span class="chip red">🏦 貸款 $${fmtNum(totalLoan)} / $60</span>` : ''}
        </div>

        ${
          !isPreR1 && f.lastRoundLogs?.length > 0
            ? `
          <div class="fin-auto-recap">
            <strong>📋 Step A～C 自動結算明細：</strong>
            ${f.lastRoundLogs.map((l) => `<div>• ${l.text}</div>`).join('')}
          </div>
        `
            : ''
        }

        <div class="fin-tools-grid">
          <div class="fin-tool-card">
            <div class="fin-tool-head"><strong>🏦 1. 定期存款（鎖死無違約）</strong><span class="chip">定存 ${f.cds.length} 筆</span></div>
            <div style="display:flex;gap:4px;flex-wrap:wrap;margin:6px 0;">
              ${FINANCE_CDS.map(
                (c) =>
                  `<button class="btn btn-xs ${ui.finDraft.cdTerm === c.term ? 'btn-primary' : ''}" data-action="fin-set-cd-term" data-term="${c.term}">${c.term}輪(${Math.round(c.returnRate * 100)}%)</button>`
              ).join('')}
            </div>
            <div style="display:flex;gap:4px;flex-wrap:wrap;">
              <button class="btn btn-xs" data-action="fin-op" data-pid="${pid}" data-kind="buy_cd" data-amt="10" ${totalInvestAvail < 10 ? 'disabled' : ''}>投 $10</button>
              <button class="btn btn-xs btn-primary" data-action="fin-op" data-pid="${pid}" data-kind="buy_cd" data-amt="20" ${totalInvestAvail < 20 ? 'disabled' : ''}>投 $20</button>
              ${f.investCash >= 1 ? `<button class="btn btn-xs" data-action="fin-op" data-pid="${pid}" data-kind="buy_cd" data-amt="${f.investCash}">全投專投($${fmtNum(f.investCash)})</button>` : ''}
            </div>
            ${f.cds.length ? `<div class="fin-hold-line">持有：${f.cds.map((c) => `${c.term}輪$${fmtNum(c.principal)}(剩${c.remainingRounds})`).join('、')}</div>` : ''}
          </div>

          <div class="fin-tool-card">
            <div class="fin-tool-head"><strong>📜 2. 債券市場（每輪每檔上限 $30）</strong><span class="chip">債券 ${f.bonds.length} 筆</span></div>
            <div style="display:flex;gap:4px;flex-wrap:wrap;margin:6px 0;">
              ${FINANCE_BONDS.map(
                (b) =>
                  `<button class="btn btn-xs ${ui.finDraft.bondTier === b.id ? 'btn-primary' : ''}" data-action="fin-set-bond-tier" data-tier="${b.id}" ${f.bankrupt ? 'disabled' : ''}>${b.name.slice(0, 3)} ${Math.round(b.couponRate * 100)}%/違${Math.round(b.defaultRate * 100)}%</button>`
              ).join('')}
            </div>
            <div style="display:flex;gap:4px;flex-wrap:wrap;">
              <button class="btn btn-xs" data-action="fin-op" data-pid="${pid}" data-kind="buy_bond" data-amt="10" ${f.bankrupt || totalInvestAvail < 10 ? 'disabled' : ''}>買 $10</button>
              <button class="btn btn-xs btn-primary" data-action="fin-op" data-pid="${pid}" data-kind="buy_bond" data-amt="20" ${f.bankrupt || totalInvestAvail < 20 ? 'disabled' : ''}>買 $20</button>
              <button class="btn btn-xs" data-action="fin-op" data-pid="${pid}" data-kind="buy_bond" data-amt="30" ${f.bankrupt || totalInvestAvail < 30 ? 'disabled' : ''}>買 $30</button>
            </div>
            ${f.bonds.length ? `<div class="fin-hold-line">持有：${f.bonds.map((b) => `${b.name.slice(0, 3)}$${fmtNum(b.principal)}(剩${b.remainingRounds})`).join('、')}</div>` : ''}
          </div>

          <div class="fin-tool-card">
            <div class="fin-tool-head"><strong>📈 3. 股票（市價 $${f.stockPrice.toFixed(1)} · 股息 5%）</strong><span class="chip">${f.shares} 股</span></div>
            <div style="font-size:0.74rem;color:var(--ink-soft);margin:4px 0 6px;">每輪 [-20%, +40%] 獨立波動（下限 $2.0），隨時整股變現。</div>
            <div style="display:flex;gap:4px;flex-wrap:wrap;">
              <button class="btn btn-xs btn-primary" data-action="fin-op" data-pid="${pid}" data-kind="buy_stock" data-shares="1" ${maxBuyShares < 1 ? 'disabled' : ''}>買 1 股</button>
              <button class="btn btn-xs" data-action="fin-op" data-pid="${pid}" data-kind="buy_stock" data-shares="2" ${maxBuyShares < 2 ? 'disabled' : ''}>買 2 股</button>
              <button class="btn btn-xs" data-action="fin-op" data-pid="${pid}" data-kind="buy_stock" data-shares="${maxBuyShares}" ${maxBuyShares < 1 ? 'disabled' : ''}>全買(${maxBuyShares}股)</button>
              <button class="btn btn-xs btn-danger" data-action="fin-op" data-pid="${pid}" data-kind="sell_stock" data-shares="1" ${f.shares < 1 ? 'disabled' : ''}>賣 1 股</button>
              <button class="btn btn-xs btn-danger" data-action="fin-op" data-pid="${pid}" data-kind="sell_stock" data-shares="${f.shares}" ${f.shares < 1 ? 'disabled' : ''}>全賣</button>
            </div>
          </div>

          <div class="fin-tool-card">
            <div class="fin-tool-head"><strong>💳 4. 貸款（固定 2 輪 · 息 15% · 上限 $60）</strong><span class="chip ${totalLoan > 0 ? 'red' : ''}">$${fmtNum(totalLoan)}</span></div>
            <div style="font-size:0.74rem;color:var(--ink-soft);margin:4px 0 6px;">負債壓力 -0.08×D，背債禁 FIRE；僅能以生活現金提前還本。</div>
            <div style="display:flex;gap:4px;flex-wrap:wrap;">
              <button class="btn btn-xs" data-action="fin-op" data-pid="${pid}" data-kind="take_loan" data-amt="10" ${f.bankrupt || totalLoan + 10 > 60 ? 'disabled' : ''}>借 $10</button>
              <button class="btn btn-xs" data-action="fin-op" data-pid="${pid}" data-kind="take_loan" data-amt="20" ${f.bankrupt || totalLoan + 20 > 60 ? 'disabled' : ''}>借 $20</button>
              <button class="btn btn-xs btn-primary" data-action="fin-op" data-pid="${pid}" data-kind="repay_loan" data-amt="10" ${totalLoan <= 0 || f.cash < 1 ? 'disabled' : ''}>還 $10</button>
              <button class="btn btn-xs btn-primary" data-action="fin-op" data-pid="${pid}" data-kind="repay_loan" data-amt="${totalLoan}" ${totalLoan <= 0 || f.cash < 1 ? 'disabled' : ''}>全還($${fmtNum(Math.min(totalLoan, f.cash))})</button>
            </div>
          </div>
        </div>

        ${
          !isPreR1 && preview
            ? `
          <div class="fin-consume-box">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <strong>🍽️ Step D：設定本輪消費金額 Ct（低消 $20，剩餘生活現金自動轉入活存 +10%/輪）</strong>
              <span class="hl-yellow" style="font-family:var(--font-num);font-size:1.05rem;">Ct = $${fmtNum(ctVal)} / $${fmtNum(f.cash)}</span>
            </div>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:8px 0;">
              <input type="range" min="0" max="${Math.floor(f.cash)}" step="1" value="${Math.floor(ctVal)}" data-input="fin-consume" style="flex:1;min-width:180px;" />
              <div style="display:flex;gap:4px;flex-wrap:wrap;">
                ${[20, 30, 45, 65]
                  .filter((v) => v <= f.cash)
                  .map((v) => `<button class="btn btn-xs" data-action="fin-set-consume" data-amt="${v}">$${v}</button>`)
                  .join('')}
                <button class="btn btn-xs" data-action="fin-set-consume" data-amt="${maxCash}">全消費($${fmtNum(maxCash)})</button>
              </div>
            </div>
            <div class="fin-preview-grid">
              <div>📊 下輪效用：<strong>U = ${fmtNum(preview.utility)}</strong>（休閒攻 <strong>+${preview.nextLeisurePct.toFixed(1)}%</strong>／工作減 <strong>-${preview.nextWorkPct.toFixed(1)}%</strong>）</div>
              <div>🏦 剩餘自動轉活存：<strong>$${fmtNum(Math.max(0, f.cash - ctVal))}</strong>（下輪派息 +$${fmtNum(Math.max(0, f.cash - ctVal) * 0.1)}）</div>
              <div>
                ${
                  preview.lowDefault
                    ? `<span style="color:var(--red);font-weight:700;">⚠ 低消違約（缺 $${fmtNum(preview.gap)}）：扣實血 ${preview.lowHpPenalty}、永扣上限 ${preview.lowMaxHpPenalty}、下輪 U 折半！</span>`
                    : `💚 QoL 生活品質回血：<strong>+${fmtNum(preview.qolHeal)} 血</strong>`
                }
              </div>
              <div>
                ${
                  preview.willFire
                    ? `<span style="color:var(--red);font-weight:700;">🔥 下輪正式啟動【財富自由 FIRE】（穿防盾 40% ＋ 真傷 ${fmtNum(preview.nextFireTrueDmg)}）！</span>`
                    : `<span>未啟動 FIRE（需 D=0、無貸款違約且被動收入 ≥ $8，目前 $${fmtNum(f.passiveIncomeRound)}）</span>`
                }
              </div>
            </div>
          </div>
        `
            : ''
        }

        <div style="text-align:right;margin-top:14px;">
          <button class="btn btn-primary" data-action="fin-commit" data-pid="${pid}">
            ${isPreR1 ? '✓ 完成開局前初始理財，進入第 1 輪抽牌！' : `✓ 確認消費 $${fmtNum(ctVal)} 並完成本輪經濟結算`}
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderOtherworldChoiceModal() {
  const m = ui.match;
  if (!m || m.phase !== 'choose_otherworld' || !m.pendingOtherworldChoice) return '';
  const pending = m.pendingOtherworldChoice;
  if (isRemoteBattle() && pending.ownerPid !== ui.remote.yourPid) return '';
  const p = m.players[pending.ownerPid];
  const infoMap = {
    mirror: {
      title: '🪞【異界空間．鏡影】',
      desc: `召喚 ${Math.min(4, Math.floor(p.otherworld.mirror / 5))} 隻鏡中影魔，每行動各自獨立 50% 依馬太機率為其中一方 +1【苦痛】`,
    },
    folklore: {
      title: '📜【異界空間．怪談】',
      desc: `從雙方開局牌庫既有基礎牌中隨機公開 ${Math.min(4, Math.floor(p.otherworld.rule / 5))} 種禁忌牌，打出禁忌牌即觸發馬太判定 +1【苦痛】`,
    },
    maze: {
      title: '🌀【異界空間．迷域】',
      desc: `於空間 10 格中隨機公開 ${Math.min(4, Math.floor(p.otherworld.endless / 5))} 格【迷航】，該格結束單次馬太判定一次性附加 +3【苦痛】`,
    },
  };

  return `
    <div class="modal-backdrop">
      <div class="sketch-box taped modal-card">
        <div class="modal-head">
          <div class="ribbon-banner">🌌 ${p.name} 最高進化層數平手！請自選異界空間</div>
        </div>
        <p style="margin:0 0 12px;font-size:0.88rem;">
          已達成展開條件（${pending.trigger === 'desperate' ? '條件 2：絕境鎖血' : '條件 1：敵方滿手 10 張汙染'}），請選擇要展開的唯一一次 10 行動【異界空間】：
        </p>
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${pending.candidates
            .map(
              (c) => `
            <button class="choice-btn" style="text-align:left;padding:12px 14px;" data-action="choose-otherworld-domain" data-pid="${pending.ownerPid}" data-domain="${c}">
              <div style="font-size:1rem;margin-bottom:4px;">${infoMap[c].title}</div>
              <div style="font-size:0.8rem;font-weight:400;color:var(--ink-soft);">${infoMap[c].desc}</div>
            </button>
          `
            )
            .join('')}
        </div>
      </div>
    </div>
  `;
}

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
            ? (() => {
                const maxCh = getShieldMaxChoices(p);
                const selectedElems = getOrderShieldElements(order);
                return `
          <div style="margin:10px 0;">
            <strong>🛡️ 秘密鎖定防守屬性（100% 減免同屬性並反彈 ${p.trait === 'dream' && p.dream.stage !== 'awake' ? '35%' : '10%'}）${maxCh > 1 ? ` — 【汙染．無盡】可選最多 ${maxCh} 種（已選 ${selectedElems.length}/${maxCh}）` : ''}：</strong>
            <div class="option-grid">
              ${SHIELD_ELEMENTS.map(
                (el) => `
                <button class="choice-btn ${selectedElems.includes(el) ? 'active' : ''}" data-action="slot-set-shield" data-el="${el}">
                  ${selectedElems.includes(el) ? '✓ ' : ''}${ELEMENTS[el].name}
                </button>
              `
              ).join('')}
            </div>
          </div>
        `;
              })()
            : ''
        }

        ${
          p.trait === 'magic' && order.card.mystery && p.magic.hasPerformance
            ? (() => {
                const otherDisguiseIdx = ui.draftSlots[pid].findIndex((o, i) => i !== slotIdx && o?.disguiseCardId);
                const deckBaseTypes = Object.keys(p.deckList || {}).filter(
                  (cid) => p.deckList[cid] > 0 && CARDS[cid]?.isBase
                );
                const usedUids = getUsedCardUids(pid);
                const unplacedOpen = Array.from(
                  new Set(p.hand.filter((c) => !c.mystery && !usedUids.has(c.uid)).map((c) => c.cardId))
                );
                return `
          <div style="margin:10px 0;padding:10px;border:1.8px solid var(--ink);border-radius:8px;background:var(--purple-soft);">
            <div style="font-weight:700;margin-bottom:4px;">🎭【現場演出】秘密變形偽裝（每輪限對 1 張謎底牌${otherDisguiseIdx !== -1 ? `，目前用於第 ${otherDisguiseIdx + 1} 格` : ''}）</div>
            <div style="font-size:0.76rem;color:var(--ink-soft);margin-bottom:6px;">
              💡 子集偽裝建議（偽裝成以下未上場明牌可鎖死對手 40% 盲猜）：<strong>${unplacedOpen.length ? unplacedOpen.map((id) => CARDS[id].name).join('、') : '目前無未上場明牌'}</strong>
            </div>
            <div class="option-grid">
              <button class="choice-btn ${!order.disguiseCardId ? 'active' : ''}" data-action="slot-set-disguise" data-cid="" ${otherDisguiseIdx !== -1 ? 'disabled' : ''}>維持原牌</button>
              ${deckBaseTypes
                .map(
                  (cid) => `
                <button class="choice-btn ${order.disguiseCardId === cid ? 'active' : ''}" data-action="slot-set-disguise" data-cid="${cid}" ${otherDisguiseIdx !== -1 ? 'disabled' : ''}>
                  ${CARDS[cid].name}
                </button>
              `
                )
                .join('')}
            </div>
            ${
              order.disguiseCardId === 'element_shield'
                ? `
              <div style="margin-top:6px;font-size:0.8rem;">
                <strong>偽裝《屬性盾》預設防守屬性：</strong>
                <div class="option-grid">
                  ${SHIELD_ELEMENTS.map(
                    (el) => `<button class="choice-btn ${(order.disguiseShieldElement || 'fire') === el ? 'active' : ''}" data-action="slot-set-disguise-shield" data-el="${el}">${ELEMENTS[el].name}</button>`
                  ).join('')}
                </div>
              </div>
            `
                : ''
            }
          </div>
        `;
              })()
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

function renderViewDeckModal() {
  if (!ui.viewDeckPid || !ui.match) return '';
  const p = ui.match.players[ui.viewDeckPid];
  if (!p) return '';
  const traitDef = TRAITS[p.trait] || TRAITS.none;
  // STRICT PRIVACY RULE: Display ONLY the static initial 60-card deckList — NEVER p.deck (remaining undrawn cards)!
  const list = p.deckList || PRESET_DECKS[p.trait] || {};
  const entries = Object.keys(CARDS)
    .filter((cid) => (list[cid] || 0) > 0)
    .map((cid) => ({ card: CARDS[cid], count: list[cid] }));
  const totalCount = entries.reduce((sum, e) => sum + e.count, 0);

  return `
    <div class="modal-backdrop">
      <div class="sketch-box taped modal-card wide">
        <div class="modal-head">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            ${getIconSvg(traitDef.badgeIcon, 30)}
            <div>
              <strong style="font-size:1.12rem;">📋 ${p.name} 完整初始牌組配置（${traitDef.name}）</strong>
              <div style="font-size:0.8rem;color:var(--ink-soft);">共 <strong>${totalCount} 張</strong>｜滑鼠移至卡牌名稱可查看便利貼說明</div>
            </div>
          </div>
          <button class="btn btn-primary btn-sm" data-action="close-view-deck">✕ 關閉</button>
        </div>

        <div style="padding:8px 12px;background:#FFF9E0;border:1.8px dashed var(--ink);border-radius:8px;font-size:0.82rem;margin-bottom:12px;">
          🔒 <strong>公平資訊原則：</strong>此處僅顯示 <strong>${p.name}</strong> 開局完整的 <strong>60 張初始配置</strong>，不會揭露牌庫目前剩餘的未抽卡牌或抽牌順序。
          ${
            p.trait === 'virtue_sin' && p.virtueSin?.state === 'heaven_lord'
              ? '<div style="margin-top:4px;color:var(--blue);font-weight:700;">※ 提示：該玩家已晉升【天界之主】，目前牌庫與棄牌堆中的《防禦》均已轉化為《無敵》。</div>'
              : ''
          }
        </div>

        <div class="deck-editor-list">
          ${entries
            .map(
              ({ card, count }) => `
            <div class="deck-row" data-note-card="${card.id}" style="cursor:help;">
              <div class="deck-row-info">
                ${getIconSvg(card.icon, 24)}
                <div>
                  <div style="font-weight:700;font-size:0.9rem;">《${card.name}》</div>
                  <div style="font-size:0.72rem;color:var(--ink-soft);">${CATEGORY_LABELS[card.category] || '卡牌'}${!card.isBase ? ' · 特性專屬' : ''}</div>
                </div>
              </div>
              <span class="chip yellow" style="font-family:var(--font-num);font-size:0.92rem;">× ${count} 張</span>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </div>
  `;
}

function renderDreamShopModal() {
  if (!ui.dreamShopPid || !ui.match) return '';
  const pid = ui.dreamShopPid;
  const p = ui.match.players[pid];
  if (!p || p.trait !== 'dream' || p.dream.stage !== 'deep_sleep' || p.dream.branch !== 'wish') {
    return '';
  }
  const dm = p.dream;

  return `
    <div class="modal-backdrop">
      <div class="sketch-box taped modal-card wide">
        <div class="modal-head">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            ${getIconSvg('dream', 32)}
            <div>
              <strong style="font-size:1.15rem;">🛍️《夢裡什麼都有商店》（${p.name}）</strong>
              <div style="font-size:0.84rem;font-weight:700;color:var(--purple);">
                目前持有【睡意】：<span class="hl-yellow">${dm.sleepiness} 層</span>
                ${dm.sleepiness === 0 ? ' <span style="color:var(--red);">⚠ 輪末若仍為 0 層將觸發懲罰退場！</span>' : ''}
              </div>
            </div>
          </div>
          <button class="btn btn-primary btn-sm" data-action="close-dream-shop">✓ 完成選購</button>
        </div>

        <div style="padding:8px 12px;background:var(--purple-soft);border:1.8px dashed var(--ink);border-radius:8px;font-size:0.8rem;margin-bottom:12px;">
          💡 購買之技能牌種類將<strong>立即公開</strong>予敵方（《你猜我在哪》之躲藏格位為<strong>隱藏資訊</strong>）。本輪未使用之商店牌將於輪末銷毀並返還 <strong>⌈50%⌉ 原價【睡意】</strong>。
        </div>

        <div class="dream-shop-grid">
          ${DREAM_SHOP_ITEMS.map((item) => {
            const def = CARDS[item.cardId];
            const bought = dm.shopBoughtCounts?.[item.cardId] || 0;
            const soldOut = bought >= item.maxPerRound;
            const cantAfford = dm.sleepiness < item.price;
            const disabled = soldOut || cantAfford;
            return `
              <div class="dream-shop-item" data-note-card="${item.cardId}">
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
                  ${getIconSvg(def.icon, 28)}
                  <div style="flex:1;">
                    <div style="font-weight:700;font-size:0.95rem;">《${def.name}》</div>
                    <div style="font-size:0.74rem;color:var(--ink-soft);">
                      ${item.maxPerRound === 1 ? '本輪限購 1 次' : '可重複購買'}
                      ${item.slot5Only ? ' · <strong>限第 5 格</strong>' : ''}
                      ${item.instant ? ' · 0 行動即時生效' : ` · 未用返 ${item.refund50} 睡意`}
                    </div>
                  </div>
                  <span class="chip yellow">💤 ${item.price} 睡意</span>
                </div>
                <div style="font-size:0.78rem;line-height:1.4;color:var(--ink);margin-bottom:8px;">${def.shortDesc}</div>
                ${
                  item.cardId === 'dream_hide'
                    ? `
                  <div style="margin-bottom:8px;">
                    <div style="font-size:0.76rem;font-weight:700;margin-bottom:4px;">秘密選定躲藏格位（未選格免本體傷／選定格 ×2.5）：</div>
                    <div style="display:flex;gap:4px;flex-wrap:wrap;">
                      ${[0, 1, 2, 3, 4]
                        .map(
                          (s) =>
                            `<button class="btn btn-xs ${ui.dreamHideSlotDraft === s ? 'btn-primary' : ''}" data-action="dream-set-hide-slot" data-slot="${s}" ${soldOut ? 'disabled' : ''}>第 ${s + 1} 格</button>`
                        )
                        .join('')}
                    </div>
                  </div>
                `
                    : ''
                }
                <button class="btn btn-sm ${disabled ? '' : 'btn-primary'}" style="width:100%;"
                        data-action="dream-buy-item" data-pid="${pid}" data-card="${item.cardId}" ${disabled ? 'disabled' : ''}>
                  ${soldOut ? '✓ 本輪已達限購' : cantAfford ? `睡意不足（需 ${item.price}）` : item.cardId === 'dream_hide' ? `購牌並躲藏於第 ${ui.dreamHideSlotDraft + 1} 格 (-${item.price})` : `購買加入手牌 (-${item.price} 睡意)`}
                </button>
              </div>
            `;
          }).join('')}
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
    { id: 'base', label: '基礎規則 v1.3' },
    { id: 'moon', label: '月華一 v1.2' },
    { id: 'judgement', label: '審判一 v1.2' },
    { id: 'constellation', label: '星宿一 v1.2' },
    { id: 'chronos', label: '時序一 v1.2' },
    { id: 'virtue_sin', label: '善惡一 v1.2' },
    { id: 'dream', label: '夢貘一 v1.2' },
    { id: 'otherworld', label: '異界一 v1.1' },
    { id: 'finance', label: '金融一 v1.1' },
    { id: 'magic', label: '魔術一 v1.0' },
  ];

  const bodies = {
    base: `
      <p><strong>核心流程（v1.3）：</strong>雙方各 100 血、60 張牌庫（基礎牌上限 15 張）。每輪抽 <strong>10 張公開明牌</strong> → 秘密排入 <strong>1～5 號行動格</strong> → 同時翻開逐格結算 → 其餘 5 張進棄牌堆。先降至 ≤ 0 血落敗；打滿 60 輪比剩餘血量。</p>
      <table>
        <tr><th>卡牌</th><th>效果重點</th></tr>
        <tr><td>基礎劍招 ＋ 三系附魔</td><td>3 物理傷；消耗附魔轉屬性並疊加（火 +2/層、水 +1/層且回 1 血、<strong>雷 +1/層，且敵當格《閃避》判定失敗時額外固定 +2 雷傷</strong>）。</td></tr>
        <tr><td>防禦／閃避／屬性盾</td><td>防禦 100% 擋物理；閃避 50% 全免；屬性盾（支援火/水/雷/暗/木/風/冰/毒）100% 擋鎖定元素並反彈 10%（允許小數）。</td></tr>
        <tr><td>治療／破甲／禁錮／淨化</td><td>治療回 2（本格受 ≥1 傷只回 1，先補血再判死）；破甲/禁錮使敵下格防禦/閃避失效；淨化抵抗同格負面效果。</td></tr>
      </table>
    `,
    moon: `
      <p><strong>天象與月相（v1.2）：</strong>每輪獨立判定 80%【夜幕】（5 格各抽 60% 新月／30% 弦月／10% 滿月）或 20%【白晝】。</p>
      <table>
        <tr><th>月相</th><th>固定基礎倍率</th><th>暗傷抗閃避</th><th>格末自動《蓄能》</th><th>特殊效果</th></tr>
        <tr><td>新月</td><td>×1.1</td><td>10%</td><td>0 月</td><td>《蝕月禁典》每耗 1 月 +1 傷並降閃 1%</td></tr>
        <tr><td>弦月</td><td>×1.2</td><td>20%</td><td>+1 月</td><td>《蝕月禁典》每耗 1 月 +2 傷並削實傷 10% 上限</td></tr>
        <tr><td>滿月</td><td>×1.6</td><td>40%</td><td>+3 月</td><td>暗傷無視暗盾；《蝕月》每耗 1 月 +3 傷，≥31 月無法閃避</td></tr>
      </table>
      <p><strong>專屬牌：</strong>《夜幕降臨》（耗 1 月：白晝轉夜幕＋本輪閃避 ×1.3）、《月相強化》（耗 2 月升格下格；原滿月再耗 2 月無效化敵下格）、《蝕月禁典》（耗盡全部月，0 月基礎 2、≥1 月基礎 3）。附魔疊層與雷劍抓閃避 +2 均不吃月相倍率。</p>
    `,
    judgement: `
      <p><strong>提前宣告（v1.2）：</strong>每輪開局宣告「下一輪」審判格與隱藏主題（禁止攻擊／禁止治療），第 2 輪起獲得「有罪／無罪／不予評價」三張衍生牌。</p>
      <ul>
        <li><strong>禁止攻擊猜中：</strong>+1【威望】（3 層觸發【權威】清空不公）＋無效敵攻擊＋《神罰．制裁》（4+3n，權威 ×1.2）；猜錯耗【權威】或 +1【不公】（3 層【不義】清威望並給敵 1【輿論】）。</li>
        <li><strong>禁止治療（無不公懲罰）：</strong>抓中有罪回 5 血＋無效敵回血＋《神罰．詛咒》（5 傷並永久 -5 上限）；無罪猜中回 4 血；其餘回 3 血。</li>
        <li><strong>不予評價：</strong>跳過判定直接打 3 雷傷《神罰》（無法閃避與盾擋）。專屬牌：《明辨》（穩回 2 血＋5% 威望）、《天罰》（2 雷傷無法閃避，可被雷盾擋）。</li>
      </ul>
    `,
    constellation: `
      <p><strong>56 雙印記與方案 B（v1.2）：</strong>開局 60 張牌中 56 張永久附帶二十八宿印記（僅當前宮位標記生效）。集齊七宿依序觸發：進宮《四靈》 → 本宮升級《天靈》 → 他宮發動雙屬性【跨宮合擊】（皆清空全部標記）。</p>
      <ul>
        <li><strong>東宮青龍（木→風）：</strong>物轉木、控場延長 2 格、10 木觸發《四海回春》（+20 上限、回 10 血、返 1 木）、風傷吸血 20%。</li>
        <li><strong>北宮玄武（水→冰）：</strong>物轉水、玄武受擊減傷疊水、防禦擋水且回 1 血、冰傷命中凍結敵方下一行動。</li>
        <li><strong>西宮白虎（物理）：</strong>基礎劍招 +1、高頻連協追擊與無限成長暴擊／暴傷，《虎嘯山河》25 物理爆發。</li>
        <li><strong>南宮朱雀（火）：</strong>每格穩定灼燒疊火、10/20/30 層自動《南明神焰》（10 火傷）；≥30 層跨宮保留雙召喚並獲一次性【涅槃】復活。</li>
      </ul>
    `,
    chronos: `
      <p><strong>零隨機借貸精算（v1.2）：</strong>每輪 0 行動附掛《攻擊．果》（自訂屬性與整數 X，扣血轉【靈魂血條】與【負血】免死，拍下【時間標記】快照）與《防禦．果》（100% 擋傷，1 比 1 債務）。</p>
      <ul>
        <li><strong>《時隙破綻》+4 易傷：</strong>對敵方附加【時隙破綻】，受攻擊傷害（含還債快照結算）固定 <strong>+4 點</strong>（計於閉環增傷與敵方百分比之前）。</li>
        <li><strong>【因果閉環】+4%/層（無上限）：</strong>非物理還債 +1 層；每層使我方攻擊傷害（含還債快照結算）提高 <strong>+4%</strong>；達 6 層後續新攻擊債延至 15 格。</li>
        <li><strong>1 血鎖血與違約：</strong>尚有未還清攻擊債時非還債傷至多留 1 血；攻擊債違約扣 <code>2 × 剩餘層數</code> 上限並使敵回血；防禦債違約扣 <code>max(2, 2D)</code> 上限。</li>
      </ul>
    `,
    virtue_sin: `
      <p><strong>開局 105 血雙軌成長（v1.2）：</strong>全牌庫貼【正義／殺戮】標記，狀態切換即時重洗牌庫與棄牌堆。</p>
      <ul>
        <li><strong>善線（聖人 20 功德 → 天界之主 40 功德）：</strong>打正義牌附 2 光傷，格擋疊敵【超渡】（-2%/層）。晉升天界之主將《防禦》轉為《無敵》（功德 ≥11 耗 10 免疫一切手牌傷害並疊【天威】），4 天威可宣告【天傾】（基礎 +3k、最終 ×2、溢層回血＋掛【分影】）並帶一次【奪捨】復活。聖人誤打殺戮有【墮化】風險。</li>
        <li><strong>惡線（惡魔 20 罪孽 → 魔界之主 45 血池）：</strong>掉血與打殺戮疊【血池】（每 10 層 +1 傷，被擋削上限疊【祭品】降敵閃避）。達 45 層可展開【魔界之門】每 15 層召喚 1 隻永久駐場魔物（噬魂犬／骷髏／魔將／無相影魔／焚世骨龍）。</li>
      </ul>
    `,
    dream: `
      <p><strong>三階段蓄眠架構（v1.2，60 張純基礎牌）：</strong>以單格最終血量與結算前比較（無損 +1【睡意】），行動結束即時檢定：<strong>8 層進【睡眠】</strong>、<strong>22 層進【深度休眠】</strong>（繼承強化盾療但停止自然疊睡意）。</p>
      <ul>
        <li><strong>強化《屬性盾》：</strong>擋指定屬性反彈 <strong>35%</strong> 並 +3 睡意（深眠不疊）；受非指定本體傷耗 1 睡意回 <strong>50%（保底 3 血）</strong>（0 睡意回 2 血）；空盾使敵下次攻擊牌 <strong>-2 傷</strong>。</li>
        <li><strong>強化《治療》：</strong>未受敵攻回 <strong>5 血 +3 睡意</strong>；受敵攻回 <strong>2 血</strong>並牌面 -1 睡意（與睡眠淨損血 -1 並存）。</li>
        <li><strong>三大美夢分支：</strong>
          <ul>
            <li><strong>【力大無窮】(35%)</strong>：全攻擊牌帶【夢遊】，耗 4 睡意將劍招轉為穿暗盾《夢影交纏》（max(10, 20−⌊睡意/2⌋) 暗傷、<strong>保留附魔</strong>）；睡意 &lt;4 觸發《夢醒時分》（15+2×擾夢，≥2 殘夢返 5 睡意）。</li>
            <li><strong>【心想事成】(30%)</strong>：展開《夢裡什麼都有商店》（你猜我在哪 8／核彈 6／去睡覺 5／大回血 4／夢該醒了 2 限第 5 格；未用牌輪末返 ⌈50%⌉ 睡意；輪末 0 睡意懲罰退場）。</li>
            <li><strong>【邏輯崩壞】(35%)</strong>：每格耗 1 睡意回 2.5 血、受攻耗 1 睡意減 3 傷＋2 擾夢；30% 機率於鎖定後觸發<strong>時間錯配</strong>重排雙方一般牌（審判格／果牌留原格）並打 8 暗傷＋2 擾夢＋2 殘夢（耗 5 睡意）。</li>
          </ul>
        </li>
        <li><strong>《起床氣》與【睡意朦朧】：</strong>退眠直傷 <code>10 + 2×擾夢</code>（無視當格防閃盾），陷入 <code>max(0, 3−殘夢)</code> 格【睡意朦朧】（清醒期攻擊 -1、閃避 +20%）。</li>
      </ul>
    `,
    otherworld: `
      <p><strong>汙染濃縮與三色進化（v1.1）：</strong>開局 60 張牌互斥貼上【鏡面／定義／混亂】各 20 張。空間外每輪未打出手牌貼【汙染】重洗回牌庫；單輪打出 <strong>3 / 4 / 5</strong> 張汙染牌傳染敵方該輪打出之 <strong>1 / 2 / 3</strong> 張牌庫牌。敵方未出汙染牌滯留手牌不棄牌（補抽至 10 張），打出汙染牌自身 +1【怨念】。</p>
      <ul>
        <li><strong>專屬牌（各上限 6 張）：</strong>《汙染蔓延》（3 毒傷不吃附魔，空間外被毒盾或閃避擋下則汙染該防禦牌）、《終焉將至》（1 物理傷可吃附魔，最終實傷 ≥5 疊敵 +1【怨念】，空間內直接疊 +1【苦痛】）。</li>
        <li><strong>三系進化（上限 20 層，日常被動封頂）：</strong>
          <ul>
            <li><strong>【汙染．鏡影】</strong>：每層乘法減傷 3%（<code>0.97^n</code>，上限 <strong>30%</strong>，12 層封頂）；空間每 5 層招 1 隻鏡中影魔（最高 4 隻）。</li>
            <li><strong>【汙染．規則】</strong>：《治療》+1 血/層（單次上限 <strong>4 血</strong>）；空間每 5 層自雙方既有基礎牌聯集抽 1 種禁忌（最高 4 種）。</li>
            <li><strong>【汙染．無盡】</strong>：1~2 層《屬性盾》多選 1 屬性（上限 <strong>3 屬性</strong>）；第 3 層起未擋減傷 4%/層（上限 <strong>40%</strong>，12 層封頂）；空間每 5 層指定 1 格【迷航】（單次 +3 苦痛，最高 4 格）。</li>
          </ul>
        </li>
        <li><strong>唯一一次 10 行動【異界空間】：</strong>最高層 ≥5 時因「敵方 10 張手牌全汙染」或「絕境鎖血 1 HP（下輪 +5 怨念開）」展開（平手自選）。雙方【怨念】轉【苦痛】、輪次 ≥5/+1、≥10/+2 敵怨念、我方固定 +3【苦痛】、0→1 保底。空間內免死、封鎖非影魔召喚物、單傷轉移 1 苦痛（歸零補 1）、互傷各 +1。第 10 格結束每層苦痛造成 <strong>2 點絕對穿透暗傷（≥20 層翻倍 4 點/層）</strong>；雙負血比血量高者勝；雙方存活則清除進化層數與三色標記。</li>
      </ul>
    `,
    finance: `
      <p><strong>開局分帳與自訂標記（v1.1 / v2.6 基準，60 張純基礎牌）：</strong>開局自訂 <strong>n ∈ [20, 40]</strong> 張【休閒】與 60−n 張【工作】標記；配發生活現金 <strong>$20</strong> ＋ 專用投資金 <strong>$20</strong>（僅可定存／債券／股票，不計活存息），於第 1 輪抽牌前執行 Pre-R1 初始理財。</p>
      <ul>
        <li><strong>雙時刻戰鬥與副業：</strong>第 1 輪 U=0 無增幅。<strong>【休閒】</strong>格攻傷 <strong>+4.5%×U</strong>（上限 +170%；雷劍抓閃避 +2 不吃倍率），主動攻擊命中即時賺副業 <strong>+$2/擊</strong>（每輪上限 $6）。<strong>【工作】</strong>格最終減傷 <strong>1.6%×U</strong>（上限 45%；不減免【苦痛】處刑），每張有效結算輪末領 <strong>$10 工資</strong>。</li>
        <li><strong>五大金融工具：</strong>活存（隔輪 +10% 息，剩餘現金自動轉入）、定存（1/2/3 輪返 112%/138%/172%，僅淨利計 FIRE）、債券（投資級 2R 22%/違3%、高收益 2R 38%/違10%、垃圾債 3R 55%/違15%，單檔每輪上限 $30）、股票（起價 $10 下限 $2，每輪 [-20%, +40%] 獨立波動＋5% 股息）、貸款（固定 2 輪 15%/輪、上限 $60、負債壓力 -0.08×D 且背債禁 FIRE；違約強制賣股後扣實血 ceil(0.8×缺口)＋永扣上限 ceil(缺口) 並永久【信用破產】）。</li>
        <li><strong>效用、低消與嚴格 FIRE：</strong><code>U = max(0, 0.75×max(0, Ct−20)^0.85×(1+0.25×Lt) + 2.2×Lt − 0.08×D)</code>；<code>Ct &lt; $20</code> 扣實血 ceil(1.2×gap)＋永扣上限 ceil(0.5×gap)＋下輪 U 折半；<code>Ct &gt; $20</code> QoL 回血 <code>min(3, 0.08×(Ct−20))</code>。當輪 <strong>D=0、無貸款違約且被動收入 ≥ $8</strong> 啟動【財富自由 FIRE】：【休閒】攻擊<strong>穿防 40%、穿盾 40%（免反傷）＋附固定真傷 min(10, 0.18×U)</strong>！</li>
      </ul>
    `,
    magic: `
      <p><strong>【謎底】暗牌與五階段推敲（v1.0 / V4 定案，60 張純基礎牌）：</strong>每輪手牌上限為 <strong>10 − 【挫敗】</strong>（挫敗最高 4 層，最低 6 張），抽牌後隨機 2 張未封鎖資格牌附<strong>【謎底】</strong>對敵隱藏。排入【謎底】時可決定開演（敵獲 2 張《揭露》）並以【現場演出】將其中 1 張偽裝為牌庫既有基礎牌。</p>
      <ul>
        <li><strong>翻牌識破檢定：</strong>敵方對 5 格【演藝】貼出 2 張【破綻】。貼中【謎底】→ <strong>整格完全無效化</strong>（原卡與變形皆不結算）並 <strong>+1【挫敗】</strong>；2 張全落空 → 魔術方選<strong>選項 1（戲法成真：依變形牌結算）</strong>或<strong>選項 2（揭開謎底：還原發動「．謎底」強化並永久封鎖該牌種資格）</strong>，同時預約輪末<strong>《成功演出》</strong>！</li>
        <li><strong>輪末《成功演出》：</strong>第 5 格結束存活自動觸發，造成 <strong>2火＋2水＋2毒＋2雷（共 8 點）</strong>絕對穿透元素傷（無視減傷、閃避與《無敵》；僅受敵第 5 格《屬性盾》擋對應系並反 10%）並<strong>消除 1 層【挫敗】</strong>。</li>
        <li><strong>全套「．謎底」強化：</strong>劍招（當格 6 傷＋永久 +1 基傷）、火附魔（無附魔打劍招自動附 1 火）、水附魔（已有火／雷時疊水不重置＋每層 +1 傷回 1 血）、雷附魔（當格 +3 雷＋永久所有雷傷無視雷盾無反傷）、防禦／屬性盾（整輪實受物傷／合法元素傷回溯回血，排除神罰與真傷）、閃避（當格 100%＋永久 80% 基礎閃避）、治療／淨化／破甲／禁錮（各自獨立：原卡同步執行＋永久上限 +10 並回 10 血）。</li>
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
  // Reset per-render passive tooltip registry
  passiveNotes = new Map();
  passiveNoteSeq = 0;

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
    ${renderViewDeckModal()}
    ${renderDreamShopModal()}
    ${renderFinanceModal()}
    ${renderMagicExposeModal()}
    ${renderMagicChoiceModal()}
    ${renderOtherworldChoiceModal()}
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
  const passiveId = targetEl.dataset.notePassive;

  el.classList.remove('wide-note');

  if (passiveId && passiveNotes.has(passiveId)) {
    const note = passiveNotes.get(passiveId);
    if (note.wide) el.classList.add('wide-note');
    el.innerHTML = `
      <div class="sticky-note-head">
        ${getIconSvg(note.icon || 'star', 24)}
        <div class="sticky-note-title">${note.title}</div>
        ${note.badge ? `<span class="sticky-note-cat">${note.badge}</span>` : ''}
      </div>
      <div class="sticky-note-body">${note.body}</div>
      ${note.extra ? `<div class="sticky-note-extra"><div>💡 ${note.extra}</div></div>` : ''}
    `;
    el.classList.add('visible');
    positionStickyNote(clientX, clientY);
  } else if (cardId && CARDS[cardId]) {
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
    if (targetEl.dataset.noteDreamwalk) {
      extras.push(
        '<div><strong>💤 【夢遊】標記（力大無窮）</strong>：睡意 ≥4 耗 4 層轉為穿暗盾《夢影交纏》（保留附魔）；睡意 &lt;4 正常打劍招並於格末發動《夢醒時分》</div>'
      );
    }
    if (targetEl.dataset.noteOwcolor) {
      const cMap = {
        mirror: '🪞 【鏡面】標記：與【汙染】同時打出時轉化為 +1【汙染．鏡影】（乘法減傷 3%/層，上限 30%）',
        define: '📜 【定義】標記：與【汙染】同時打出時轉化為 +1【汙染．規則】（《治療》+1/層，單次上限 4 血）',
        chaos: '🌀 【混亂】標記：與【汙染】同時打出時轉化為 +1【汙染．無盡】（多選屬性盾最多 3 屬性＋未擋減傷上限 40%）',
      };
      extras.push(`<div><strong>${cMap[targetEl.dataset.noteOwcolor] || ''}</strong></div>`);
    }
    if (targetEl.dataset.notePolluted) {
      extras.push(
        '<div><strong>☣ 【汙染】標記</strong>：異界方打出可轉化三色進化並累計單輪傳染（3/4/5張→傳敵1/2/3張）；敵方未打出則滯留手牌不棄牌，打出自身 +1【怨念】</div>'
      );
    }
    if (targetEl.dataset.noteFintag) {
      extras.push(
        targetEl.dataset.noteFintag === 'leisure'
          ? '<div><strong>🏖️ 【休閒】標記（金融一）</strong>：攻擊享 +4.5%×U（上限 170%）與副業 +$2/擊（上限 $6）；FIRE 狀態下穿防穿盾 40%（免反傷）＋附固定真傷！</div>'
          : '<div><strong>💼 【工作】標記（金融一）</strong>：受最終傷害降低 1.6%×U（上限 45%），且有效結算時於輪末領取 $10 工資！</div>'
      );
    }
    if (targetEl.dataset.noteMystery) {
      extras.push(
        '<div><strong>🎩 【謎底】暗牌（魔術一）</strong>：對敵隱藏！上場並開演可點擊格位設定【現場演出】偽裝；若敵 2 張《揭露》全落空，可選「戲法成真」或「揭開謎底」解鎖永久強化並發動輪末 8 傷《成功演出》！</div>'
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

const NOTE_SELECTOR = '[data-note-card], [data-note-moon], [data-note-passive]';
let activeNoteTarget = null;
appEl.addEventListener('pointerover', (e) => {
  const target = e.target.closest(NOTE_SELECTOR);
  if (target) {
    activeNoteTarget = target;
    showStickyNoteForTarget(target, e.clientX, e.clientY);
  }
});
appEl.addEventListener('pointermove', (e) => {
  const target = e.target.closest(NOTE_SELECTOR);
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
  } else if (action === 'open-view-deck') {
    ui.viewDeckPid = btn.dataset.pid;
    render({ resetModalScroll: true });
  } else if (action === 'close-view-deck') {
    ui.viewDeckPid = null;
    render();
  } else if (action === 'open-dream-shop') {
    ui.dreamShopPid = btn.dataset.pid;
    render({ resetModalScroll: true });
  } else if (action === 'close-dream-shop') {
    ui.dreamShopPid = null;
    render();
  } else if (action === 'dream-set-hide-slot') {
    ui.dreamHideSlotDraft = Number(btn.dataset.slot);
    render();
  } else if (action === 'dream-buy-item') {
    const pid = btn.dataset.pid;
    const cid = btn.dataset.card;
    const hideSlot = cid === 'dream_hide' ? ui.dreamHideSlotDraft : null;
    if (isRemoteBattle()) {
      remoteClient.send({ type: 'dream_buy_card', cardId: cid, hideSlot });
    } else {
      const res = buyDreamShopCard(ui.match, pid, cid, hideSlot);
      if (!res.ok) {
        showToast(res.error);
      } else {
        sfx.cardPlace();
        showToast(res.message);
      }
      render();
    }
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
        financeN: ui.remote.financeN,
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
        financeN: ui.remote.financeN,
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
  } else if (action === 'toggle-magic-perform') {
    const pid = btn.dataset.pid;
    ui.magicPerformDraft[pid] = !ui.magicPerformDraft[pid];
    sfx.cardPlace();
    render();
  } else if (action === 'slot-set-disguise') {
    const { pid, slotIdx } = ui.slotModal;
    const cid = btn.dataset.cid || null;
    ui.draftSlots[pid][slotIdx].disguiseCardId = cid;
    if (cid === 'element_shield' && !ui.draftSlots[pid][slotIdx].disguiseShieldElement) {
      ui.draftSlots[pid][slotIdx].disguiseShieldElement = 'fire';
    }
    sfx.cardPlace();
    render();
  } else if (action === 'slot-set-disguise-shield') {
    const { pid, slotIdx } = ui.slotModal;
    ui.draftSlots[pid][slotIdx].disguiseShieldElement = btn.dataset.el;
    sfx.cardPlace();
    render();
  } else if (action === 'magic-toggle-expose') {
    const slot = Number(btn.dataset.slot);
    if (ui.magicExposePicks.includes(slot)) {
      ui.magicExposePicks = ui.magicExposePicks.filter((x) => x !== slot);
    } else if (ui.magicExposePicks.length < 2) {
      ui.magicExposePicks = [...ui.magicExposePicks, slot];
    } else {
      ui.magicExposePicks = [ui.magicExposePicks[1], slot];
    }
    sfx.cardPlace();
    render();
  } else if (action === 'magic-confirm-expose') {
    const pid = btn.dataset.pid;
    const picks = [...ui.magicExposePicks];
    if (isRemoteBattle()) {
      remoteClient.send({ type: 'magic_expose', slotIndices: picks });
      ui.magicExposePicks = [];
    } else {
      const res = submitMagicExpose(ui.match, pid, picks);
      if (!res.ok) showToast(res.error);
      else {
        ui.magicExposePicks = [];
        autoRunAIFinanceAndRoundStart();
        sfx[res.caught ? 'clashHit' : 'reveal']();
      }
      render();
    }
  } else if (action === 'magic-confirm-choice') {
    const pid = btn.dataset.pid;
    const opt = Number(btn.dataset.opt);
    const slotIdx = btn.dataset.slot !== undefined ? Number(btn.dataset.slot) : null;
    if (isRemoteBattle()) {
      remoteClient.send({ type: 'magic_choose', option: opt, slotIdx });
    } else {
      const res = submitMagicChoice(ui.match, pid, opt, slotIdx);
      if (!res.ok) showToast(res.error);
      else {
        autoRunAIFinanceAndRoundStart();
        sfx.reveal();
      }
      render();
    }
  } else if (action === 'fin-set-cd-term') {
    ui.finDraft.cdTerm = Number(btn.dataset.term);
    render();
  } else if (action === 'fin-set-bond-tier') {
    ui.finDraft.bondTier = btn.dataset.tier;
    render();
  } else if (action === 'fin-set-consume') {
    ui.finDraft.consumption = Number(btn.dataset.amt);
    render();
  } else if (action === 'fin-op') {
    const pid = btn.dataset.pid;
    const kind = btn.dataset.kind;
    const op = { kind };
    if (kind === 'buy_cd') {
      op.term = ui.finDraft.cdTerm;
      op.amount = Number(btn.dataset.amt);
    } else if (kind === 'buy_bond') {
      op.tierId = ui.finDraft.bondTier;
      op.amount = Number(btn.dataset.amt);
    } else if (kind === 'buy_stock' || kind === 'sell_stock') {
      op.shares = Number(btn.dataset.shares);
    } else if (kind === 'take_loan' || kind === 'repay_loan') {
      op.amount = Number(btn.dataset.amt);
    }
    if (isRemoteBattle()) {
      remoteClient.send({ type: 'finance_op', op });
    } else {
      const res = performFinanceOp(ui.match, pid, op);
      if (!res.ok) showToast(res.error);
      else {
        sfx.cardPlace();
        showToast(res.message);
        // Keep consumption within remaining living cash
        const cashNow = ui.match.players[pid].finance.cash;
        if (ui.finDraft.consumption !== null && ui.finDraft.consumption > cashNow) {
          ui.finDraft.consumption = Math.floor(cashNow);
        }
      }
      render();
    }
  } else if (action === 'fin-commit') {
    const pid = btn.dataset.pid;
    const p = ui.match.players[pid];
    const ct = p.finance.pendingPhase === 'pre_r1' ? 0 : Number(ui.finDraft.consumption ?? 0);
    if (isRemoteBattle()) {
      remoteClient.send({ type: 'finance_commit', consumption: ct });
      ui.finDraft.consumption = null;
    } else {
      const res = commitFinanceStep(ui.match, pid, ct);
      if (!res.ok) {
        showToast(res.error);
      } else {
        ui.finDraft.consumption = null;
        autoRunAIFinanceAndRoundStart();
        sfx.reveal();
      }
      render();
    }
  } else if (action === 'choose-otherworld-domain') {
    const pid = btn.dataset.pid;
    const domType = btn.dataset.domain;
    if (isRemoteBattle()) {
      remoteClient.send({ type: 'choose_otherworld_domain', domainType: domType });
    } else {
      chooseOtherworldDomain(ui.match, pid, domType);
      for (const id of ['p1', 'p2']) {
        const pl = ui.match.players[id];
        if (pl.isAI && pl.trait === 'judgement' && pl.judgement.nextSlot === null) {
          const dec = aiDeclareNextJudgement(ui.match, id);
          declareNextJudgement(ui.match, id, dec.slot, dec.theme);
        }
      }
      sfx.victory();
      render();
    }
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
    const p = ui.match.players[pid];
    const order = ui.draftSlots[pid][slotIdx];
    const el = btn.dataset.el;
    const maxCh = getShieldMaxChoices(p);
    if (maxCh <= 1) {
      order.shieldElement = el;
      order.shieldElements = [el];
    } else {
      const cur = getOrderShieldElements(order);
      if (cur.includes(el)) {
        if (cur.length > 1) {
          order.shieldElements = cur.filter((x) => x !== el);
        }
      } else if (cur.length < maxCh) {
        order.shieldElements = [...cur, el];
      } else {
        order.shieldElements = [...cur.slice(1), el];
      }
      order.shieldElement = order.shieldElements[0] || 'fire';
    }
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
      else if (p.trait === 'dream') {
        p.dream.sleepiness += 6;
      } else if (p.trait === 'otherworld') {
        p.otherworld.mirror = Math.min(20, p.otherworld.mirror + 3);
        p.otherworld.rule = Math.min(20, p.otherworld.rule + 3);
        p.otherworld.endless = Math.min(20, p.otherworld.endless + 3);
      } else if (p.trait === 'finance') {
        p.finance.cash += 20;
        p.finance.utility += 15;
        p.finance.fireActive = true;
      } else if (p.trait === 'magic') {
        p.magic.unlockedSlash = true;
        p.magic.unlockedFire = true;
        p.magic.unlockedDodge = true;
      } else if (p.trait === 'virtue_sin') {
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
  else if (k === 'p1-finance-n') {
    ui.p1FinanceN = Math.max(20, Math.min(40, Number(e.target.value) || 28));
    render();
  } else if (k === 'p2-finance-n') {
    ui.p2FinanceN = Math.max(20, Math.min(40, Number(e.target.value) || 28));
    render();
  } else if (k === 'remote-finance-n') {
    ui.remote.financeN = Math.max(20, Math.min(40, Number(e.target.value) || 28));
    remoteClient.send({ type: 'update_setup', financeN: ui.remote.financeN });
    render();
  } else if (k === 'fin-consume') {
    ui.finDraft.consumption = Number(e.target.value) || 0;
    render();
  }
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
