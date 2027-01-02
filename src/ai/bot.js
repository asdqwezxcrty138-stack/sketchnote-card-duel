import { CARDS, MANSION_BY_ID, PALACES, SHIELD_ELEMENTS } from '../data/cards.js';
import { getShieldMaxChoices } from '../engine/state.js';
import { getFinanceTotalLoanPrincipal } from '../engine/finance.js';
import {
  buyDreamShopCard,
  commitFinanceStep,
  performFinanceOp,
  submitMagicChoice,
  submitMagicExpose,
  triggerDemonGateAction,
} from '../engine/game.js';

export function aiRunMagicExpose(match, exposerPid) {
  if (!match || match.phase !== 'magic_expose') return false;
  const targetPid = exposerPid === 'p1' ? 'p2' : 'p1';
  const target = match.players[targetPid];
  if (!target || target.trait !== 'magic' || !target.magic.performingRound || target.magic.exposeResolved) {
    return false;
  }
  const rng = match.rng || Math.random;
  const slots = match.placements[targetPid] || [];
  const openCounts = target.magic.roundOpenHandCounts || {};

  // Deduce based ONLY on public flipped faces vs public open hand counts (zero cheating!)
  const displayed = slots.map((o) => o?.disguiseCardId || o?.card?.cardId);
  const shownCounts = {};
  for (const cid of displayed) shownCounts[cid] = (shownCounts[cid] || 0) + 1;

  const scoredSlots = [0, 1, 2, 3, 4].map((idx) => {
    const cid = displayed[idx];
    const openHave = openCounts[cid] || 0;
    const shown = shownCounts[cid] || 0;
    let suspicion = rng() * 0.5;
    if (openHave === 0) suspicion += 100; // 100% guaranteed hidden 【謎底】!
    else if (shown > openHave) suspicion += 20 + (shown - openHave) * 5; // Over-represented card MUST contain 【謎底】!
    return { idx, suspicion };
  });
  scoredSlots.sort((a, b) => b.suspicion - a.suspicion);
  const picks = [scoredSlots[0].idx, scoredSlots[1].idx];
  submitMagicExpose(match, exposerPid, picks);
  return true;
}

export function aiRunMagicChoice(match, magicPid) {
  if (!match || match.phase !== 'magic_choice') return false;
  const p = match.players[magicPid];
  if (!p || p.trait !== 'magic' || !p.magic.performingRound || p.magic.caughtMystery || p.magic.choiceResolved) {
    return false;
  }
  const slots = match.placements[magicPid] || [];
  let targetIdx = slots.findIndex((o) => o.card.mystery && o.disguiseCardId);
  if (targetIdx === -1) targetIdx = slots.findIndex((o) => o.card.mystery);
  if (targetIdx === -1) return false;

  const origId = slots[targetIdx].card.cardId;
  // Count how many base types in deckList are still unsealed
  const unsealedBaseTypes = Object.keys(p.deckList || {}).filter(
    (cid) => p.deckList[cid] > 0 && CARDS[cid]?.isBase && !p.magic.sealedTypes.includes(cid)
  );

  // Prefer Option 2 for high-value permanent unlocks (keep at least 1 anchor unsealed if possible!)
  let option = 1;
  const highPriorityUnlock = [
    'dodge',
    'fire_enchant',
    'basic_slash',
    'water_enchant',
    'lightning_enchant',
    'heal',
    'purify',
    'armor_break',
    'shackle',
  ];
  if (highPriorityUnlock.includes(origId) && unsealedBaseTypes.length >= 2) {
    option = 2;
  } else if ((origId === 'element_shield' || origId === 'guard') && p.hp <= 55 && unsealedBaseTypes.length >= 2) {
    option = 2;
  } else if (unsealedBaseTypes.length >= 3 && origId !== 'element_shield') {
    option = 2;
  }
  submitMagicChoice(match, magicPid, option, targetIdx);
  return true;
}

