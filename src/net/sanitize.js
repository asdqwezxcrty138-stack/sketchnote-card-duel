// Shared per-player view sanitizer & slot validator used by both Node WS server and Firebase Host
import { getShieldMaxChoices } from '../engine/state.js';

export function sanitizePlayerForViewer(player, isSelf, viewerMatch) {
  // Defense-in-depth: during Phase 2 placement, NEVER let opponent see a shrunk 5-card hand
  let visibleHand = player.hand;
  let visibleShopHand = player.dream?.shopHand || [];
  if (!isSelf && viewerMatch.phase === 'placement') {
    const locked = viewerMatch.placements?.[player.id];
    if (Array.isArray(locked) && locked.length > 0) {
      const byUid = new Map(player.hand.map((c) => [c.uid, c]));
      const shopByUid = new Map(visibleShopHand.map((c) => [c.uid, c]));
      let restoredAny = false;
      let restoredShopAny = false;
      for (const o of locked) {
        if (!o?.card) continue;
        if (o.card.cardId.startsWith('dream_')) {
          if (!shopByUid.has(o.card.uid)) {
            shopByUid.set(o.card.uid, o.card);
            restoredShopAny = true;
          }
        } else if (!o.card.cardId.startsWith('judge_') && !byUid.has(o.card.uid)) {
          byUid.set(o.card.uid, o.card);
          restoredAny = true;
        }
      }
      if (restoredAny) {
        visibleHand = Array.from(byUid.values()).sort((a, b) => a.uid.localeCompare(b.uid));
      }
      if (restoredShopAny) {
        visibleShopHand = Array.from(shopByUid.values()).sort((a, b) => a.uid.localeCompare(b.uid));
      }
    }
  }

  // 魔術一 STRICT PRIVACY: NEVER leak 【謎底】 hidden card's real cardId to opponent!
  if (!isSelf && player.trait === 'magic') {
    visibleHand = visibleHand.map((c) =>
      c.mystery
        ? {
            uid: c.uid,
            cardId: '__hidden_mystery__',
            mystery: true,
            masked: true,
            polluted: Boolean(c.polluted),
          }
        : c
    );
  }

  const clone = {
    id: player.id,
    name: player.name,
    isAI: false,
    trait: player.trait,
    deckList: player.deckList || {}, // Complete initial 60-card config ONLY (never remaining undrawn cards!)
    hp: player.hp,
    baseMaxHp: player.baseMaxHp,
    maxHp: player.maxHp,
    deck: new Array(player.deck.length).fill(null), // STRICTLY hide remaining undrawn deck cards & order
    hand: visibleHand, // 10-card hand is ALWAYS OPEN/PUBLIC per rules (except 魔術一 【謎底】 hidden cards!)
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
    otherworld: player.otherworld || null,
    finance: player.finance || null,
    magic: player.magic
      ? {
          ...player.magic,
          // Hide which slot is chosen while still in magic_expose!
          chosenSlotIdx: isSelf || viewerMatch.phase !== 'magic_expose' ? player.magic.chosenSlotIdx : null,
        }
      : null,
    dream: player.dream
      ? {
          stage: player.dream.stage,
          branch: player.dream.branch,
          sleepiness: player.dream.sleepiness,
          remnant: player.dream.remnant,
          drowsyTurns: player.dream.drowsyTurns,
          nextEnemyAtkMinus2: player.dream.nextEnemyAtkMinus2,
          shopHand: visibleShopHand, // Purchased shop card types are PUBLIC per v1.2 rules
          shopBoughtCounts: player.dream.shopBoughtCounts || {},
          hideSlot: isSelf ? player.dream.hideSlot : null, // STRICTLY hidden from opponent!
          hideActive: player.dream.hideSlot !== null,
          disturb: player.dream.disturb,
          radiations: player.dream.radiations || [],
          dazeTurns: player.dream.dazeTurns || 0,
        }
      : null,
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

export function sanitizeMatchForViewer(match, viewerPid) {
  if (!match) return null;
  const oppPid = viewerPid === 'p1' ? 'p2' : 'p1';
  const revealBoth =
    match.phase === 'magic_expose' ||
    match.phase === 'magic_choice' ||
    match.phase === 'resolving' ||
    match.phase === 'round_end' ||
    match.phase === 'finished';

  // During magic_expose (and magic_choice before resolved), mask opponent's mystery/disguise internals
  // so opponent sees ONLY the disguised face (【演藝】) and CANNOT deduce which slot is 【謎底】!
  let oppPlacementView = revealBoth ? match.placements[oppPid] : null;
  if (
    oppPlacementView &&
    match.players[oppPid]?.trait === 'magic' &&
    match.players[oppPid]?.magic?.performingRound &&
    (match.phase === 'magic_expose' || match.phase === 'magic_choice')
  ) {
    oppPlacementView = oppPlacementView.map((o) => {
      if (!o || !o.card) return o;
      const shownId = o.disguiseCardId || o.card.cardId;
      return {
        card: {
          uid: o.card.uid,
          cardId: shownId,
          polluted: Boolean(o.card.polluted),
          mystery: false, // STRICTLY hidden from opponent during 《揭露》!
        },
        magicExposed: Boolean(o.magicExposed),
        magicCaughtNullified: Boolean(o.magicCaughtNullified),
      };
    });
  }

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
    otherworldDomain: match.otherworldDomain || null,
    pendingOtherworldChoice: match.pendingOtherworldChoice || null,
    nextRoundReady: match.nextRoundReady || { p1: false, p2: false },
    players: {
      p1: sanitizePlayerForViewer(match.players.p1, viewerPid === 'p1', match),
      p2: sanitizePlayerForViewer(match.players.p2, viewerPid === 'p2', match),
    },
    placements: {
      [viewerPid]: match.placements[viewerPid],
      [oppPid]: oppPlacementView,
    },
    lockedStatus: {
      p1: Boolean(match.placements.p1),
      p2: Boolean(match.placements.p2),
    },
  };
}

export function sanitizeClientSlotOrders(match, pid, rawSlots) {
  if (!Array.isArray(rawSlots) || rawSlots.length !== 5) return null;
  const p = match.players[pid];
  const validCards = new Map();
  for (const c of p.hand) validCards.set(c.uid, c);
  for (const c of p.judgement.derivedHand) validCards.set(c.uid, c);
  for (const c of p.dream?.shopHand || []) validCards.set(c.uid, c);

  const clean = [];
  for (let i = 0; i < 5; i++) {
    const raw = rawSlots[i];
    if (!raw || !raw.cardUid) return null;
    const realCard = validCards.get(raw.cardUid);
    if (!realCard) return null;

    const order = { card: realCard };
    if (realCard.cardId === 'element_shield') {
      const maxCh = getShieldMaxChoices(p);
      if (Array.isArray(raw.shieldElements) && raw.shieldElements.length > 0) {
        const uniq = Array.from(new Set(raw.shieldElements.filter(Boolean))).slice(0, maxCh);
        order.shieldElements = uniq;
        order.shieldElement = uniq[0] || 'fire';
      } else {
        order.shieldElement = raw.shieldElement || 'fire';
        order.shieldElements = [order.shieldElement];
      }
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
    if (raw.magicPerform) order.magicPerform = true;
    if (raw.disguiseCardId) {
      order.disguiseCardId = raw.disguiseCardId;
      if (raw.disguiseShieldElement) order.disguiseShieldElement = raw.disguiseShieldElement;
    }
    clean.push(order);
  }
  return clean;
}
