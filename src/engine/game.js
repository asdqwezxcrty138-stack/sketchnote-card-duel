import { CARDS, DREAM_SHOP_ITEMS, MOON_PHASES } from '../data/cards.js';
import { cleanNum, drawCards, fmtNum, genUid, rollMoonRound, shuffleInPlace } from './state.js';
import {
  applyFinanceOperation,
  runFinanceAutoStepsABC,
  settleFinanceRoundCommit,
} from './finance.js';
import {
  activateOtherworldDomain,
  getOtherworldDomainCandidates,
  openDemonGate,
  resolveMagicRoundEndEffects,
  resolveSlot,
  triggerChaosTimeDesyncIfNeeded,
} from './resolver.js';

export function startNewRound(match) {
  if (match.phase === 'finished') return;

  // 金融一 v1.1: Pre-R1 Initial Investing Phase BEFORE Round 1 card draw!
  if (match.round === 0 && !match.financePreR1Done) {
    const finPids = ['p1', 'p2'].filter((pid) => match.players[pid].trait === 'finance');
    if (finPids.length > 0) {
      match.financePreR1Done = true;
      match.roundStartLogs = [
        {
          kind: 'finance',
          text: '開局前初始理財（Pre-R1）：《金融一》玩家可先配置開局專用投資金 $20（定存／債券／股票或貸款），完成後再抽第 1 輪手牌。',
        },
      ];
      for (const pid of finPids) {
        match.players[pid].finance.pendingPhase = 'pre_r1';
      }
      match.phase = 'finance_pre_r1';
      return;
    }
  }

  match.round += 1;
  match.currentSlotIndex = 0;
  match.slotReports = [];
  match.placements = { p1: null, p2: null };
  match.owRoundTracker = {
    p1: { pollutedPlayed: 0, playedDeckCards: [] },
    p2: { pollutedPlayed: 0, playedDeckCards: [] },
  };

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
    if (p.finance) {
      p.finance.workPlayedRound = 0;
      p.finance.leisurePlayedRound = 0;
      p.finance.sideHustleRound = 0;
      p.finance.passiveIncomeRound = 0;
      p.finance.loanDefaultedRound = false;
      p.finance.bondBoughtRound = {};
      p.finance.pendingPhase = null;
      p.finance.stepAutoSettled = false;
    }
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

    // Draw up to hand cap (10 normally; 魔術一 is 10 - 【挫敗】, min 6) preserving enemy retained 【汙染】 cards!
    const handCap = p.trait === 'magic' ? Math.max(6, 10 - (p.magic?.setback || 0)) : 10;
    const needDraw = Math.max(0, handCap - p.hand.length);
    if (needDraw > 0) {
      drawCards(p, needDraw, match.rng);
    }

    // 魔術一 Stage A: Reset per-round magic flags & randomly assign up to 2 unsealed 【謎底】 hidden cards!
    if (p.trait === 'magic') {
      const mg = p.magic;
      for (const c of p.hand) c.mystery = false;
      mg.hasPerformance = true;
      mg.performingRound = false;
      mg.exposedSlots = [];
      mg.exposeResolved = false;
      mg.caughtMystery = false;
      mg.choiceResolved = false;
      mg.chosenOption = null;
      mg.chosenSlotIdx = null;
      mg.scheduledSuccessShow = false;
      mg.physRewindActive = false;
      mg.elemRewindActive = false;
      mg.roundPhysDmgTaken = 0;
      mg.roundElemDmgTaken = 0;

      const eligible = p.hand.filter((c) => !mg.sealedTypes.includes(c.cardId));
      const pickedPool = [...eligible];
      shuffleInPlace(pickedPool, match.rng);
      const numMyst = Math.min(2, pickedPool.length);
      for (let i = 0; i < numMyst; i++) {
        pickedPool[i].mystery = true;
      }

      // Snapshot public open hand counts (non-mystery) for reference & AI deduction
      const openCounts = {};
      for (const c of p.hand) {
        if (!c.mystery) openCounts[c.cardId] = (openCounts[c.cardId] || 0) + 1;
      }
      mg.roundOpenHandCounts = openCounts;

      roundLogs.push({
        kind: 'magic',
        text: `${p.name} 抽牌完成（手牌 ${p.hand.length} 張，含 ${numMyst} 張不公開【謎底】暗牌，獲得 1 層【魔術表演】）`,
      });
    }
  }

  match.roundStartLogs = roundLogs;

  // 異界一 v1.1: Check Condition 2 (Desperate Lock from last round) first, then Condition 1 (Enemy 10-card full polluted hand)
  if (!match.otherworldDomain && !match.pendingOtherworldChoice) {
    for (const pid of ['p1', 'p2']) {
      const p = match.players[pid];
      if (p.trait === 'otherworld' && p.otherworld.pendingDesperateLock) {
        const cands = getOtherworldDomainCandidates(p);
        if (cands.length === 1) {
          activateOtherworldDomain(match, pid, cands[0], 'desperate');
          break;
        } else if (cands.length > 1) {
          match.pendingOtherworldChoice = { ownerPid: pid, trigger: 'desperate', candidates: cands };
          match.phase = 'choose_otherworld';
          return;
        }
      }
    }
  }
  if (!match.otherworldDomain && !match.pendingOtherworldChoice) {
    for (const pid of ['p1', 'p2']) {
      const p = match.players[pid];
      const opp = match.players[pid === 'p1' ? 'p2' : 'p1'];
      if (
        p.trait === 'otherworld' &&
        !p.otherworld.domainUsed &&
        opp.hand.length > 0 &&
        opp.hand.every((c) => c.polluted)
      ) {
        const cands = getOtherworldDomainCandidates(p);
        if (cands.length === 1) {
          activateOtherworldDomain(match, pid, cands[0], 'full_hand');
          break;
        } else if (cands.length > 1) {
          match.pendingOtherworldChoice = { ownerPid: pid, trigger: 'full_hand', candidates: cands };
          match.phase = 'choose_otherworld';
          return;
        }
      }
    }
  }

  // Check if any player needs to declare NEXT round's judgement domain (審判一)
  const needsJudgementDeclare = ['p1', 'p2'].some(
    (pid) => match.players[pid].trait === 'judgement' && match.players[pid].judgement.nextSlot === null
  );
  match.phase = needsJudgementDeclare ? 'declare_judgement' : 'placement';
}