export function aiRunFinancePhase(match, pid) {
  const p = match.players[pid];
  if (!p || p.trait !== 'finance' || !p.finance?.pendingPhase) return false;
  const f = p.finance;
  const rng = match.rng || Math.random;

  if (f.pendingPhase === 'pre_r1') {
    if (f.investCash >= 20) {
      if (rng() < 0.55) {
        performFinanceOp(match, pid, { kind: 'buy_cd', term: 2, amount: 20 });
      } else {
        performFinanceOp(match, pid, { kind: 'buy_bond', tierId: 'bond_ig', amount: 20 });
      }
    }
    commitFinanceStep(match, pid, 0);
    return true;
  }

  if (f.pendingPhase === 'round_end') {
    // 1. Repay loans if affordable and keeps >= $20 for FC
    const loanD = getFinanceTotalLoanPrincipal(p);
    if (loanD > 0 && f.cash >= 20 + loanD) {
      performFinanceOp(match, pid, { kind: 'repay_loan', amount: loanD });
    }
    // 2. Invest any leftover dedicated investCash
    if (f.investCash >= 1) {
      if (!f.bankrupt && f.investCash <= 30) {
        performFinanceOp(match, pid, { kind: 'buy_bond', tierId: 'bond_ig', amount: f.investCash });
      } else {
        performFinanceOp(match, pid, { kind: 'buy_cd', term: 2, amount: f.investCash });
      }
    }
    // 3. If cash < $20 and owns shares, sell enough shares to cover FC = $20!
    if (f.cash < 20 && f.shares > 0) {
      const need = Math.min(f.shares, Math.ceil((20 - f.cash) / f.stockPrice));
      if (need > 0) performFinanceOp(match, pid, { kind: 'sell_stock', shares: need });
    }
    // 4. Reinvest surplus cash when building passive income toward FIRE
    if (f.cash >= 48 && !f.fireActive && f.passiveIncomeRound < 8) {
      const invAmt = Math.min(20, Math.floor(f.cash - 28));
      if (invAmt >= 10) {
        if (!f.bankrupt && rng() < 0.5) {
          performFinanceOp(match, pid, { kind: 'buy_bond', tierId: 'bond_ig', amount: invAmt });
        } else {
          performFinanceOp(match, pid, { kind: 'buy_cd', term: 2, amount: invAmt });
        }
      }
    }
    // 5. Choose optimal consumption Ct (cover $20 FC, scale up when wealthy)
    let ct = Math.min(f.cash, 20);
    if (f.cash >= 80) ct = 60;
    else if (f.cash >= 55) ct = 40;
    else if (f.cash >= 36) ct = 28;
    commitFinanceStep(match, pid, ct);
    return true;
  }
  return false;
}

export function aiChooseOtherworldDomain(match, pid) {
  const pending = match.pendingOtherworldChoice;
  if (!pending || pending.ownerPid !== pid) return null;
  const cands = pending.candidates || [];
  if (cands.includes('mirror')) return 'mirror';
  if (cands.includes('maze')) return 'maze';
  return cands[0] || 'mirror';
}

export function aiDeclareNextJudgement(match, pid) {
  const rng = match.rng || Math.random;
  const enemy = match.players[pid === 'p1' ? 'p2' : 'p1'];
  const slot = Math.floor(rng() * 5);
  // If enemy is hurt or has healing trait, mix forbid_heal (~35%), otherwise lean forbid_attack
  const healBias = enemy.hp < enemy.maxHp * 0.7 ? 0.4 : 0.25;
  const theme = rng() < healBias ? 'forbid_heal' : 'forbid_attack';
  return { slot, theme };
}

