import { CARDS, DREAM_SHOP_ITEMS, MOON_PHASES } from '../data/cards.js';
import { cleanNum, drawCards, fmtNum, genUid, rollMoonRound } from './state.js';
import { openDemonGate, resolveSlot, triggerChaosTimeDesyncIfNeeded } from './resolver.js';

export function startNewRound(match) {
  if (match.phase === 'finished') return;
  match.round += 1;
  match.currentSlotIndex = 0;
  match.slotReports = [];
  match.placements = { p1: null, p2: null };

  const roundLogs = [];

  for (const pid of ['p1', 'p2']) {
    const p = match.players[pid];
    // Reset per-round flags
    p.chronos.attackFruitUsedRound = false;
    p.chronos.defenseFruitUsedRound = false;
    p.virtueSin.saintRoundDR = false;
    p.dream.shopHand = [];
    p.dream.shopBoughtCounts = {};
    p.dream.hideSlot = null;
    if (p.virtueSin.boneDragonLockRound && p.virtueSin.boneDragonLockRound < match.round) {
      p.virtueSin.boneDragonLockRound = null;
    }

    // 月華一: Roll Day/Night and 5 moon phases
    if (p.trait === 'moon') {
      rollMoonRound(p, match.rng);
      if (p.moon.isNight) {
        const list = p.moon.phases.map((ph, i) => `#${i + 1}${MOON_PHASES[ph].short}`).join(' ');
        roundLogs.push({ kind: 'moon', text: `${p.name} 第 ${match.round} 輪進入【夜幕】：${list}` });
      } else {
        roundLogs.push({ kind: 'moon', text: `${p.name} 第 ${match.round} 輪抽到【白晝】（無月相、無蓄能）` });
      }
    }

    // 審判一: Activate previously declared nextSlot / nextTheme for Round 2+
    if (p.trait === 'judgement') {
      if (match.round >= 2 && p.judgement.nextSlot !== null) {
        p.judgement.currentSlot = p.judgement.nextSlot;
        p.judgement.currentTheme = p.judgement.nextTheme;
        p.judgement.nextSlot = null;
        p.judgement.nextTheme = null;
        p.judgement.derivedHand = [
          { uid: genUid('judge'), cardId: 'judge_guilty', mansionMark: null, vsMark: null, causeMark: null },
          { uid: genUid('judge'), cardId: 'judge_innocent', mansionMark: null, vsMark: null, causeMark: null },
          { uid: genUid('judge'), cardId: 'judge_abstain', mansionMark: null, vsMark: null, causeMark: null },
        ];
        roundLogs.push({
          kind: 'judgement',
          text: `${p.name} 公開本輪審判格：第 ${p.judgement.currentSlot + 1} 格（主題隱藏），獲得 3 張審判牌`,
        });
      } else {
        p.judgement.currentSlot = null;
        p.judgement.currentTheme = null;
        p.judgement.derivedHand = [];
      }
    }

    // Draw 10 open hand cards
    p.hand = [];
    drawCards(p, 10, match.rng);
  }

  match.roundStartLogs = roundLogs;

  // Check if any player needs to declare NEXT round's judgement domain (審判一)
  const needsJudgementDeclare = ['p1', 'p2'].some(
    (pid) => match.players[pid].trait === 'judgement' && match.players[pid].judgement.nextSlot === null
  );
  match.phase = needsJudgementDeclare ? 'declare_judgement' : 'placement';
}

export function declareNextJudgement(match, pid, slotIndex, theme) {
  const p = match.players[pid];
  if (p.trait !== 'judgement') return false;
  if (slotIndex < 0 || slotIndex > 4) return false;
  if (theme !== 'forbid_attack' && theme !== 'forbid_heal') return false;
  p.judgement.nextSlot = slotIndex;
  p.judgement.nextTheme = theme;

  const stillNeeds = ['p1', 'p2'].some(
    (id) => match.players[id].trait === 'judgement' && match.players[id].judgement.nextSlot === null
  );
  if (!stillNeeds && match.phase === 'declare_judgement') {
    match.phase = 'placement';
  }
  return true;
}