export function chooseOtherworldDomain(match, pid, domainType) {
  const pending = match.pendingOtherworldChoice;
  if (!pending || pending.ownerPid !== pid) return false;
  if (!pending.candidates.includes(domainType)) return false;
  activateOtherworldDomain(match, pid, domainType, pending.trigger);
  const needsJudgementDeclare = ['p1', 'p2'].some(
    (id) => match.players[id].trait === 'judgement' && match.players[id].judgement.nextSlot === null
  );
  match.phase = needsJudgementDeclare ? 'declare_judgement' : 'placement';
  return true;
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

  // 魔術一 Stage B & C validation
  if (p.trait === 'magic') {
    const wantsPerform = slotOrders.some((o) => o.magicPerform);
    const mysteryCount = slotOrders.filter((o) => o.card.mystery).length;
    const disguiseSlots = slotOrders.filter((o) => o.disguiseCardId);
    if (wantsPerform && mysteryCount === 0) {
      return { valid: false, error: '欲消耗【魔術表演】開演，排入的 5 張牌中須至少包含 1 張【謎底】牌' };
    }
    if (disguiseSlots.length > 1) {
      return { valid: false, error: '【現場演出】每輪僅 1 層，至多只能對 1 張【謎底】牌進行變形偽裝' };
    }
    for (const ds of disguiseSlots) {
      if (!wantsPerform) {
        return { valid: false, error: '僅於開演（消耗【魔術表演】）時可使用【現場演出】偽裝' };
      }
      if (!ds.card.mystery) {
        return { valid: false, error: '【現場演出】僅能對帶有【謎底】標記的牌進行偽裝' };
      }
      if (!p.deckList?.[ds.disguiseCardId] || !CARDS[ds.disguiseCardId]?.isBase) {
        return { valid: false, error: '【現場演出】只能偽裝為初始 60 張牌庫中實際攜帶的基礎卡牌種類' };
      }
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
    let anyMagicPerforming = false;
    for (const id of ['p1', 'p2']) {
      const p = match.players[id];
      const placedUids = new Set(match.placements[id].map((o) => o.card.uid));
      p.hand = p.hand.filter((c) => !placedUids.has(c.uid));
      p.dream.shopHand = p.dream.shopHand.filter((c) => !placedUids.has(c.uid));
      p.judgement.derivedHand = []; // unused derived judgement cards removed from game

      if (p.trait === 'magic') {
        const wantsPerform =
          p.magic.hasPerformance &&
          match.placements[id].some((o) => o.magicPerform) &&
          match.placements[id].some((o) => o.card.mystery);
        if (wantsPerform) {
          anyMagicPerforming = true;
          p.magic.performingRound = true;
          p.magic.hasPerformance = false;
          p.magic.exposeResolved = false;
          p.magic.choiceResolved = false;
          if (match.roundStartLogs) {
            match.roundStartLogs.push({
              kind: 'magic',
              text: `${p.name} 消耗【魔術表演】正式開演！5 格附【演藝】公開，對手獲得 2 張《揭露》進行推理推敲！`,
            });
          }
        }
      }
    }

    if (anyMagicPerforming) {
      match.phase = 'magic_expose';
      match.currentSlotIndex = 0;
    } else {
      match.phase = 'resolving';
      match.currentSlotIndex = 0;
      // 夢貘一 【邏輯崩壞】 30% Time Desync triggers AFTER both lock in, BEFORE Slot 1 resolves!
      triggerChaosTimeDesyncIfNeeded(match);
    }
  }
  return { valid: true };
}

export function submitMagicExpose(match, exposerPid, targetSlotIndices) {
  if (!match || match.phase !== 'magic_expose') {
    return { ok: false, error: '目前不在《揭露》檢定階段' };
  }
  const targetPid = exposerPid === 'p1' ? 'p2' : 'p1';
  const exposer = match.players[exposerPid];
  const target = match.players[targetPid];
  if (!target || target.trait !== 'magic' || !target.magic.performingRound || target.magic.exposeResolved) {
    return { ok: false, error: '目前無須對對手執行《揭露》' };
  }
  const uniq = Array.from(new Set((targetSlotIndices || []).map(Number))).filter(
    (n) => Number.isInteger(n) && n >= 0 && n <= 4
  );
  if (uniq.length !== 2) {
    return { ok: false, error: '必須選擇兩張不同的【演藝】行動格貼上【破綻】' };
  }

  target.magic.exposedSlots = uniq.sort((a, b) => a - b);
  target.magic.exposeResolved = true;
  const targetSlots = match.placements[targetPid];
  for (const idx of target.magic.exposedSlots) {
    targetSlots[idx].magicExposed = true;
  }

  const caughtIndices = target.magic.exposedSlots.filter((idx) => targetSlots[idx]?.card?.mystery);
  const logs = match.roundStartLogs || (match.roundStartLogs = []);

  if (caughtIndices.length > 0) {
    target.magic.caughtMystery = true;
    target.magic.choiceResolved = true;
    for (const idx of caughtIndices) {
      targetSlots[idx].magicCaughtNullified = true;
    }
    target.magic.setback = Math.min(4, target.magic.setback + 1);
    logs.push({
      kind: 'magic',
      text: `🔍 識破成功！${exposer.name} 的《揭露》（第 ${target.magic.exposedSlots.map((i) => i + 1).join('、')} 格）命中 ${target.name} 第 ${caughtIndices.map((i) => i + 1).join('、')} 格【謎底】！該格完全無效化，${target.name} 獲得 +1【挫敗】（共 ${target.magic.setback} 層，下輪手牌上限 ${10 - target.magic.setback} 張）！`,
    });
  } else {
    target.magic.caughtMystery = false;
    target.magic.choiceResolved = false;
    logs.push({
      kind: 'magic',
      text: `🎭 識破失敗！${exposer.name} 的 2 張《揭露》（第 ${target.magic.exposedSlots.map((i) => i + 1).join('、')} 格）全部落空！等待 ${target.name} 選擇「選項 1（戲法成真）」或「選項 2（揭開謎底）」…`,
    });
  }

  const anyUnexposed = ['p1', 'p2'].some(
    (id) => match.players[id].trait === 'magic' && match.players[id].magic.performingRound && !match.players[id].magic.exposeResolved
  );
  if (!anyUnexposed) {
    const anyNeedChoice = ['p1', 'p2'].some(
      (id) => match.players[id].trait === 'magic' && match.players[id].magic.performingRound && !match.players[id].magic.choiceResolved
    );
    if (anyNeedChoice) {
      match.phase = 'magic_choice';
    } else {
      match.phase = 'resolving';
      match.currentSlotIndex = 0;
      triggerChaosTimeDesyncIfNeeded(match);
    }
  }
  return { ok: true, caught: caughtIndices.length > 0 };
}

export function submitMagicChoice(match, magicPid, option, preferredSlotIdx = null) {
  if (!match || match.phase !== 'magic_choice') {
    return { ok: false, error: '目前不在魔術選項決斷階段' };
  }
  const p = match.players[magicPid];
  if (!p || p.trait !== 'magic' || !p.magic.performingRound || p.magic.caughtMystery || p.magic.choiceResolved) {
    return { ok: false, error: '目前無須宣告魔術選項' };
  }
  const opt = Number(option);
  if (opt !== 1 && opt !== 2) return { ok: false, error: '無效的選項（須為 1 或 2）' };

  const slots = match.placements[magicPid];
  let targetIdx = null;
  if (preferredSlotIdx !== null && slots[preferredSlotIdx]?.card?.mystery) {
    targetIdx = Number(preferredSlotIdx);
  } else {
    targetIdx = slots.findIndex((o) => o.card.mystery && o.disguiseCardId);
    if (targetIdx === -1) targetIdx = slots.findIndex((o) => o.card.mystery);
  }
  if (targetIdx === -1) return { ok: false, error: '找不到對應的【謎底】格' };

  const targetOrder = slots[targetIdx];
  p.magic.chosenOption = opt;
  p.magic.chosenSlotIdx = targetIdx;
  p.magic.choiceResolved = true;
  p.magic.scheduledSuccessShow = true;

  const logs = match.roundStartLogs || (match.roundStartLogs = []);
  if (opt === 1) {
    targetOrder.magicMode = 'disguise';
    const shownName = CARDS[targetOrder.disguiseCardId || targetOrder.card.cardId]?.name || '';
    logs.push({
      kind: 'magic',
      text: `✨ ${p.name} 宣告「選項 1（戲法成真）」：第 ${targetIdx + 1} 格正式依《${shownName}》結算（不封鎖原卡謎底資格），並預約第 5 格結束後發動《成功演出》！`,
    });
  } else {
    targetOrder.magicMode = 'mystery_skill';
    const origId = targetOrder.card.cardId;
    if (!p.magic.sealedTypes.includes(origId)) {
      p.magic.sealedTypes.push(origId);
    }
    logs.push({
      kind: 'magic',
      text: `🎩 ${p.name} 宣告「選項 2（揭開謎底）」：第 ${targetIdx + 1} 格撤除偽裝，還原發動《${CARDS[origId].name}．謎底》強化並永久封鎖《${CARDS[origId].name}》謎底資格，同時預約第 5 格結束後發動《成功演出》！`,
    });
  }

  const anyNeedChoice = ['p1', 'p2'].some(
    (id) => match.players[id].trait === 'magic' && match.players[id].magic.performingRound && !match.players[id].magic.choiceResolved
  );
  if (!anyNeedChoice) {
    match.phase = 'resolving';
    match.currentSlotIndex = 0;
    triggerChaosTimeDesyncIfNeeded(match);
  }
  return { ok: true };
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

  // 魔術一 v1.0: After Slot 5 while both alive, resolve Rewind Heals + 《成功演出》 (8-dmg pierce & -1 setback) + death check!
  if (match.players.p1.trait === 'magic' || match.players.p2.trait === 'magic') {
    resolveMagicRoundEndEffects(match, lastReportLogs);
    if (match.phase === 'finished') return;
  }

  for (const pid of ['p1', 'p2']) {
    const p = match.players[pid];
    const opp = match.players[pid === 'p1' ? 'p2' : 'p1'];

    // 異界一 v1.1: Outside 【異界空間】, apply Pollution Transmission (3->1, 4->2, 5->3)
    if (!match.otherworldDomain && p.trait === 'otherworld' && match.owRoundTracker) {
      const playedPolluted = match.owRoundTracker[pid]?.pollutedPlayed || 0;
      const transmitCount = playedPolluted >= 5 ? 3 : playedPolluted === 4 ? 2 : playedPolluted === 3 ? 1 : 0;
      if (transmitCount > 0) {
        const oppPlayed = [...(match.owRoundTracker[opp.id]?.playedDeckCards || [])];
        shuffleInPlace(oppPlayed, match.rng);
        const targets = oppPlayed.slice(0, Math.min(transmitCount, oppPlayed.length));
        for (const tc of targets) {
          tc.polluted = true;
          tc.pollutedBy = pid;
        }
        if (targets.length > 0) {
          lastReportLogs.push({
            kind: 'otherworld',
            text: `${p.name} 本輪打出 ${playedPolluted} 張【汙染】牌，傳染使 ${opp.name} ${targets.length} 張打出牌附著【汙染】（${targets.map((c) => `《${CARDS[c.cardId]?.name || c.cardId}》`).join('、')}）`,
          });
        }
      }
    }

    // Remaining unplayed hand cards destination:
    if (p.hand.length > 0) {
      if (!match.otherworldDomain && p.trait === 'otherworld') {
        // 異界一: Unplayed hand cards get 【汙染】 and reshuffle straight back into deck!
        for (const c of p.hand) {
          if (!c.polluted) {
            c.polluted = true;
            c.pollutedBy = pid;
          }
        }
        p.deck.push(...p.hand);
        shuffleInPlace(p.deck, match.rng);
        lastReportLogs.push({
          kind: 'otherworld',
          text: `${p.name} 未打出的 ${p.hand.length} 張手牌全數附著【汙染】並重洗回牌庫（牌庫 ${p.deck.length} 張）`,
        });
        p.hand = [];
      } else if (!match.otherworldDomain) {
        // Enemy of 異界一: Unplayed 【汙染】 cards STAY in hand! Non-polluted go to discard.
        const retained = [];
        for (const c of p.hand) {
          if (c.polluted) {
            retained.push(c);
          } else {
            p.discard.push(c);
          }
        }
        if (retained.length > 0) {
          lastReportLogs.push({
            kind: 'otherworld',
            text: `${p.name} 未打出的 ${retained.length} 張【汙染】手牌滯留手牌中（下輪補抽至滿 10 張）`,
          });
        }
        p.hand = retained;
      } else {
        // Inside 【異界空間】: normal discard
        p.discard.push(...p.hand);
        p.hand = [];
      }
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

  // 金融一 v1.1: Run Steps A/B/C and enter Step D (finance_round_end) if any player is Finance & alive!
  const finPids = ['p1', 'p2'].filter((pid) => match.players[pid].trait === 'finance');
  if (finPids.length > 0) {
    for (const pid of finPids) {
      runFinanceAutoStepsABC(match, pid, lastReportLogs);
    }
    // Check if Step C loan default killed anyone!
    // Inside 【異界空間】, both players are immortal until Slot 10 Finale — skip round-end death settlement.
    if (!match.otherworldDomain) {
      const p1 = match.players.p1;
      const p2 = match.players.p2;
      const p1Dead = p1.maxHp <= 0 || (p1.hp <= 0 && p1.chronos.soulBar <= 0);
      const p2Dead = p2.maxHp <= 0 || (p2.hp <= 0 && p2.chronos.soulBar <= 0);
      if (p1Dead && p2Dead) {
        match.phase = 'finished';
        match.winner = 'draw';
        match.winReason = '雙方於輪末貸款清算同時陣亡，判定平手！';
        lastReportLogs.push({ kind: 'system', text: match.winReason });
        return;
      }
      if (p1Dead) {
        match.phase = 'finished';
        match.winner = 'p2';
        match.winReason = p1.finance?.loanDefaultedRound
          ? `${p1.name} 貸款違約生命值歸零，${p2.name} 獲得勝利！`
          : `${p1.name} 生命值歸零，${p2.name} 獲得勝利！`;
        lastReportLogs.push({ kind: 'system', text: match.winReason });
        return;
      }
      if (p2Dead) {
        match.phase = 'finished';
        match.winner = 'p1';
        match.winReason = p2.finance?.loanDefaultedRound
          ? `${p2.name} 貸款違約生命值歸零，${p1.name} 獲得勝利！`
          : `${p2.name} 生命值歸零，${p1.name} 獲得勝利！`;
        lastReportLogs.push({ kind: 'system', text: match.winReason });
        return;
      }
    }
    for (const pid of finPids) {
      match.players[pid].finance.pendingPhase = 'round_end';
    }
    match.phase = 'finance_round_end';
    return;
  }

  finishRoundOrTiebreaker(match);
}

function finishRoundOrTiebreaker(match) {
  if (match.phase === 'finished') return;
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

export function performFinanceOp(match, pid, op) {
  return applyFinanceOperation(match, pid, op);
}

export function commitFinanceStep(match, pid, consumptionAmount = 20) {
  const logs =
    match.slotReports.length > 0
      ? match.slotReports[match.slotReports.length - 1].logs
      : match.roundStartLogs || (match.roundStartLogs = []);
  const res = settleFinanceRoundCommit(match, pid, consumptionAmount, logs);
  if (!res.ok) return res;

  if (match.phase === 'finished') return res;

  const anyPending = ['p1', 'p2'].some((id) => match.players[id].finance?.pendingPhase !== null);
  if (!anyPending) {
    if (match.phase === 'finance_pre_r1') {
      startNewRound(match);
    } else if (match.phase === 'finance_round_end') {
      finishRoundOrTiebreaker(match);
    }
  }
  return res;
}

export function triggerDemonGateAction(match, pid) {
  const p = match.players[pid];
  const logs = [];
  const ok = openDemonGate(p, match.rng, logs);
  return { ok, logs };
}