function guessEnemyPrimaryElement(enemy) {
  const hand = enemy.hand || [];
  if (enemy.enchant) return enemy.enchant.element;
  if (enemy.trait === 'moon' && enemy.moon.isNight && hand.some((c) => c.cardId === 'eclipse_codex')) {
    return 'dark';
  }
  const counts = { fire: 0, water: 0, lightning: 0 };
  for (const c of hand) {
    if (c.cardId === 'fire_enchant') counts.fire += 2;
    if (c.cardId === 'water_enchant') counts.water += 1.5;
    if (c.cardId === 'lightning_enchant' || c.cardId === 'divine_smite') counts.lightning += 1.2;
  }
  if (enemy.trait === 'constellation') {
    if (enemy.constellation.palace === 'qinglong') return 'wood';
    if (enemy.constellation.palace === 'xuanwu') return 'water';
    if (enemy.constellation.palace === 'zhuque') return 'fire';
  }
  if (enemy.trait === 'otherworld' && hand.some((c) => c.cardId === 'pollution_spread')) {
    return 'poison';
  }
  let best = 'fire';
  let bestVal = 0;
  for (const [el, v] of Object.entries(counts)) {
    if (v > bestVal) {
      bestVal = v;
      best = el;
    }
  }
  return best;
}

export function aiBuildPlacement(match, pid) {
  const rng = match.rng || Math.random;
  const p = match.players[pid];
  const enemy = match.players[pid === 'p1' ? 'p2' : 'p1'];

  // 善惡一: open Demon Gate automatically only in local AI/sandbox mode (never mutate remote draft)
  if (match.mode !== 'remote' && p.trait === 'virtue_sin' && p.virtueSin.state === 'demon' && p.virtueSin.bloodPool >= 45) {
    triggerDemonGateAction(match, pid);
  }

  // 夢貘一 【心想事成】: purchase tactical shop cards before building placement (local AI/sandbox only)
  if (
    match.mode !== 'remote' &&
    p.trait === 'dream' &&
    p.dream.stage === 'deep_sleep' &&
    p.dream.branch === 'wish'
  ) {
    let boughtNow = p.dream.shopHand.length;
    if (p.hp <= 60 && p.dream.sleepiness >= 4 && boughtNow < 3) {
      if (buyDreamShopCard(match, pid, 'dream_big_heal').ok) boughtNow++;
    }
    if (p.dream.sleepiness >= 6 && boughtNow < 3) {
      if (buyDreamShopCard(match, pid, 'dream_nuke').ok) boughtNow++;
    }
    if (p.dream.sleepiness >= 5 && boughtNow < 3 && rng() < 0.65) {
      if (buyDreamShopCard(match, pid, 'dream_sleep').ok) boughtNow++;
    }
    if (p.dream.sleepiness >= 6 && boughtNow < 4 && rng() < 0.5) {
      if (buyDreamShopCard(match, pid, 'dream_nuke').ok) boughtNow++;
    }
    // Buy 《夢，該醒了》 if low sleepiness (avoid 0-sleepiness penalty!) or enemy is in lethal range
    const wakeDmg = 10 + 2 * enemy.dream.disturb + 1.5 * Math.max(0, p.dream.sleepiness - 2);
    if (
      p.dream.sleepiness >= 2 &&
      !(p.dream.shopBoughtCounts?.dream_wake) &&
      (p.dream.sleepiness <= 5 || enemy.hp <= wakeDmg + 8)
    ) {
      buyDreamShopCard(match, pid, 'dream_wake');
    }
  }

  const judgeSlot = p.trait === 'judgement' ? p.judgement.currentSlot : null;
  const pool = [...p.hand, ...(p.dream?.shopHand || [])];

  // Score each card in hand so AI picks the best 4 or 5 cards
  const targetPalace = (() => {
    if (p.trait !== 'constellation') return null;
    let bestPal = null;
    let bestCount = -1;
    for (const palId of Object.keys(PALACES)) {
      const owned = PALACES[palId].mansions.filter((m) => p.constellation.marks.includes(m.id)).length;
      if (owned > bestCount) {
        bestCount = owned;
        bestPal = palId;
      }
    }
    return bestPal;
  })();

  const wantGood =
    p.trait === 'virtue_sin' &&
    (p.virtueSin.state === 'saint' ||
      p.virtueSin.state === 'heaven_lord' ||
      (p.virtueSin.state === 'none' && p.virtueSin.merit >= p.virtueSin.sin));

  const scored = pool.map((card) => {
    let score = 5 + rng() * 1.5;
    const id = card.cardId;
    if (id === 'basic_slash') score += 4.5;
    if (id === 'fire_enchant') score += 4.2;
    if (id === 'water_enchant') score += p.hp < p.maxHp - 8 ? 4.4 : 3.4;
    if (id === 'lightning_enchant') score += 2.6;
    if (id === 'guard' || id === 'invincible') score += 3.5;
    if (id === 'dodge') score += p.trait === 'moon' ? 4.3 : 3.2;
    if (id === 'element_shield') score += 3.1;
    if (id === 'heal' || id === 'discern') score += p.hp < p.maxHp - 5 ? 4.0 : 1.2;
    if (id === 'divine_smite') score += 4.0;
    if (id === 'time_flaw') score += 5.0;
    if (id === 'armor_break' || id === 'shackle') score += 2.2;
    if (id === 'purify') score += enemy.hand.some((c) => ['armor_break', 'shackle', 'time_flaw'].includes(c.cardId)) ? 3.0 : 0.8;

    // 異界一 priorities
    if (id === 'pollution_spread') score += !match.otherworldDomain ? 5.6 : 4.2;
    if (id === 'end_is_near') score += pool.some((c) => c.cardId === 'fire_enchant') ? 5.0 : 2.2;
    if (p.trait === 'otherworld') {
      if (!match.otherworldDomain) {
        if (card.polluted && card.owColor) score += 6.0;
        else if (card.polluted) score += 4.0;
        else if (card.owColor) score -= 2.2; // deliberately hold unpolluted colored cards to reshuffle & pollute!
      }
      if (p.otherworld.rule > 0 && id === 'heal') score += 2.8;
      if (p.otherworld.endless >= 2 && id === 'element_shield') score += 3.5;
    } else if (card.polluted) {
      // Opponent of 異界一: avoid playing polluted unless hand is getting flooded (>=6 polluted)
      const pollutedInHand = pool.filter((c) => c.polluted).length;
      score += pollutedInHand >= 6 ? 1.8 : -1.5;
    }
    if (match.otherworldDomain?.type === 'folklore' && match.otherworldDomain.tabooCards.includes(id)) {
      const myPain = p.otherworld?.pain || 1;
      const oppPain = enemy.otherworld?.pain || 1;
      score += oppPain >= myPain * 1.4 ? 2.5 : -2.5;
    }

    // 金融一 priorities: Leisure attacks for bonus + side hustle, Work defense/utility for DR + $10 wage
    if (p.trait === 'finance') {
      const needWage = (p.finance.cash + p.finance.savings) < 25;
      if (card.finTag === 'leisure') {
        if (id === 'basic_slash') score += p.finance.fireActive ? 7.5 : p.finance.utility >= 8 ? 5.0 : 3.2;
        else score += 0.6;
      } else if (card.finTag === 'work') {
        if (needWage) score += 2.6;
        if (['guard', 'dodge', 'element_shield', 'heal'].includes(id)) score += 2.8;
      }
    }

    // 夢貘一 priorities
    if (id === 'dream_wake') score += 14.0;
    if (id === 'dream_nuke') score += 11.5;
    if (id === 'dream_sleep') score += 9.5;
    if (id === 'dream_big_heal') score += p.hp < p.maxHp - 10 ? 11.0 : 4.5;
    if (p.trait === 'dream') {
      if (p.dream.stage === 'awake') {
        if (id === 'guard' || id === 'dodge' || id === 'element_shield') score += 2.2;
        if (id === 'heal') score += 2.0;
      } else if (p.dream.stage === 'sleep') {
        if (id === 'element_shield' || id === 'heal') score += 4.5;
      } else if (p.dream.stage === 'deep_sleep') {
        if (p.dream.branch === 'power' && card.dreamWalk && id === 'basic_slash') score += 8.5;
        if (id === 'element_shield' || id === 'heal') score += 2.8;
      }
    }

    // 月華一 priorities
    if (p.trait === 'moon') {
      if (id === 'nightfall') score += !p.moon.isNight && p.moon.stacks >= 1 ? 8 : p.moon.stacks >= 1 ? 3.5 : -4;
      if (id === 'moon_enhance') score += p.moon.isNight && p.moon.stacks >= 2 ? 6.5 : -4;
      if (id === 'eclipse_codex') score += p.moon.isNight && p.moon.stacks >= 5 ? 7.5 : p.moon.isNight ? 2.5 : -5;
    }

    // 星宿一 mark hunting
    if (p.trait === 'constellation' && card.mansionMark) {
      const mInfo = MANSION_BY_ID[card.mansionMark];
      if (!p.constellation.marks.includes(card.mansionMark)) {
        score += mInfo.palace === targetPalace ? 4.5 : 2.0;
      }
    }

    // 善惡一 alignment
    if (p.trait === 'virtue_sin') {
      if (p.virtueSin.state === 'saint' && card.vsMark === 'slaughter' && p.virtueSin.merit <= 5) {
        score -= 10; // avoid accidental corruption!
      } else if (p.virtueSin.state === 'demon' && card.vsMark === 'justice') {
        score -= 8;
      } else if (wantGood && card.vsMark === 'justice') {
        score += 2.2;
      } else if (!wantGood && card.vsMark === 'slaughter') {
        score += 2.2;
      }
    }

    // 時序一 debt repayment needs
    if (p.trait === 'chronos' && p.chronos.debts.length > 0) {
      const hasAtkDebt = p.chronos.debts.some((d) => d.type === 'attack' || d.type === 'attr_attack');
      const hasDefDebt = p.chronos.debts.some((d) => d.type === 'defense');
      const hasAttrDefDebt = p.chronos.debts.some((d) => d.type === 'attr_defense');
      if (hasAtkDebt && (id === 'basic_slash' || id === 'fire_enchant')) score += 4.5;
      if (hasDefDebt && id === 'guard') score += 5.0;
      if (hasAttrDefDebt && id === 'element_shield') score += 5.0;
    }

    return { card, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const needCount = judgeSlot !== null ? 4 : 5;
  // Ensure at most 1 dream_wake (Slot 5 only) is picked; for 魔術一 prefer placing EXACTLY 1 【謎底】 card!
  const chosen = [];
  let pickedDreamWake = false;
  let pickedMysteries = 0;
  for (const s of scored) {
    if (chosen.length >= needCount) break;
    if (s.card.cardId === 'dream_wake') {
      if (pickedDreamWake || judgeSlot === 4) continue;
      pickedDreamWake = true;
    }
    if (p.trait === 'magic' && s.card.mystery) {
      if (pickedMysteries >= 1) continue;
      pickedMysteries += 1;
    }
    chosen.push(s.card);
  }
  // Fallback if hand size is small (e.g. 6 cards with 2 mysteries) and need more cards to reach 5
  if (chosen.length < needCount) {
    for (const s of scored) {
      if (chosen.length >= needCount) break;
      if (!chosen.includes(s.card)) chosen.push(s.card);
    }
  }

  // Order chosen cards tactically into open slots
  const slots = new Array(5).fill(null);

  // Place 《夢，該醒了》 strictly in Slot 5 (index 4)
  const dreamWakeIdx = chosen.findIndex((c) => c.cardId === 'dream_wake');
  if (dreamWakeIdx !== -1) {
    slots[4] = { card: chosen.splice(dreamWakeIdx, 1)[0] };
  }

  const openSlotIndices = [0, 1, 2, 3, 4].filter((i) => i !== judgeSlot && !slots[i]);

  // Place Judgement card on judgeSlot first
  if (judgeSlot !== null && p.judgement.derivedHand.length === 3) {
    const theme = p.judgement.currentTheme;
    const enemyAttacks = enemy.hand.filter((c) => ['basic_slash', 'divine_smite', 'eclipse_codex'].includes(c.cardId)).length;
    const enemyHeals = enemy.hand.filter((c) => ['heal', 'discern', 'water_enchant'].includes(c.cardId)).length;
    let pickId = 'judge_abstain';
    if (theme === 'forbid_attack') {
      if (enemyAttacks >= 3 && rng() < 0.7) pickId = 'judge_guilty';
      else if (enemyAttacks <= 1 && rng() < 0.7) pickId = 'judge_innocent';
      else pickId = rng() < 0.55 ? 'judge_guilty' : rng() < 0.8 ? 'judge_innocent' : 'judge_abstain';
    } else {
      if (enemy.hp < enemy.maxHp - 5 && enemyHeals >= 2 && rng() < 0.65) pickId = 'judge_guilty';
      else pickId = rng() < 0.65 ? 'judge_innocent' : 'judge_guilty';
    }
    const jCard = p.judgement.derivedHand.find((c) => c.cardId === pickId) || p.judgement.derivedHand[0];
    slots[judgeSlot] = { card: jCard };
  }

  // Sort chosen cards into smart tactical order:
  // 1) nightfall (if day) / time_flaw early
  // 2) enchants & armor_break before basic_slash
  // 3) moon_enhance right before eclipse_codex or full/crescent slot
  const ordered = [];
  const remaining = [...chosen];

  const takeFirst = (pred) => {
    const idx = remaining.findIndex(pred);
    if (idx === -1) return null;
    return remaining.splice(idx, 1)[0];
  };

  // Nightfall first if Day
  if (p.trait === 'moon' && !p.moon.isNight) {
    const nf = takeFirst((c) => c.cardId === 'nightfall');
    if (nf) ordered.push(nf);
  }
  // Time flaw early
  const tf = takeFirst((c) => c.cardId === 'time_flaw');
  if (tf) ordered.push(tf);

  // Pair enchant -> slash combos
  while (remaining.length > 0) {
    const ench = takeFirst((c) => CARDS[c.cardId]?.category === 'enchant');
    if (ench) {
      ordered.push(ench);
      const slash = takeFirst((c) => c.cardId === 'basic_slash');
      if (slash) ordered.push(slash);
      continue;
    }
    const me = takeFirst((c) => c.cardId === 'moon_enhance');
    if (me) {
      ordered.push(me);
      const ec = takeFirst((c) => c.cardId === 'eclipse_codex');
      if (ec) ordered.push(ec);
      continue;
    }
    ordered.push(remaining.shift());
  }

  // Assign ordered cards into openSlotIndices
  const enemyElem = guessEnemyPrimaryElement(enemy);
  let tianqingAssigned = false;
  let atkFruitAssigned = false;
  let defFruitAssigned = false;

  // Track projected debts so AI repays accurately
  let projPhysDebt = p.chronos.debts.filter((d) => d.type === 'attack').reduce((s, d) => s + d.layers, 0);
  let projAttrDebt = p.chronos.debts.filter((d) => d.type === 'attr_attack').reduce((s, d) => s + d.layers, 0);
  let projDefDebt = p.chronos.debts.filter((d) => d.type === 'defense').length;
  let projAttrDefDebt = p.chronos.debts.filter((d) => d.type === 'attr_defense').length;
  let simEnchant = p.enchant ? { ...p.enchant } : null;

  for (let k = 0; k < openSlotIndices.length; k++) {
    const sIdx = openSlotIndices[k];
    const card = ordered[k];
    const order = { card };

    if (card.cardId === 'element_shield') {
      const maxCh = getShieldMaxChoices(p);
      if (maxCh > 1) {
        const pref = [enemyElem, 'fire', 'water', 'poison', 'dark', 'lightning', ...SHIELD_ELEMENTS];
        const picked = [];
        for (const el of pref) {
          if (!picked.includes(el)) picked.push(el);
          if (picked.length >= maxCh) break;
        }
        order.shieldElements = picked;
        order.shieldElement = picked[0];
      } else {
        order.shieldElement = enemyElem;
        order.shieldElements = [enemyElem];
      }
    }

    // Track simulated enchant
    if (CARDS[card.cardId]?.category === 'enchant') {
      const el = CARDS[card.cardId].enchantElement;
      if (simEnchant && simEnchant.element === el) simEnchant.stacks += 1;
      else simEnchant = { element: el, stacks: 1 };
    }

    // 善惡一 【天傾】
    if (
      p.trait === 'virtue_sin' &&
      p.virtueSin.state === 'heaven_lord' &&
      p.virtueSin.heavenMight >= 4 &&
      !tianqingAssigned &&
      card.cardId === 'basic_slash'
    ) {
      order.useTianqing = true;
      tianqingAssigned = true;
    }

    // 時序一 debt repayment & fruits
    if (p.trait === 'chronos') {
      if (card.cardId === 'basic_slash') {
        const isAttr = Boolean(simEnchant && simEnchant.stacks > 0);
        if (isAttr && projAttrDebt > 0) {
          order.repayDebt = true;
          order.targetTimeMark = enemy.chronos.timeMarks[0]?.slotIdx || 1;
          projAttrDebt = Math.max(0, projAttrDebt - (3 + simEnchant.stacks * (simEnchant.element === 'fire' ? 2 : 1)));
        } else if (!isAttr && projPhysDebt > 0) {
          order.repayDebt = true;
          order.targetTimeMark = enemy.chronos.timeMarks[0]?.slotIdx || 1;
          projPhysDebt = Math.max(0, projPhysDebt - 3);
        }
        simEnchant = null;
      } else if (card.cardId === 'guard' && projDefDebt > 0) {
        order.repayDebt = true;
        projDefDebt -= 1;
      } else if (card.cardId === 'element_shield' && projAttrDefDebt > 0) {
        order.repayDebt = true;
        projAttrDefDebt -= 1;
      }

      // Attach Attack Fruit on time_flaw slot or Slot 0 if debts are light
      if (
        !atkFruitAssigned &&
        p.chronos.debts.length <= 1 &&
        (card.cardId === 'time_flaw' || k === 0)
      ) {
        const hasFirePlan = ordered.some((c) => c.cardId === 'fire_enchant') && ordered.some((c) => c.cardId === 'basic_slash');
        const amount = hasFirePlan ? 8 : 6;
        order.attackFruit = {
          element: hasFirePlan ? 'fire' : 'physical',
          amount,
          overwriteSlot: enemy.chronos.timeMarks.length >= 2 && p.chronos.causeLoop >= 1 ? 1 : null,
        };
        atkFruitAssigned = true;
        if (hasFirePlan) projAttrDebt += amount;
        else projPhysDebt += amount;
      }

      // Attach Defense Fruit occasionally if low HP and no defense debt
      if (!defFruitAssigned && p.hp < 55 && projDefDebt === 0 && k === 2 && card.cardId !== 'guard') {
        order.defenseFruit = { mode: 'physical' };
        defFruitAssigned = true;
      }
    } else if (card.cardId === 'basic_slash') {
      simEnchant = null;
    }

    slots[sIdx] = order;
  }

  // 魔術一 AI: Subset Disguise (子集偽裝) & Performance Decision
  if (p.trait === 'magic' && p.magic.hasPerformance) {
    const mysterySlotIdx = slots.findIndex((o) => o?.card?.mystery);
    if (mysterySlotIdx !== -1) {
      const chosenUids = new Set(slots.map((o) => o?.card?.uid));
      const unplayedOpen = p.hand.filter((c) => !c.mystery && !chosenUids.has(c.uid));
      const openCounts = p.magic.roundOpenHandCounts || {};
      const hasOpenPair = Object.values(openCounts).some((cnt) => cnt >= 2);
      // Perform if we have at least 1 unplayed open card for perfect subset disguise, OR if at 6 cards with a pair!
      const shouldPerform = unplayedOpen.length >= 1 || hasOpenPair;
      if (shouldPerform) {
        slots[0].magicPerform = true;
        // Pick an unplayed open base card (or any base card from open hand) as the 【現場演出】 disguise!
        const disguiseTarget =
          unplayedOpen.find((c) => p.deckList?.[c.cardId] && CARDS[c.cardId]?.isBase) ||
          p.hand.find((c) => !c.mystery && p.deckList?.[c.cardId] && CARDS[c.cardId]?.isBase);
        if (disguiseTarget) {
          slots[mysterySlotIdx].disguiseCardId = disguiseTarget.cardId;
          if (disguiseTarget.cardId === 'element_shield') {
            slots[mysterySlotIdx].disguiseShieldElement = enemyElem;
          }
        }
      }
    }
  }

  return slots;
}