export function validatePlacement(match, pid, slotOrders) {
  const p = match.players[pid];
  if (!Array.isArray(slotOrders) || slotOrders.length !== 5) {
    return { valid: false, error: '必須排滿 5 個行動格' };
  }
  const usedUids = new Set();
  let attackFruitCount = 0;
  let defenseFruitCount = 0;

  for (let i = 0; i < 5; i++) {
    const o = slotOrders[i];
    if (!o || !o.card) return { valid: false, error: `第 ${i + 1} 格尚未配置卡牌` };
    if (usedUids.has(o.card.uid)) return { valid: false, error: '同一張卡牌不可重複配置' };
    usedUids.add(o.card.uid);

    // 審判一 judgement slot check
    const isJudgeSlot = p.trait === 'judgement' && p.judgement.currentSlot === i;
    const isJudgeCard = CARDS[o.card.cardId]?.category === 'judgement';
    if (isJudgeSlot && !isJudgeCard) {
      return { valid: false, error: `第 ${i + 1} 格為審判格，只能配置審判牌（有罪／無罪／不予評價）` };
    }
    if (!isJudgeSlot && isJudgeCard) {
      return { valid: false, error: `審判牌只能配置於指定的審判格` };
    }

    // 夢貘一 《夢，該醒了》 Slot 5 ONLY check
    if (o.card.cardId === 'dream_wake' && i !== 4) {
      return { valid: false, error: '《夢，該醒了》僅能配置於第 5 格（本輪最後一個行動）' };
    }

    if (o.attackFruit) {
      attackFruitCount += 1;
      if (attackFruitCount > 1) return { valid: false, error: '每輪至多施放 1 次《攻擊．果》' };
      if (!Number.isInteger(o.attackFruit.amount) || o.attackFruit.amount < 1) {
        return { valid: false, error: '《攻擊．果》宣告傷害必須為 ≥ 1 的正整數' };
      }
    }
    if (o.defenseFruit) {
      defenseFruitCount += 1;
      if (defenseFruitCount > 1) return { valid: false, error: '每輪至多施放 1 次《防禦．果》' };
    }
  }
  return { valid: true };
}

export function buyDreamShopCard(match, pid, cardId, hideSlot = null) {
  if (!match || match.phase !== 'placement') {
    return { ok: false, error: '僅能於出牌階段購買商店卡牌' };
  }
  if (match.placements[pid]) {
    return { ok: false, error: '已鎖定排陣，無法再購買商店卡牌' };
  }
  const p = match.players[pid];
  if (!p || p.trait !== 'dream' || p.dream.stage !== 'deep_sleep' || p.dream.branch !== 'wish') {
    return { ok: false, error: '僅處於【深度休眠．心想事成】時可開啟《夢裡什麼都有商店》' };
  }
  const item = DREAM_SHOP_ITEMS.find((it) => it.cardId === cardId);
  if (!item) {
    return { ok: false, error: '未知的商店衍生卡牌' };
  }
  const bought = p.dream.shopBoughtCounts[cardId] || 0;
  if (bought >= item.maxPerRound) {
    return { ok: false, error: `《${CARDS[cardId].name}》本輪已達限購次數（${item.maxPerRound} 次）` };
  }
  if (p.dream.sleepiness < item.price) {
    return { ok: false, error: `【睡意】不足（需要 ${item.price} 層，目前 ${p.dream.sleepiness} 層）` };
  }

  if (cardId === 'dream_hide') {
    const slotNum = Number(hideSlot);
    if (!Number.isInteger(slotNum) || slotNum < 0 || slotNum > 4) {
      return { ok: false, error: '請先選定《你猜我在哪》的秘密躲藏格位（第 1～5 格）' };
    }
    p.dream.sleepiness -= item.price;
    p.dream.shopBoughtCounts[cardId] = bought + 1;
    p.dream.hideSlot = slotNum;
    const msg = `${p.name} 於商店耗 ${item.price}【睡意】購買《你猜我在哪》（躲藏格位秘密鎖定，持續至本輪結束）`;
    if (match.roundStartLogs) match.roundStartLogs.push({ kind: 'dream', text: msg });
    return { ok: true, message: msg };
  }

  p.dream.sleepiness -= item.price;
  p.dream.shopBoughtCounts[cardId] = bought + 1;
  const derivedCard = {
    uid: genUid('dream'),
    cardId,
    mansionMark: null,
    vsMark: null,
    causeMark: null,
    dreamWalk: false,
  };
  p.dream.shopHand.push(derivedCard);
  const msg = `${p.name} 於商店耗 ${item.price}【睡意】購買《${CARDS[cardId].name}》（已公開加入本輪手牌）`;
  if (match.roundStartLogs) match.roundStartLogs.push({ kind: 'dream', text: msg });
  return { ok: true, card: derivedCard, message: msg };
}

export function submitPlacement(match, pid, slotOrders) {
  const check = validatePlacement(match, pid, slotOrders);
  if (!check.valid) return check;
  match.placements[pid] = slotOrders;

  // CRITICAL: Do NOT remove placed cards from p.hand (or p.dream.shopHand) until BOTH players have locked in!
  // Otherwise the opponent can see which cards remain and deduce the 5 hidden slots!
  if (match.placements.p1 && match.placements.p2) {
    for (const id of ['p1', 'p2']) {
      const p = match.players[id];
      const placedUids = new Set(match.placements[id].map((o) => o.card.uid));
      p.hand = p.hand.filter((c) => !placedUids.has(c.uid));
      p.dream.shopHand = p.dream.shopHand.filter((c) => !placedUids.has(c.uid));
      p.judgement.derivedHand = []; // unused derived judgement cards removed from game
    }
    match.phase = 'resolving';
    match.currentSlotIndex = 0;

    // 夢貘一 【邏輯崩壞】 30% Time Desync triggers AFTER both lock in, BEFORE Slot 1 resolves!
    triggerChaosTimeDesyncIfNeeded(match);
  }
  return { valid: true };
}

export function stepResolveNextSlot(match) {
  if (match.phase !== 'resolving') return null;
  if (match.currentSlotIndex >= 5) {
    finalizeRound(match);
    return null;
  }
  const report = resolveSlot(match, match.currentSlotIndex);
  match.slotReports.push(report);
  match.currentSlotIndex += 1;

  if (match.phase !== 'finished' && match.currentSlotIndex >= 5) {
    finalizeRound(match);
  }
  return report;
}

export function resolveAllRemainingSlots(match) {
  const reports = [];
  while (match.phase === 'resolving' && match.currentSlotIndex < 5) {
    const r = stepResolveNextSlot(match);
    if (r) reports.push(r);
  }
  return reports;
}

export function finalizeRound(match) {
  if (match.phase === 'finished') return;
  const lastReportLogs =
    match.slotReports.length > 0 ? match.slotReports[match.slotReports.length - 1].logs : match.roundStartLogs || [];

  for (const pid of ['p1', 'p2']) {
    const p = match.players[pid];
    const opp = match.players[pid === 'p1' ? 'p2' : 'p1'];
    // Remaining unplayed hand cards move to discard
    if (p.hand.length > 0) {
      p.discard.push(...p.hand);
      p.hand = [];
    }
    p.judgement.derivedHand = [];

    // 夢貘一: Destroy unused shop cards (NOT discarded) & refund ceil(50% price) sleepiness!
    if (p.dream.shopHand.length > 0) {
      let refund = 0;
      const names = [];
      for (const sc of p.dream.shopHand) {
        const it = DREAM_SHOP_ITEMS.find((x) => x.cardId === sc.cardId);
        if (it && it.refund50 > 0) refund += it.refund50;
        names.push(CARDS[sc.cardId]?.name || sc.cardId);
      }
      p.dream.shopHand = [];
      if (refund > 0) {
        p.dream.sleepiness += refund;
      }
      lastReportLogs.push({
        kind: 'dream',
        text: `${p.name} 輪末銷毀未使用商店牌（${names.join('、')}），返還 +${refund}【睡意】（現 ${p.dream.sleepiness} 層）`,
      });
    }
    p.dream.hideSlot = null;
    p.dream.shopBoughtCounts = {};

    // 夢貘一 【心想事成】 0-sleepiness round-end penalty exit!
    if (
      p.trait === 'dream' &&
      p.dream.stage === 'deep_sleep' &&
      p.dream.branch === 'wish' &&
      p.dream.sleepiness <= 0
    ) {
      p.dream.stage = 'awake';
      p.dream.branch = null;
      p.dream.sleepiness = 0;
      const clearedDist = opp.dream.disturb;
      opp.dream.disturb = 0;
      p.dream.drowsyTurns = 3;
      lastReportLogs.push({
        kind: 'dream',
        text: `${p.name}【心想事成】輪末【睡意】歸零，觸發 0 層懲罰退場！退出【深度休眠】（不發動《起床氣》、清空 ${opp.name} ${clearedDist} 層【擾夢】、承受滿額 3 行動【睡意朦朧】）`,
      });
    }
  }

  match.history.push({
    round: match.round,
    reports: match.slotReports.slice(),
  });

  // Round 60 Tiebreaker
  if (match.round >= match.maxRounds) {
    const p1 = match.players.p1;
    const p2 = match.players.p2;
    const s1 = cleanNum(p1.hp + p1.chronos.soulBar);
    const s2 = cleanNum(p2.hp + p2.chronos.soulBar);
    match.phase = 'finished';
    if (s1 > s2) {
      match.winner = 'p1';
      match.winReason = `打滿 60 輪結算：${p1.name}（${fmtNum(s1)}）高於 ${p2.name}（${fmtNum(s2)}），${p1.name} 獲勝！`;
    } else if (s2 > s1) {
      match.winner = 'p2';
      match.winReason = `打滿 60 輪結算：${p2.name}（${fmtNum(s2)}）高於 ${p1.name}（${fmtNum(s1)}），${p2.name} 獲勝！`;
    } else {
      match.winner = 'draw';
      match.winReason = `打滿 60 輪結算：雙方分數皆為 ${fmtNum(s1)}，判定平手！`;
    }
    return;
  }

  match.phase = 'round_end';
}

export function triggerDemonGateAction(match, pid) {
  const p = match.players[pid];
  const logs = [];
  const ok = openDemonGate(p, match.rng, logs);
  return { ok, logs };
}
