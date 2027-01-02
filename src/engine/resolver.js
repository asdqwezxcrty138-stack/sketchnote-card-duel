import {
  CARDS,
  CROSS_PALACE_COMBOS,
  ELEMENTS,
  MANSION_BY_ID,
  MOON_PHASES,
  PALACES,
} from '../data/cards.js';
import {
  cleanNum,
  clearAllOwColorsOnPlayer,
  clearAllPollutionOnPlayer,
  convertGuardsToInvincible,
  fmtNum,
  genUid,
  getOrderShieldElements,
  reducePermanentMaxHp,
  reshuffleVirtueSinMarks,
  rollDemon,
  rollMoonPhase,
  setDreamWalkOnAllAttackCards,
  shuffleInPlace,
  syncMaxHp,
} from './state.js';

import {
  getFinanceFireTrueDmg,
  getFinanceLeisureAtkBonus,
  getFinanceWorkDR,
} from './finance.js';

// Per-slot damage tracker for 異界空間 single-sided pain transfer & mutual damage detection
let activeSlotDmgTracker = null;
let activeMatchRef = null;
let activeSlotFinWorkDr = null; // { p1: number, p2: number } for 金融一 【工作時刻】 DR

const REWIND_ELIGIBLE_ELEMENTS = new Set([
  'fire',
  'water',
  'lightning',
  'dark',
  'wood',
  'wind',
  'ice',
  'light',
  'poison',
]);

function recordMagicRewindDamage(target, element, dealt) {
  if (!target || target.trait !== 'magic' || !target.magic || dealt <= 0) return;
  if (element === 'physical') {
    target.magic.roundPhysDmgTaken = cleanNum(target.magic.roundPhysDmgTaken + dealt);
  } else if (REWIND_ELIGIBLE_ELEMENTS.has(element)) {
    target.magic.roundElemDmgTaken = cleanNum(target.magic.roundElemDmgTaken + dealt);
  }
}

export function hasActiveMansion(player, mansionId) {
  if (player.trait !== 'constellation') return false;
  const info = MANSION_BY_ID[mansionId];
  if (!info) return false;
  return (
    player.constellation.palace === info.palace &&
    player.constellation.marks.includes(mansionId)
  );
}

export function getSpirit(player, palaceId) {
  return player.constellation.spirits.find((s) => s.palace === palaceId) || null;
}

export function getJudgementTakenMult(target) {
  if (target.trait !== 'judgement') return 1;
  const j = target.judgement;
  const rP = j.authority ? 0.8 : 0.9;
  const rI = j.unrighteous ? 1.15 : 1.1;
  return Math.pow(rP, j.prestige) * Math.pow(rI, j.injustice);
}

export function getPassiveDefensePercentMult(target, element, isIndependent = false) {
  let mult = 1;
  // 審判一 威望/不公
  mult *= getJudgementTakenMult(target);
  // 善惡一 業火 (independent effects like 聖光 & 魔物 & 神罰 do NOT eat 業火)
  if (!isIndependent && target.virtueSin.karmaFire > 0) {
    mult *= 1 + 0.01 * target.virtueSin.karmaFire;
  }
  // 善惡一 聖人本輪 20% 減傷
  if (target.virtueSin.saintRoundDR) {
    mult *= 0.8;
  }
  // 善惡一 墮化 光+50% / 暗-10%
  if (target.virtueSin.corrupted) {
    if (element === 'light') mult *= 1.5;
    if (element === 'dark') mult *= 0.9;
  }
  // 星宿一 被動百分比減傷
  if (target.trait === 'constellation') {
    if (element === 'physical' && hasActiveMansion(target, 'xw_niu')) mult *= 0.8;
    if (element !== 'physical' && hasActiveMansion(target, 'xw_bi')) mult *= 0.95;
    if (hasActiveMansion(target, 'ql_di')) mult *= 0.98;
    if (hasActiveMansion(target, 'xw_nu')) mult *= 0.95;
    if (target.constellation.beimingShieldTurns > 0) mult *= 0.75;
  }
  // 異界一 v1.1 【汙染．鏡影】 乘法減傷 0.97^n（上限 30%，最低倍率 0.70）
  if (target.trait === 'otherworld' && target.otherworld?.mirror > 0) {
    mult *= Math.max(0.7, Math.pow(0.97, target.otherworld.mirror));
  }
  // 金融一 v1.1 【工作時刻】 減傷 1.6% × U（上限 45%）
  if (activeSlotFinWorkDr && activeSlotFinWorkDr[target.id] > 0) {
    mult *= 1 - activeSlotFinWorkDr[target.id];
  }
  return mult;
}

export function captureTimeMarkSnapshot(enemy) {
  return {
    timeFlaw: enemy.chronos.timeFlawTurns > 0,
    judgementMult: getJudgementTakenMult(enemy),
    karmaFire: enemy.virtueSin.karmaFire,
    saintRoundDR: enemy.virtueSin.saintRoundDR,
    corrupted: enemy.virtueSin.corrupted,
    beimingShield: enemy.constellation.beimingShieldTurns > 0,
    xwNiu: hasActiveMansion(enemy, 'xw_niu'),
    xwBi: hasActiveMansion(enemy, 'xw_bi'),
    qlDi: hasActiveMansion(enemy, 'ql_di'),
    xwNu: hasActiveMansion(enemy, 'xw_nu'),
    zqZhang: hasActiveMansion(enemy, 'zq_zhang'),
    owMirrorMult:
      enemy.trait === 'otherworld' && enemy.otherworld?.mirror > 0
        ? Math.max(0.7, Math.pow(0.97, enemy.otherworld.mirror))
        : 1,
    label: buildSnapshotLabel(enemy),
  };
}

function buildSnapshotLabel(enemy) {
  const tags = [];
  if (enemy.chronos.timeFlawTurns > 0) tags.push('破綻+4');
  if (enemy.virtueSin.karmaFire > 0) tags.push(`業火+${enemy.virtueSin.karmaFire}%`);
  const jm = getJudgementTakenMult(enemy);
  if (Math.abs(jm - 1) > 1e-4) tags.push(`審判×${(jm * 100).toFixed(0)}%`);
  if (enemy.virtueSin.saintRoundDR) tags.push('聖減20%');
  if (enemy.constellation.beimingShieldTurns > 0) tags.push('北冥-25%');
  if (hasActiveMansion(enemy, 'xw_niu')) tags.push('牛物-20%');
  if (hasActiveMansion(enemy, 'xw_nu')) tags.push('女-5%');
  if (hasActiveMansion(enemy, 'ql_di')) tags.push('氐-2%');
  if (enemy.trait === 'otherworld' && enemy.otherworld?.mirror > 0) {
    const redPct = Math.round((1 - Math.max(0.7, Math.pow(0.97, enemy.otherworld.mirror))) * 100);
    tags.push(`鏡影-${redPct}%`);
  }
  return tags.length ? tags.join(' / ') : '常態 100%';
}

export function computeDamageAgainstSnapshot(baseDmg, element, snapshot, attacker) {
  let dmg = baseDmg;
  if (snapshot.timeFlaw) dmg += 4;
  // 時序一 v1.2 【因果閉環】: +4% per stack (uncapped), after +4 and before enemy % DR
  if (attacker.trait === 'chronos' && attacker.chronos.causeLoop > 0) {
    dmg = cleanNum(dmg * (1 + 0.04 * attacker.chronos.causeLoop));
  }
  // Attacker 超渡
  if (attacker.virtueSin.salvation > 0) {
    dmg *= Math.max(0, 1 - 0.02 * attacker.virtueSin.salvation);
  }
  // Snapshot flat DR
  if (element === 'fire' && snapshot.zqZhang) {
    dmg = Math.max(0, dmg - 3);
  }
  // Snapshot % modifiers
  let mult = snapshot.judgementMult;
  if (snapshot.karmaFire > 0) mult *= 1 + 0.01 * snapshot.karmaFire;
  if (snapshot.saintRoundDR) mult *= 0.8;
  if (snapshot.corrupted) {
    if (element === 'light') mult *= 1.5;
    if (element === 'dark') mult *= 0.9;
  }
  if (element === 'physical' && snapshot.xwNiu) mult *= 0.8;
  if (element !== 'physical' && snapshot.xwBi) mult *= 0.95;
  if (snapshot.qlDi) mult *= 0.98;
  if (snapshot.xwNu) mult *= 0.95;
  if (snapshot.beimingShield) mult *= 0.75;
  if (snapshot.owMirrorMult && snapshot.owMirrorMult !== 1) mult *= snapshot.owMirrorMult;
  dmg *= mult;
  return cleanNum(Math.max(0, dmg));
}

export function hasUnpaidAttackDebt(player) {
  return (
    player.trait === 'chronos' &&
    player.chronos.debts.some((d) => d.type === 'attack' || d.type === 'attr_attack')
  );
}

// Apply HP loss with 1-HP lock (時序一 unpaid attack debt), 焚世骨龍 lock, and 血池 tracking
function applyHpDamage(target, attacker, rawAmount, opts = {}) {
  const {
    bypassLock = false, // true for 攻擊．果, self-dmg, 奪捨, default penalties
    countBloodPool = true,
    round = 1,
    logs = [],
  } = opts;

  let amt = cleanNum(Math.max(0, rawAmount));
  if (amt <= 0) return 0;

  // 時序一 1-HP lock rule: if attacker holds unpaid attack debt & not bypassLock
  if (!bypassLock && attacker && hasUnpaidAttackDebt(attacker)) {
    if (target.hp <= 1) {
      logs.push({
        kind: 'chronos',
        text: `${attacker.name} 尚有未清償攻擊債務，觸發 1 血鎖血規則（${target.name} 血量維持 ${fmtNum(target.hp)}）`,
      });
      return 0;
    }
    const maxDrop = cleanNum(target.hp - 1);
    if (amt > maxDrop) {
      amt = maxDrop;
      logs.push({
        kind: 'chronos',
        text: `${attacker.name} 尚有未清償攻擊債務，鎖血規則使 ${target.name} 至多降至 1 血`,
      });
    }
  }

  let newHp = cleanNum(target.hp - amt);
  // 焚世骨龍 lock: cannot drop below 1 until end of that round
  if (target.virtueSin.boneDragonLockRound === round && newHp < 1) {
    amt = cleanNum(Math.max(0, target.hp - 1));
    newHp = Math.min(target.hp, 1);
    logs.push({
      kind: 'demon',
      text: `${target.name}【焚世骨龍】鎖血保護生效，生命值維持 1 點`,
    });
  }

  // 異界一 條件 2（絕境鎖血）保護：鎖血 1 點直到下一輪開始展開異界空間
  if (target.otherworld?.pendingDesperateLock && newHp < 1) {
    amt = cleanNum(Math.max(0, target.hp - 1));
    newHp = Math.min(target.hp, 1);
    logs.push({
      kind: 'otherworld',
      text: `${target.name} 處於【異界絕境鎖血】保護中，生命值維持 1 點不死`,
    });
  }

  const actualDrop = cleanNum(target.hp - newHp);
  target.hp = newHp;

  if (actualDrop > 0 && attacker && attacker.id !== target.id && activeSlotDmgTracker) {
    activeSlotDmgTracker[attacker.id] = true;
  }

  if (
    countBloodPool &&
    actualDrop > 0 &&
    target.trait === 'virtue_sin' &&
    (target.virtueSin.state === 'demon' || target.virtueSin.state === 'demon_lord')
  ) {
    target.virtueSin.bloodPool = cleanNum(target.virtueSin.bloodPool + actualDrop);
  }

  return actualDrop;
}

function applyHeal(player, amount) {
  if (amount <= 0 || player.hp >= player.maxHp) return 0;
  const before = player.hp;
  player.hp = cleanNum(Math.min(player.maxHp, player.hp + amount));
  return cleanNum(player.hp - before);
}

// Helper for 審判一 prestige / injustice state transitions
export function addPrestige(player, delta, logs) {
  if (delta <= 0) return;
  const j = player.judgement;
  j.prestige += delta;
  logs.push({ kind: 'judgement', text: `${player.name} 獲得 +${delta}【威望】（共 ${j.prestige} 層）` });
  if (j.prestige >= 3 && !j.authority) {
    j.authority = true;
    if (j.injustice > 0 || j.unrighteous) {
      logs.push({
        kind: 'judgement',
        text: `${player.name} 觸發【權威】！立即清除 ${j.injustice} 層【不公】與【不義】`,
      });
      j.injustice = 0;
      j.unrighteous = false;
    } else {
      logs.push({ kind: 'judgement', text: `${player.name} 觸發【權威】標記！` });
    }
  }
  syncMaxHp(player);
}

export function addInjustice(player, enemy, delta, logs) {
  if (delta <= 0) return;
  const j = player.judgement;
  j.injustice += delta;
  logs.push({ kind: 'judgement', text: `${player.name} 獲得 +${delta}【不公】（共 ${j.injustice} 層）` });
  if (j.injustice >= 3 && !j.unrighteous) {
    j.unrighteous = true;
    const clearedP = j.prestige;
    j.prestige = 0;
    j.authority = false;
    enemy.judgement.publicOpinion += 1;
    logs.push({
      kind: 'judgement',
      text: `${player.name} 達 3 層【不公】觸發【不義】！清空 ${clearedP} 層【威望】與【權威】，並賦予 ${enemy.name} 1 層【輿論】`,
    });
  }
  syncMaxHp(player, enemy);
}

// Helper for 善惡一 【墮化】
function triggerCorruption(player, enemy, rng, logs) {
  const vs = player.virtueSin;
  vs.merit = 0;
  vs.exitedSaint = true;
  vs.corrupted = true;
  vs.saintRoundDR = false;
  reducePermanentMaxHp(player, 20, enemy);
  vs.state = 'demon';
  vs.sin += 5;
  enemy.virtueSin.salvation = 0;
  reshuffleVirtueSinMarks(player, 0.2, rng);
  logs.push({
    kind: 'virtue',
    text: `${player.name} 觸發【墮化】！清空功德退出聖人、最大血量永久 -20（剩 ${fmtNum(player.maxHp)}）、進入【惡魔】獲 5【罪孽】並清空敵方【超渡】`,
  });
}

// Helper for 善惡一 open 【魔界之門】 (player action or test trigger)
export function openDemonGate(player, rng = Math.random, logs = []) {
  const vs = player.virtueSin;
  if (player.trait !== 'virtue_sin' || vs.state !== 'demon' || vs.bloodPool < 45) {
    return false;
  }
  const count = Math.floor(vs.bloodPool / 15);
  const spent = vs.bloodPool;
  vs.bloodPool = 0;
  vs.state = 'demon_lord';
  vs.lockedFinal = true;
  vs.demonGateOpened = true;
  reshuffleVirtueSinMarks(player, 0.0, rng);
  const summoned = [];
  for (let i = 0; i < count; i++) {
    const d = rollDemon(rng);
    vs.demons.push(d);
    summoned.push(d.name);
  }
  logs.push({
    kind: 'demon',
    text: `${player.name} 展開【魔界之門】晉升【魔界之主】！消耗 ${fmtNum(spent)} 層血池，召喚 ${count} 隻魔物：${summoned.join('、')}`,
  });
  return true;
}

// Helper: Check 善惡一 state promotions at end of slot
function checkVirtueSinTransitions(player, enemy, rng, logs) {
  if (player.trait !== 'virtue_sin') return;
  const vs = player.virtueSin;

  // 1. 無狀態 -> 聖人 (20 功德)
  if (vs.state === 'none' && !vs.lockedFinal && !vs.exitedSaint && vs.merit >= 20) {
    vs.state = 'saint';
    const kf = enemy.virtueSin.karmaFire;
    enemy.virtueSin.karmaFire = 0;
    if (kf > 0) {
      reducePermanentMaxHp(player, kf * 2, enemy);
      logs.push({
        kind: 'virtue',
        text: `${player.name} 功德達 20 進入【聖人】！清空敵方 ${kf} 層【業火】反噬扣最大血量 -${kf * 2}（上限 ${fmtNum(player.maxHp)}）`,
      });
    } else {
      player.baseMaxHp = cleanNum(player.baseMaxHp + 5);
      syncMaxHp(player);
      logs.push({
        kind: 'virtue',
        text: `${player.name} 功德達 20 進入【聖人】！（敵無業火，最大血量 +5 → ${fmtNum(player.maxHp)}）`,
      });
    }
    reshuffleVirtueSinMarks(player, 0.8, rng);
  }

  // 2. 聖人 -> 天界之主 (40 功德)
  if (vs.state === 'saint' && !vs.lockedFinal && vs.merit >= 40) {
    vs.state = 'heaven_lord';
    vs.lockedFinal = true;
    vs.saintRoundDR = false;
    reshuffleVirtueSinMarks(player, 1.0, rng);
    convertGuardsToInvincible(player);
    logs.push({
      kind: 'virtue',
      text: `${player.name} 功德達 40 晉升【天界之主】！鎖定最終形態，牌庫與棄牌堆《防禦》全轉化為《無敵》`,
    });
  }

  // 3. 無狀態 -> 惡魔 (20 罪孽 & 未墮化)
  if (vs.state === 'none' && !vs.lockedFinal && !vs.exitedDemon && !vs.corrupted && vs.sin >= 20) {
    vs.state = 'demon';
    const clearedMerit = vs.merit;
    vs.merit = 0;
    if (clearedMerit > 0) {
      vs.sin = Math.max(0, vs.sin - clearedMerit);
      logs.push({
        kind: 'demon',
        text: `${player.name} 罪孽達 20 進入【惡魔】！清空 ${clearedMerit} 層功德抵消罪孽（剩 ${vs.sin} 層）`,
      });
    } else {
      vs.sin += 5;
      logs.push({
        kind: 'demon',
        text: `${player.name} 罪孽達 20 進入【惡魔】！（無功德，額外獲得 +5 罪孽 → ${vs.sin} 層）`,
      });
    }
    reshuffleVirtueSinMarks(player, 0.2, rng);
  }
}

// Helper: Resolve passive/non-hand damage (星宿 summons, combos, 四靈 entry, 南明神焰, 箕, 聖光, 魔物)
function dealPassiveDamage(attacker, defender, amount, element, opts = {}) {
  const {
    round = 1,
    rng = Math.random,
    logs = [],
    label = '',
    allowWoodWindMutate = false,
    allowWhiteTigerCritAndFollowup = false,
    allowWhiteTigerCritOnly = false,
    canBeBlockedByInvincible = false,
    defenderInvincibleFull = false,
    isHandCard = false,
    defenderGuardActive = false,
    defenderDodgeActive = false,
    defenderDodgeRate = 0.5,
    defenderShieldElement = null,
    defenderDefenseFruit = null,
  } = opts;

  let elem = element;
  let dmg = amount;

  // Wood -> Wind mutation for Qinglong summon / passive wood if allowed
  if (allowWoodWindMutate && elem === 'wood' && attacker.trait === 'constellation' && attacker.constellation.palace === 'qinglong') {
    const chance = Math.min(1, 0.1 * attacker.constellation.fourSymbols.wood);
    if (chance > 0 && rng() < chance) {
      elem = 'wind';
      logs.push({ kind: 'constellation', text: `${label} 木傷變異為【風屬性】！` });
    }
  }

  // White Tiger crit for upgrade skill / combo physical segment
  let didCrit = false;
  if ((allowWhiteTigerCritAndFollowup || allowWhiteTigerCritOnly) && elem === 'physical' && attacker.trait === 'constellation' && attacker.constellation.palace === 'baihu') {
    const metal = attacker.constellation.fourSymbols.metal;
    const critChance = Math.min(1, 0.25 + 0.025 * metal + (hasActiveMansion(attacker, 'bh_zi') ? 0.05 : 0));
    if (rng() < critChance) {
      didCrit = true;
      const critMult = 1 + 0.5 + 0.05 * metal + (hasActiveMansion(attacker, 'bh_shen') ? 0.1 : 0);
      dmg = cleanNum(dmg * critMult);
      logs.push({ kind: 'constellation', text: `${label} 觸發白虎暴擊（×${fmtNum(critMult)} → ${fmtNum(dmg)}）！` });
    }
  }

  // Can be blocked by 10-功德 無敵 (e.g., 聖光)
  if (canBeBlockedByInvincible && defenderInvincibleFull) {
    logs.push({ kind: 'defense', text: `${defender.name}《無敵》完全免疫 ${label}` });
    return { dealt: 0, element: elem };
  }

  // Passive flat DR (玄武 summon, 朱雀張) — 玄武 summon disabled inside 【異界空間】
  if (defender.trait === 'constellation') {
    const xwSpirit = !activeMatchRef?.otherworldDomain ? getSpirit(defender, 'xuanwu') : null;
    if (xwSpirit && defender.armorBreakTurns <= 0 && dmg > 0 && isHandCard) {
      // 玄武 triggers on enemy attack
      const prob = xwSpirit.heaven ? 0.8 : 0.5;
      if (rng() < prob) {
        const red = xwSpirit.heaven ? 7 : 5;
        const addW = xwSpirit.heaven ? 8 : 5;
        dmg = Math.max(0, cleanNum(dmg - red));
        defender.constellation.fourSymbols.water += addW;
        logs.push({
          kind: 'constellation',
          text: `${defender.name}《${xwSpirit.heaven ? '天靈．玄武' : '玄武'}》觸發減傷 -${red} 並疊 +${addW}【四象．水】`,
        });
      }
    }
    if (elem === 'fire' && hasActiveMansion(defender, 'zq_zhang')) {
      dmg = Math.max(0, cleanNum(dmg - 3));
    }
  }

  // Passive % DR (independent: does not eat 業火)
  const mult = getPassiveDefensePercentMult(defender, elem, true);
  dmg = cleanNum(dmg * mult);

  const dealt = applyHpDamage(defender, attacker, dmg, { round, logs });
  if (dealt > 0) {
    recordMagicRewindDamage(defender, elem, dealt);
    logs.push({
      kind: 'damage',
      text: `${label} 對 ${defender.name} 造成 ${fmtNum(dealt)} 點${ELEMENTS[elem]?.name || elem}傷害`,
    });
  }

  // Wind lifesteal 20%
  if (dealt > 0 && elem === 'wind' && attacker.trait === 'constellation' && attacker.constellation.palace === 'qinglong') {
    const healed = applyHeal(attacker, cleanNum(dealt * 0.2));
    if (healed > 0) {
      logs.push({ kind: 'heal', text: `${attacker.name} 風傷吸血回復 ${fmtNum(healed)} 血` });
    }
  }

  // White Tiger follow-up (disabled inside 【異界空間】)
  if (
    dealt > 0 &&
    !activeMatchRef?.otherworldDomain &&
    allowWhiteTigerCritAndFollowup &&
    elem === 'physical' &&
    attacker.trait === 'constellation'
  ) {
    const bhSpirit = getSpirit(attacker, 'baihu');
    if (bhSpirit) {
      const fBase = bhSpirit.heaven ? 4 : 2;
      attacker.constellation.fourSymbols.metal += 1;
      dealPassiveDamage(attacker, defender, fBase, 'physical', {
        round,
        rng,
        logs,
        label: `${attacker.name}《${bhSpirit.heaven ? '天靈．白虎' : '白虎'}》連協追加`,
        allowWhiteTigerCritOnly: true,
      });
    }
  }

  return { dealt, element: elem, didCrit };
}

// Helper: Check & resolve revives (焚世骨龍, 奪捨, 涅槃, 異界絕境鎖血) and death
function resolveRevivesAndDeath(match, logs, killedByMap = {}) {
  // Inside 【異界空間】, neither player dies from HP <= 0 until Slot 10 Finale!
  if (match.otherworldDomain) {
    return false;
  }

  const { p1, p2 } = match.players;
  const pairs = [
    [p1, p2],
    [p2, p1],
  ];

  // 0. 異界一 條件 2（絕境鎖血）: HP <= 0 outside domain when eligible (>=5 stacks & domain not yet used)
  for (const [p] of pairs) {
    if (
      p.hp <= 0 &&
      p.chronos.soulBar <= 0 &&
      p.trait === 'otherworld' &&
      !p.otherworld.domainUsed &&
      !p.otherworld.pendingDesperateLock
    ) {
      const maxEvo = Math.max(p.otherworld.mirror, p.otherworld.rule, p.otherworld.endless);
      if (maxEvo >= 5) {
        p.hp = 1;
        p.otherworld.pendingDesperateLock = true;
        logs.push({
          kind: 'revive',
          text: `${p.name} 觸發《異界一》條件 2（絕境鎖血）！生命值強制維持 1 點不死，將於下一輪開局展開【異界空間】！`,
        });
      }
    }
  }

  // 1. 焚世骨龍 self-destruct
  for (const [p, opp] of pairs) {
    if (p.hp <= 0 && p.chronos.soulBar <= 0 && p.trait === 'virtue_sin') {
      const idx = p.virtueSin.demons.findIndex((d) => d.id === 'bone_dragon');
      if (idx !== -1) {
        p.virtueSin.demons.splice(idx, 1);
        p.hp = 1;
        p.virtueSin.boneDragonLockRound = match.round;
        logs.push({
          kind: 'revive',
          text: `${p.name}《焚世骨龍》自爆！鎖血 1 點至本輪結束，並對 ${opp.name} 造成 20 點無法閃避與防禦的傷害！`,
        });
        applyHpDamage(opp, p, 20, { round: match.round, logs });
      }
    }
  }

  // 2. 善惡一 【天界之主．奪捨】 (must be killed by enemy holding 分影)
  for (const [p, opp] of pairs) {
    if (
      p.hp <= 0 &&
      p.chronos.soulBar <= 0 &&
      p.trait === 'virtue_sin' &&
      p.virtueSin.state === 'heaven_lord' &&
      !p.virtueSin.reviveUsed &&
      opp.virtueSin.shadowSplitTurns > 0 &&
      killedByMap[p.id] !== 'self_only'
    ) {
      const m = Math.floor(p.virtueSin.merit / 10) + p.virtueSin.heavenMight;
      p.virtueSin.merit = 0;
      p.virtueSin.heavenMight = 0;
      if (m >= 1) {
        p.virtueSin.reviveUsed = true;
        p.hp = Math.min(p.maxHp, m);
        // Drain m HP and m MaxHP from enemy
        applyHpDamage(opp, p, m, { bypassLock: true, round: match.round, logs });
        reducePermanentMaxHp(opp, m);
        p.virtueSin.state = 'none';
        p.virtueSin.lockedFinal = true; // locked to 無狀態
        reshuffleVirtueSinMarks(p, 0.5, match.rng);
        logs.push({
          kind: 'revive',
          text: `${p.name} 發動【奪捨】復活！回復至 ${fmtNum(p.hp)} 血，奪取 ${opp.name} ${m} 血與 ${m} 最大血量上限，退出【天界之主】`,
        });
      }
    }
  }

  // 3. 星宿一 【涅槃】
  for (const [p, opp] of pairs) {
    if (
      p.hp <= 0 &&
      p.chronos.soulBar <= 0 &&
      p.trait === 'constellation' &&
      p.constellation.nirvana &&
      !p.constellation.nirvanaUsed
    ) {
      const zqIdx = p.constellation.spirits.findIndex((s) => s.palace === 'zhuque');
      if (zqIdx !== -1) {
        const zq = p.constellation.spirits[zqIdx];
        p.constellation.spirits.splice(zqIdx, 1);
        p.constellation.nirvana = false;
        p.constellation.nirvanaUsed = true;
        const reviveHp = zq.heaven ? 20 : 10;
        p.hp = Math.min(p.maxHp, reviveHp);
        logs.push({
          kind: 'revive',
          text: `${p.name} 觸發【涅槃】復活！血量回復至 ${fmtNum(p.hp)} 點（移除《${zq.heaven ? '天靈．朱雀' : '朱雀'}》）`,
        });
        if (zq.heaven) {
          dealPassiveDamage(p, opp, 10, 'fire', {
            round: match.round,
            rng: match.rng,
            logs,
            label: `${p.name} 涅槃免費《南明神焰》`,
          });
        }
      }
    }
  }

  // Final death check: maxHp <= 0 OR (hp <= 0 && soulBar <= 0)
  const p1Dead = p1.maxHp <= 0 || (p1.hp <= 0 && p1.chronos.soulBar <= 0);
  const p2Dead = p2.maxHp <= 0 || (p2.hp <= 0 && p2.chronos.soulBar <= 0);

  if (p1Dead && p2Dead) {
    match.phase = 'finished';
    match.winner = 'draw';
    match.winReason = '雙方於同一行動格同時陣亡，判定平手！';
    logs.push({ kind: 'system', text: match.winReason });
    return true;
  }
  if (p1Dead) {
    match.phase = 'finished';
    match.winner = 'p2';
    match.winReason = `${p1.name} 生命值歸零，${p2.name} 獲得勝利！`;
    logs.push({ kind: 'system', text: match.winReason });
    return true;
  }
  if (p2Dead) {
    match.phase = 'finished';
    match.winner = 'p1';
    match.winReason = `${p2.name} 生命值歸零，${p1.name} 獲得勝利！`;
    logs.push({ kind: 'system', text: match.winReason });
    return true;
  }
  return false;
}

// Compute effective dodge rate for defender against a given attack
export function computeEffectiveDodgeRate(defender, attacker, opts = {}) {
  if (opts.magicPerfectDodge) return 1;
  const { element = 'physical', moonPhase = 'day', eclipseNewMoonStacks = 0 } = opts;
  // Base dodge rate
  let rate = 0.5;
  if (defender.trait === 'moon' && defender.moon.nightfallCount > 0) {
    rate = Math.min(1, 0.5 * Math.pow(1.3, defender.moon.nightfallCount));
  }
  // 魔術一 《閃避．謎底》永久被動：基礎閃避率 50% -> 80%（+30% 加算）
  if (defender.trait === 'magic' && defender.magic?.unlockedDodge) {
    rate = Math.min(1, rate + 0.3);
  }
  // 星宿一 active dodge mansion (+5% additive)
  if (
    defender.trait === 'constellation' &&
    (hasActiveMansion(defender, 'ql_wei') ||
      hasActiveMansion(defender, 'xw_wei') ||
      hasActiveMansion(defender, 'bh_mao') ||
      hasActiveMansion(defender, 'zq_gui'))
  ) {
    rate = Math.min(1, rate + 0.05);
  }
  // 夢貘一 【睡意朦朧】 (+20% additive, cap 100%, only in awake)
  if (
    defender.trait === 'dream' &&
    defender.dream.stage === 'awake' &&
    defender.dream.drowsyTurns > 0
  ) {
    rate = Math.min(1, rate + 0.2);
  }
  // 善惡一 【祭品】 (-4% per 5 stacks, additive)
  if (defender.virtueSin.offering >= 5) {
    const penalty = Math.floor(defender.virtueSin.offering / 5) * 0.04;
    rate = Math.max(0, rate - penalty);
  }
  // 月華一 Dark anti-dodge (multiplicative)
  if (element === 'dark' && attacker.trait === 'moon') {
    const anti = MOON_PHASES[moonPhase]?.antiDodge || 0;
    rate *= 1 - anti;
    if (moonPhase === 'new' && eclipseNewMoonStacks > 0) {
      rate *= Math.max(0, 1 - 0.01 * eclipseNewMoonStacks);
    }
  }
  return cleanNum(Math.max(0, Math.min(1, rate)));
}

// Helper: 夢貘一 exit finishers (《起床氣》 & 《夢醒時分》) and 【邏輯崩壞】 pre-Slot-1 Time Desync
const DREAM_BRANCH_NAMES = {
  power: '力大無窮',
  wish: '心想事成',
  chaos: '邏輯崩壞',
};

export function castDreamWakeUpAnger(player, enemy, match, logs) {
  player.dream.stage = 'awake';
  player.dream.branch = null;
  player.dream.sleepiness = 0;
  setDreamWalkOnAllAttackCards(player, false);

  const dist = enemy.dream.disturb;
  enemy.dream.disturb = 0;
  const dmg = cleanNum(10 + 2 * dist);
  const usedRem = player.dream.remnant;
  player.dream.remnant = 0;
  const drowsy = Math.max(0, 3 - usedRem);
  player.dream.drowsyTurns = drowsy;

  logs.push({
    kind: 'dream',
    text: `${player.name} 退眠發動《起床氣》！清空 ${enemy.name} ${dist} 層【擾夢】造成 ${fmtNum(dmg)} 暗傷（無視當格防閃盾）${
      usedRem > 0 ? `，以 ${usedRem} 殘夢折抵【睡意朦朧】至 ${drowsy} 行動` : `，陷入 ${drowsy} 行動【睡意朦朧】`
    }`,
  });
  dealPassiveDamage(player, enemy, dmg, 'dark', {
    round: match.round,
    rng: match.rng,
    logs,
    label: `${player.name}《起床氣》`,
  });
}

export function castDreamEndFinisher(player, enemy, match, logs) {
  player.dream.stage = 'awake';
  player.dream.branch = null;
  player.dream.sleepiness = 0;
  setDreamWalkOnAllAttackCards(player, false);

  const dist = enemy.dream.disturb;
  enemy.dream.disturb = 0;
  const dmg = cleanNum(15 + 2 * dist);
  const hadRem = player.dream.remnant;
  player.dream.remnant = 0;
  if (hadRem >= 2) {
    player.dream.sleepiness = 5;
  }

  logs.push({
    kind: 'dream',
    text: `${player.name} 發動《夢醒時分》！清空 ${enemy.name} ${dist} 層【擾夢】造成 ${fmtNum(dmg)} 暗傷（無視當格防閃盾）${
      hadRem >= 2 ? '，觸發 ≥2【殘夢】退場返還 5 層【睡意】（無睡意朦朧）' : '（不陷入睡意朦朧）'
    }`,
  });
  dealPassiveDamage(player, enemy, dmg, 'dark', {
    round: match.round,
    rng: match.rng,
    logs,
    label: `${player.name}《夢醒時分》`,
  });
}

function shuffleRegularSlotsKeepingJudgementAndFruits(slotOrders, rng) {
  // Keep judgement slot cards and dream_wake (Slot-5 derived) fixed, and keep Chronos attackFruit / defenseFruit fixed at original slot index
  const fixedFruits = slotOrders.map((o) => ({
    attackFruit: o.attackFruit || null,
    defenseFruit: o.defenseFruit || null,
  }));
  const movableIndices = [];
  for (let i = 0; i < 5; i++) {
    const cid = slotOrders[i]?.card?.cardId;
    const isFixedCard = CARDS[cid]?.category === 'judgement' || cid === 'dream_wake';
    if (!isFixedCard) movableIndices.push(i);
  }
  const availableTargets = [...movableIndices];
  const nextOrders = slotOrders.map((o) => ({ ...o }));
  for (const srcIdx of movableIndices) {
    const pickPos = Math.floor(rng() * availableTargets.length);
    const dstIdx = availableTargets.splice(pickPos, 1)[0];
    const src = slotOrders[srcIdx];
    nextOrders[dstIdx] = {
      ...src,
      attackFruit: fixedFruits[dstIdx].attackFruit,
      defenseFruit: fixedFruits[dstIdx].defenseFruit,
    };
  }
  return nextOrders;
}

export function triggerChaosTimeDesyncIfNeeded(match) {
  if (!match || match.phase === 'finished') return;
  const rng = match.rng;
  const logs = match.roundStartLogs || (match.roundStartLogs = []);

  for (const pid of ['p1', 'p2']) {
    if (match.phase === 'finished') break;
    const p = match.players[pid];
    const opp = match.players[pid === 'p1' ? 'p2' : 'p1'];
    if (p.trait !== 'dream' || p.dream.stage !== 'deep_sleep' || p.dream.branch !== 'chaos') continue;
    if (rng() >= 0.3) continue;

    // Shuffle both players' regular hand cards while preserving judgement slots and Chronos fruits
    match.placements.p1 = shuffleRegularSlotsKeepingJudgementAndFruits(match.placements.p1, rng);
    match.placements.p2 = shuffleRegularSlotsKeepingJudgementAndFruits(match.placements.p2, rng);

    p.dream.remnant += 2;
    opp.dream.disturb += 2;
    logs.push({
      kind: 'dream',
      text: `${p.name}【邏輯崩壞】觸發 30% 時間錯配！雙方一般手牌隨機重排（審判格與時序果牌留原格），${p.name} +2【殘夢】、${opp.name} +2【擾夢】並受 8 點暗傷！`,
    });
    dealPassiveDamage(p, opp, 8, 'dark', {
      round: match.round,
      rng,
      logs,
      label: `${p.name}【時間錯配】`,
    });

    if (p.dream.sleepiness > 5) {
      p.dream.sleepiness -= 5;
      logs.push({
        kind: 'dream',
        text: `${p.name} 支付 5 層【睡意】（剩 ${p.dream.sleepiness} 層）`,
      });
    } else {
      const had = p.dream.sleepiness;
      p.dream.sleepiness = 0;
      logs.push({
        kind: 'dream',
        text: `${p.name}【睡意】${had < 5 ? `僅剩 ${had} 層不足扣除` : '耗盡歸零'}（不扣血上限），於第 1 行動開始前退出【深度休眠】並發動《起床氣》！`,
      });
      castDreamWakeUpAnger(p, opp, match, logs);
    }

    resolveRevivesAndDeath(match, logs);
  }
}

// =========================================================================
// 異界一 v1.1 【異界空間】 Activation, Matthew Roll & Slot-10 Execution
// =========================================================================

export const OTHERWORLD_DOMAIN_NAMES = {
  mirror: '異界空間．鏡影',
  folklore: '異界空間．怪談',
  maze: '異界空間．迷域',
};

export function getOtherworldDomainCandidates(player) {
  if (!player || player.trait !== 'otherworld' || player.otherworld.domainUsed) return [];
  const { mirror, rule, endless } = player.otherworld;
  const maxVal = Math.max(mirror, rule, endless);
  if (maxVal < 5) return [];
  const out = [];
  if (mirror === maxVal) out.push('mirror');
  if (rule === maxVal) out.push('folklore');
  if (endless === maxVal) out.push('maze');
  return out;
}

export function activateOtherworldDomain(match, ownerPid, domainType, trigger = 'full_hand') {
  const owner = match.players[ownerPid];
  const oppPid = ownerPid === 'p1' ? 'p2' : 'p1';
  const opp = match.players[oppPid];
  const rng = match.rng || Math.random;
  const logs = match.roundStartLogs || (match.roundStartLogs = []);

  // 1. Clear ALL 【汙染】 marks on both players (all zones)
  clearAllPollutionOnPlayer(owner);
  clearAllPollutionOnPlayer(opp);

  owner.otherworld.domainUsed = true;
  owner.otherworld.pendingDesperateLock = false;

  const stacks =
    domainType === 'mirror'
      ? owner.otherworld.mirror
      : domainType === 'folklore'
        ? owner.otherworld.rule
        : owner.otherworld.endless;
  const tier = Math.max(1, Math.min(4, Math.floor(stacks / 5)));

  // 2. Build domain-specific structures
  let shadows = 0;
  let tabooCards = [];
  let mazeSlots = [];

  if (domainType === 'mirror') {
    shadows = tier;
  } else if (domainType === 'folklore') {
    // v1.1 Q3: Union of BASE cards actually present in p1 & p2 initial 60-card decklists!
    const baseUnion = new Set();
    for (const pl of [owner, opp]) {
      for (const [cid, cnt] of Object.entries(pl.deckList || {})) {
        if (cnt > 0 && CARDS[cid]?.isBase) baseUnion.add(cid);
      }
    }
    const pool = Array.from(baseUnion);
    shuffleInPlace(pool, rng);
    tabooCards = pool.slice(0, Math.min(tier, pool.length));
  } else if (domainType === 'maze') {
    const slotPool = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    shuffleInPlace(slotPool, rng);
    mazeSlots = slotPool.slice(0, tier).sort((a, b) => a - b);
  }

  match.otherworldDomain = {
    ownerPid,
    type: domainType,
    tier,
    totalSlots: 10,
    elapsedSlots: 0,
    shadows,
    tabooCards,
    mazeSlots,
  };

  // 3. Condition 2 desperate penalty (+5 resentment to owner)
  if (trigger === 'desperate') {
    owner.otherworld.resentment += 5;
  }

  // 4. Round bonus resentment to opponent (>=5: +1, >=10: +1 more = +2 total)
  let roundBonus = 0;
  if (match.round >= 5) roundBonus += 1;
  if (match.round >= 10) roundBonus += 1;
  if (roundBonus > 0) {
    opp.otherworld.resentment += roundBonus;
  }

  // 5. Convert ALL 【怨念】 1:1 into 【苦痛】 on both players
  owner.otherworld.pain += owner.otherworld.resentment;
  owner.otherworld.resentment = 0;
  opp.otherworld.pain += opp.otherworld.resentment;
  opp.otherworld.resentment = 0;

  // 6. Owner base opening pain: fixed +3 (v1.1)
  owner.otherworld.pain += 3;

  // 7. Floor check (0 -> 1)
  if (owner.otherworld.pain <= 0) owner.otherworld.pain = 1;
  if (opp.otherworld.pain <= 0) opp.otherworld.pain = 1;

  const extraDetail =
    domainType === 'mirror'
      ? `召喚 ${shadows} 隻「鏡中影魔」`
      : domainType === 'folklore'
        ? `公開禁忌牌：${tabooCards.map((id) => `《${CARDS[id]?.name || id}》`).join('、')}`
        : `公開【迷航】格：${mazeSlots.map((s) => `第 ${s + 1} 格`).join('、')}`;

  logs.push({
    kind: 'otherworld',
    text: `${owner.name} 展開【${OTHERWORLD_DOMAIN_NAMES[domainType]}】（持續 10 行動｜${extraDetail}）！雙方【苦痛】起手：${owner.name} ${owner.otherworld.pain} 層 vs ${opp.name} ${opp.otherworld.pain} 層${
      trigger === 'desperate' ? '（絕境代價 +5 怨念）' : ''
    }${roundBonus > 0 ? `（輪次加碼敵 +${roundBonus} 怨念）` : ''}`,
  });

  match.pendingOtherworldChoice = null;
}

function rollMatthewTarget(owner, opp, rng) {
  const sum = owner.otherworld.pain + opp.otherworld.pain;
  const pOwner = sum > 0 ? owner.otherworld.pain / sum : 0.5;
  return rng() < pOwner ? owner : opp;
}

function enforcePainFloor(player, logs) {
  if (player.otherworld.pain <= 0) {
    player.otherworld.pain = 1;
    logs.push({
      kind: 'otherworld',
      text: `${player.name}【苦痛】歸零觸發保底機制，立即補回 1 層！`,
    });
  }
}

// Resolve a single slot (0..4) simultaneously for p1 and p2
export function resolveSlot(match, slotIdx) {
  activeSlotDmgTracker = { p1: false, p2: false };
  activeMatchRef = match;
  activeSlotFinWorkDr = { p1: 0, p2: 0 };
  try {
    return resolveSlotInner(match, slotIdx);
  } finally {
    activeSlotDmgTracker = null;
    activeMatchRef = null;
    activeSlotFinWorkDr = null;
  }
}

function resolveSlotInner(match, slotIdx) {
  const rng = match.rng;
  const { p1, p2 } = match.players;
  const o1 = match.placements.p1[slotIdx];
  const o2 = match.placements.p2[slotIdx];
  const logs = [];
  const players = { p1, p2 };
  const orders = { p1: o1, p2: o2 };
  const oppOf = { p1: 'p2', p2: 'p1' };

  const report = {
    round: match.round,
    slotIndex: slotIdx,
    p1Card: o1.card,
    p2Card: o2.card,
    p1Order: o1,
    p2Order: o2,
    logs,
    hpBefore: { p1: p1.hp, p2: p2.hp },
    hpAfter: { p1: p1.hp, p2: p2.hp },
    summary: { p1: '', p2: '' },
  };

  // Per-slot scratchpad for each player
  const ctx = {};
  for (const pid of ['p1', 'p2']) {
    const p = players[pid];
    const order = orders[pid];
    const magicMode = order.magicMode || null;
    const effectiveCardId =
      magicMode === 'disguise' && order.disguiseCardId ? order.disguiseCardId : order.card.cardId;
    ctx[pid] = {
      pid,
      player: p,
      enemy: players[oppOf[pid]],
      order,
      card: order.card,
      cardId: effectiveCardId,
      origCardId: order.card.cardId,
      magicMode,
      isMysterySkill: magicMode === 'mystery_skill',
      magicPerfectDodge: false,
      nullified: false,
      fizzled: false,
      judgementCollision: false,
      // 善惡一 effective mark for this play
      effectiveVsMark: order.card.vsMark || null,
      // Attack info
      attack: null, // { rawBase, preDefDmg, element, undodgeable, ignoreDarkShield, isHandCard, source, eclipsePhase, eclipseStacks, waterHeal, tianqingK, isPhysBase }
      // Repay info (時序一)
      repaidDebt: false,
      // Defense info
      guardActive: false,
      dodgeActive: false,
      shieldElement: null,
      shieldElements: [],
      invincibleBasic: false,
      invincibleFull: false,
      defenseFruit: null, // { mode: 'physical'|element, blockedDmg: 0 }
      // Results tracking
      directDmgTaken: 0,
      directEnemyCardDmgTaken: 0, // 夢貘一: ONLY enemy card damage (excludes summons, demons, radiation, reflect)
      nonMatchingShieldDirectDmg: 0, // 夢貘一: non-matching direct enemy card dmg when holding element_shield
      shieldBlockedMatching: false,
      reflectDmgTaken: 0,
      totalDmgTaken: 0,
      dealtAttackDmg: 0,
      blockedAnyAttack: false,
      blockedRawDmgSum: 0,
      didActiveAttack: false,
      didActiveHeal: false,
      healCancelledByJudgement: false,
      attackCancelledByJudgement: false,
      moonPhaseAtStart: p.trait === 'moon' ? p.moon.phases[slotIdx] : 'day',
      // 夢貘一 per-slot tracking
      dreamWasEnhancedAtStart:
        p.trait === 'dream' && (p.dream.stage === 'sleep' || p.dream.stage === 'deep_sleep'),
      dreamChaosSlotHeal: 0,
      dreamChaosOnlyOneSleepinessAtStart: false,
      dreamChaosUsedDrThisSlot: false,
      dreamScheduledDreamWakeEnd: false,
      dreamUsedDreamWakeCard: false,
      dreamEnhancedShieldBonus: false,
      dreamEnhancedHealBonus: false,
      dreamEnhancedHealPenalty: false,
    };
  }

  // =========================================================================
  // STEP 0 (Dream Step 1): 【輻射】 Start-of-Slot Poison DoT & 【邏輯崩壞】 Slot-Start Heal
  // =========================================================================
  let anyRadiationTick = false;
  for (const pid of ['p1', 'p2']) {
    const p = players[pid];
    const opp = players[oppOf[pid]];
    if (p.dream.radiations.length > 0) {
      anyRadiationTick = true;
      const stacks = p.dream.radiations.length;
      const rawPoison = 3 * stacks;
      for (const r of p.dream.radiations) r.remainingTurns -= 1;
      p.dream.radiations = p.dream.radiations.filter((r) => r.remainingTurns > 0);
      const mult = getPassiveDefensePercentMult(p, 'poison', true);
      const dealt = applyHpDamage(p, opp, cleanNum(rawPoison * mult), { round: match.round, logs });
      recordMagicRewindDamage(p, 'poison', dealt);
      ctx[pid].totalDmgTaken = cleanNum(ctx[pid].totalDmgTaken + dealt);
      logs.push({
        kind: 'dream',
        text: `${p.name}【輻射】（${stacks} 層）行動開始跳毒，承受 ${fmtNum(dealt)} 點不可淨化／不吃盾毒傷（剩 ${p.dream.radiations.length} 層）`,
      });
    }
  }
  if (anyRadiationTick && resolveRevivesAndDeath(match, logs)) {
    report.hpAfter = { p1: p1.hp, p2: p2.hp };
    return report;
  }

  for (const pid of ['p1', 'p2']) {
    const p = players[pid];
    if (p.trait === 'dream' && p.dream.stage === 'deep_sleep' && p.dream.branch === 'chaos') {
      if (p.dream.sleepiness === 1) {
        ctx[pid].dreamChaosOnlyOneSleepinessAtStart = true;
      }
      if (p.dream.sleepiness >= 1) {
        p.dream.sleepiness -= 1;
        ctx[pid].dreamChaosSlotHeal = 2.5;
        logs.push({
          kind: 'dream',
          text: `${p.name}【邏輯崩壞】消耗 1【睡意】（剩 ${p.dream.sleepiness}），排定本格回復 2.5 血`,
        });
      }
    }
  }

  // Track existing timers BEFORE this slot creates new ones (for 時序一 Step 6)
  const existingChronosState = {
    p1: {
      hadTimeFlaw: p1.chronos.timeFlawTurns > 0,
      existingDebtIds: new Set(p1.chronos.debts.map((d) => d.id)),
      existingMarkSlots: new Set(p1.chronos.timeMarks.map((m) => m.uid)),
    },
    p2: {
      hadTimeFlaw: p2.chronos.timeFlawTurns > 0,
      existingDebtIds: new Set(p2.chronos.debts.map((d) => d.id)),
      existingMarkSlots: new Set(p2.chronos.timeMarks.map((m) => m.uid)),
    },
  };

  // Record existing armorBreak / shackle / beimingShield / shadowSplit / daze / drowsy before new ones are applied
  const hadControl = {
    p1: {
      armorBreak: p1.armorBreakTurns > 0,
      shackle: p1.shackleTurns > 0,
      beiming: p1.constellation.beimingShieldTurns > 0,
      shadowSplit: p1.virtueSin.shadowSplitTurns > 0,
      daze: p1.dream.dazeTurns > 0,
      drowsy: p1.trait === 'dream' && p1.dream.stage === 'awake' && p1.dream.drowsyTurns > 0,
    },
    p2: {
      armorBreak: p2.armorBreakTurns > 0,
      shackle: p2.shackleTurns > 0,
      beiming: p2.constellation.beimingShieldTurns > 0,
      shadowSplit: p2.virtueSin.shadowSplitTurns > 0,
      daze: p2.dream.dazeTurns > 0,
      drowsy: p2.trait === 'dream' && p2.dream.stage === 'awake' && p2.dream.drowsyTurns > 0,
    },
  };

  // =========================================================================
  // STEP 1: Action Nullification, Judgement Collision, 聖人 Purify/墮化, 無敵, 天傾, 時序 【因】 Repay
  // =========================================================================

  // 1a-0. 異界一 Step 1: Track played cards for round transmission, 三色標記轉化, & 敵方汙染牌 +1【怨念】
  if (!match.owRoundTracker) {
    match.owRoundTracker = {
      p1: { pollutedPlayed: 0, playedDeckCards: [] },
      p2: { pollutedPlayed: 0, playedDeckCards: [] },
    };
  }
  const OW_COLOR_MAP = {
    mirror: { field: 'mirror', label: '鏡面', evoName: '汙染．鏡影' },
    define: { field: 'rule', label: '定義', evoName: '汙染．規則' },
    chaos: { field: 'endless', label: '混亂', evoName: '汙染．無盡' },
  };
  for (const pid of ['p1', 'p2']) {
    const c = ctx[pid];
    const p = c.player;
    const isDerived = Boolean(CARDS[c.cardId]?.isDerived);
    if (!isDerived) {
      match.owRoundTracker[pid].playedDeckCards.push(c.card);
      if (c.card.polluted) match.owRoundTracker[pid].pollutedPlayed += 1;
    }

    // 三色標記轉化: 【異界一】 plays card with BOTH polluted AND owColor
    if (p.trait === 'otherworld' && c.card.polluted && c.card.owColor && OW_COLOR_MAP[c.card.owColor]) {
      const info = OW_COLOR_MAP[c.card.owColor];
      c.card.owColor = null;
      if (p.otherworld[info.field] < 20) {
        p.otherworld[info.field] += 1;
      }
      logs.push({
        kind: 'otherworld',
        text: `${p.name} 打出【汙染＋${info.label}】《${CARDS[c.cardId].name}》，轉化獲得 +1【${info.evoName}】（共 ${p.otherworld[info.field]} 層）`,
      });
    }

    // Enemy playing a polluted card gains +1 【怨念】!
    const pollutedByOpp =
      c.card.polluted &&
      ((c.card.pollutedBy && c.card.pollutedBy !== pid) || (!c.card.pollutedBy && p.trait !== 'otherworld'));
    if (pollutedByOpp) {
      p.otherworld.resentment += 1;
      logs.push({
        kind: 'otherworld',
        text: `${p.name} 打出【汙染】牌《${CARDS[c.cardId].name}》，自身累積 +1【怨念】（共 ${p.otherworld.resentment} 層）`,
      });
    }
  }

  // 1a. Judgement Collision check (both players have 審判一 & same judgement slot)
  if (
    p1.trait === 'judgement' &&
    p2.trait === 'judgement' &&
    p1.judgement.currentSlot === slotIdx &&
    p2.judgement.currentSlot === slotIdx
  ) {
    ctx.p1.nullified = true;
    ctx.p2.nullified = true;
    ctx.p1.judgementCollision = true;
    ctx.p2.judgementCollision = true;
    logs.push({
      kind: 'judgement',
      text: `雙方同時指定第 ${slotIdx + 1} 格為審判格，觸發「審判撞格無效」！`,
    });
  }

  // 1b. Check incoming nextActionNullified (Full Moon 月相強化 / 玄武 Ice Freeze)
  for (const pid of ['p1', 'p2']) {
    const c = ctx[pid];
    const p = c.player;
    if (p.nextActionNullified) {
      const src = p.nextActionNullifySource;
      p.nextActionNullified = false;
      p.nextActionNullifySource = null;

      // Exceptions:
      // - 善惡一 《無敵》 is immune to Full Moon 月相強化 & Ice Freeze nullification
      // - 審判一 derived judgement cards cannot be nullified by Full Moon 月相強化 (nor Ice Freeze per FAQ)
      const isJudgeCard = CARDS[c.cardId]?.category === 'judgement';
      if (c.cardId === 'invincible') {
        logs.push({
          kind: 'virtue',
          text: `${p.name}《無敵》絕對抗性免疫行動無效化！`,
        });
      } else if (isJudgeCard && src === 'moon') {
        logs.push({
          kind: 'judgement',
          text: `滿月《月相強化》無法無效化審判格手牌《${CARDS[c.cardId].name}》！`,
        });
      } else if (!c.nullified) {
        c.nullified = true;
        logs.push({
          kind: 'control',
          text: `${p.name} 本格行動《${CARDS[c.cardId].name}》遭到${src === 'ice' ? '冰屬性凍結' : '滿月《月相強化》'}無效化！`,
        });
      }
    }
  }

  // 1b-2. 夢貘一 【迷離】 45% nullify non-derived regular hand cards
  for (const pid of ['p1', 'p2']) {
    const c = ctx[pid];
    const p = c.player;
    if (c.nullified || !hadControl[pid].daze) continue;
    if (!CARDS[c.cardId]?.isDerived && rng() < 0.45) {
      c.nullified = true;
      logs.push({
        kind: 'dream',
        text: `${p.name} 處於【迷離】狀態（45% 觸發），一般手牌《${CARDS[c.cardId].name}》無效化！`,
      });
    }
  }

  // 1b-2b. 魔術一 識破整格無效化（被《揭露》貼中【破綻】的【謎底】格）
  for (const pid of ['p1', 'p2']) {
    const c = ctx[pid];
    const p = c.player;
    if (!c.nullified && c.order.magicCaughtNullified) {
      c.nullified = true;
      logs.push({
        kind: 'magic',
        text: `${p.name} 第 ${slotIdx + 1} 格【謎底】遭敵方《揭露》識破，整格完全無效化！`,
      });
    }
  }

  // 1b-3. 金融一 v1.1 【工作時刻】 DR lock (only if card is NOT nullified & tagged 'work')
  for (const pid of ['p1', 'p2']) {
    const c = ctx[pid];
    const p = c.player;
    if (!c.nullified && p.trait === 'finance' && c.card.finTag === 'work' && p.finance.utility > 0) {
      activeSlotFinWorkDr[pid] = getFinanceWorkDR(p);
    }
  }

  // 1c. 善惡一: 【聖人】 playing 【殺戮】 mark purification / 墮化 check
  for (const pid of ['p1', 'p2']) {
    const c = ctx[pid];
    const p = c.player;
    if (c.nullified || p.trait !== 'virtue_sin') continue;
    if (p.virtueSin.state === 'saint' && c.effectiveVsMark === 'slaughter') {
      if (rng() < 0.5) {
        c.effectiveVsMark = 'justice';
        logs.push({ kind: 'virtue', text: `${p.name}【聖人】50% 淨化成功！《${CARDS[c.cardId].name}》轉為【正義】標記` });
      } else if (p.virtueSin.merit >= 6) {
        p.virtueSin.merit -= 5;
        c.effectiveVsMark = 'justice';
        logs.push({
          kind: 'virtue',
          text: `${p.name}【聖人】消耗 5 功德（剩 ${p.virtueSin.merit}）強制將《${CARDS[c.cardId].name}》轉為【正義】`,
        });
      } else {
        triggerCorruption(p, c.enemy, rng, logs);
      }
    }
  }

  // 1d. 善惡一: 《無敵》 activation (spend 10 merit if merit >= 11) & 【天傾】 declaration
  for (const pid of ['p1', 'p2']) {
    const c = ctx[pid];
    const p = c.player;
    if (c.nullified || p.trait !== 'virtue_sin') continue;

    if (c.cardId === 'invincible') {
      if (p.virtueSin.merit >= 11) {
        p.virtueSin.merit -= 10;
        c.invincibleFull = true;
        logs.push({
          kind: 'virtue',
          text: `${p.name} 打出《無敵》，消耗 10 功德（剩 ${p.virtueSin.merit}）開啟全手牌傷害免疫！`,
        });
      } else {
        c.invincibleBasic = true;
        logs.push({
          kind: 'virtue',
          text: `${p.name} 打出《無敵》（功德 ${p.virtueSin.merit} ≤ 10，物理傷害 100% 免疫）`,
        });
      }
    }

    if (
      c.order.useTianqing &&
      c.cardId === 'basic_slash' &&
      p.virtueSin.state === 'heaven_lord' &&
      p.virtueSin.heavenMight >= 4
    ) {
      const k = p.virtueSin.heavenMight;
      p.virtueSin.heavenMight = 0;
      c.tianqingK = k;
      c.enemy.virtueSin.shadowSplitTurns = 5;
      logs.push({
        kind: 'virtue',
        text: `${p.name} 宣告終結技【天傾】（消耗 ${k} 層天威：基礎 +${3 * k}、最終 ×2），賦予 ${c.enemy.name} 5 行動【分影】！`,
      });
      if (k >= 5) {
        const overflowHeal = (k - 4) * 10;
        const healed = applyHeal(p, overflowHeal);
        logs.push({
          kind: 'heal',
          text: `${p.name}【天傾】溢層回復 +${overflowHeal} 血（實回 ${fmtNum(healed)}）`,
        });
      }
    }
  }

  // 1e. 時序一: 【因】 Debt Repayment (resolves before normal attack/defense!)
  for (const pid of ['p1', 'p2']) {
    const c = ctx[pid];
    const p = c.player;
    const opp = c.enemy;
    if (c.nullified || p.trait !== 'chronos' || !c.order.repayDebt) continue;

    if (c.cardId === 'basic_slash') {
      // Determine attack element & base dmg (consumes enchant)
      let elem = 'physical';
      let baseDmg = 3;
      let waterHeal = 0;
      if (p.enchant && p.enchant.stacks > 0) {
        elem = p.enchant.element;
        const st = p.enchant.stacks;
        if (elem === 'fire') baseDmg = 3 + 2 * st;
        else if (elem === 'water') {
          baseDmg = 3 + st;
          waterHeal = st;
        } else if (elem === 'lightning') baseDmg = 3 + st;
        p.enchant = null;
      }
      const debtType = elem === 'physical' ? 'attack' : 'attr_attack';
      const hasMatchingDebt = p.chronos.debts.some((d) => d.type === debtType);
      if (hasMatchingDebt) {
        c.repaidDebt = true;
        // Pick target time mark snapshot or live enemy state
        const marks = opp.chronos.timeMarks;
        let snap = null;
        if (marks.length > 0) {
          const chosen =
            marks.find((m) => m.slotIdx === c.order.targetTimeMark) || marks[0];
          snap = chosen.snapshot;
        } else {
          snap = captureTimeMarkSnapshot(opp);
        }
        const rawEval = computeDamageAgainstSnapshot(baseDmg, elem, snap, p);
        let repayAmt = Math.floor(rawEval);
        const origRepay = repayAmt;

        // Deduct FIFO from matching debts & enemy soulBar
        let deducted = 0;
        for (let i = 0; i < p.chronos.debts.length && repayAmt > 0; ) {
          const d = p.chronos.debts[i];
          if (d.type !== debtType) {
            i++;
            continue;
          }
          const take = Math.min(d.layers, repayAmt);
          d.layers -= take;
          repayAmt -= take;
          deducted += take;
          // Also reduce linked soulBar
          if (d.soulLinkId) {
            const link = opp.chronos.soulLinks.find((l) => l.id === d.soulLinkId);
            if (link) {
              const sTake = Math.min(link.remaining, take);
              link.remaining = cleanNum(link.remaining - sTake);
              opp.chronos.soulBar = cleanNum(Math.max(0, opp.chronos.soulBar - sTake));
            }
          }
          if (d.layers <= 0) {
            p.chronos.debts.splice(i, 1);
          } else {
            i++;
          }
        }
        // Clean up empty soul links
        opp.chronos.soulLinks = opp.chronos.soulLinks.filter((l) => l.remaining > 0);

        // Non-physical repayment grants +1 【因果閉環】
        if (elem !== 'physical') {
          p.chronos.causeLoop += 1;
        }

        // Water enchant heal still applies!
        if (waterHeal > 0) {
          c.repayWaterHeal = waterHeal;
          if (p.hp < p.maxHp) c.didActiveHeal = true;
        }

        logs.push({
          kind: 'chronos',
          text: `${p.name} 以${ELEMENTS[elem].name}《基礎劍招》還債！對快照結算 ${origRepay} 層（實際抵銷 ${deducted} 層${elem !== 'physical' ? `，+1 因果閉環 → ${p.chronos.causeLoop}` : ''}）`,
        });
      }
    } else if (c.cardId === 'guard' || c.cardId === 'element_shield') {
      const debtType = c.cardId === 'guard' ? 'defense' : 'attr_defense';
      const idx = p.chronos.debts.findIndex((d) => d.type === debtType);
      if (idx !== -1) {
        c.repaidDebt = true;
        p.chronos.debts.splice(idx, 1);
        logs.push({
          kind: 'chronos',
          text: `${p.name} 以《${CARDS[c.cardId].name}》1 比 1 抵銷 1 層【${debtType === 'defense' ? '因果．防禦' : '因果．屬性盾'}】債務！`,
        });
      }
    }
  }

  // =========================================================================
  // STEP 2: Prepare Attacks, Defenses, and Detect Violations (for 審判一)
  // =========================================================================
  for (const pid of ['p1', 'p2']) {
    const c = ctx[pid];
    const p = c.player;
    if (c.nullified || c.repaidDebt) continue;

    // Defenses
    if (c.cardId === 'guard') {
      if (p.trait === 'magic' && c.isMysterySkill) {
        // 《防禦．謎底》：當格不額外提供 100% 物擋，改標記本輪物理損傷回溯！
        p.magic.physRewindActive = true;
        logs.push({
          kind: 'magic',
          text: `${p.name} 發動《防禦．謎底》！標記本輪物理損傷回溯（第 5 格結束存活時回復整輪實受物傷）`,
        });
      } else if (hadControl[pid].armorBreak) {
        logs.push({ kind: 'control', text: `${p.name} 處於【破甲】狀態，《防禦》失效！` });
      } else {
        c.guardActive = true;
      }
    } else if (c.cardId === 'dodge') {
      if (p.trait === 'magic' && c.isMysterySkill) {
        p.magic.unlockedDodge = true;
        if (hadControl[pid].shackle) {
          logs.push({
            kind: 'magic',
            text: `${p.name} 解鎖《閃避．謎底》永久 80% 閃避，惟本格受【禁錮】影響閃避失效！`,
          });
        } else {
          c.dodgeActive = true;
          c.magicPerfectDodge = true;
          logs.push({
            kind: 'magic',
            text: `${p.name} 發動《閃避．謎底》！本格 100% 閃避並永久提升基礎《閃避》機率至 80%！`,
          });
        }
      } else if (hadControl[pid].shackle) {
        logs.push({ kind: 'control', text: `${p.name} 處於【禁錮】狀態，《閃避》失效！` });
      } else {
        c.dodgeActive = true;
      }
    } else if (c.cardId === 'element_shield') {
      if (p.trait === 'magic' && c.isMysterySkill) {
        // 《屬性盾．謎底》：改標記本輪元素損傷回溯（排除審判神罰與無屬性真傷）！
        p.magic.elemRewindActive = true;
        logs.push({
          kind: 'magic',
          text: `${p.name} 發動《屬性盾．謎底》！標記本輪元素損傷回溯（第 5 格結束存活時回復整輪合法實受元素傷）`,
        });
      } else {
        const elems =
          c.magicMode === 'disguise' && c.order.disguiseShieldElement
            ? [c.order.disguiseShieldElement]
            : getOrderShieldElements(c.order);
        c.shieldElements = elems.length > 0 ? elems : ['fire'];
        c.shieldElement = c.shieldElements[0];
      }
    }

    // 時序一 《防禦．果》 attachment (0-action)
    if (
      p.trait === 'chronos' &&
      c.order.defenseFruit &&
      !p.chronos.defenseFruitUsedRound
    ) {
      const dfMode = c.order.defenseFruit.mode || 'physical';
      p.chronos.defenseFruitUsedRound = true;
      if (dfMode === 'physical' && hadControl[pid].armorBreak) {
        c.defenseFruit = { mode: dfMode, active: false, blockedDmg: 0 };
        logs.push({ kind: 'chronos', text: `${p.name} 附掛物理《防禦．果》，但受【破甲】影響失效！` });
      } else {
        c.defenseFruit = { mode: dfMode, active: true, blockedDmg: 0 };
        logs.push({
          kind: 'chronos',
          text: `${p.name} 附掛《防禦．果》（${dfMode === 'physical' ? '物理防禦' : ELEMENTS[dfMode].name + '盾'}）`,
        });
      }
    }

    // Active Heal detection (for 審判一 禁止治療)
    if (c.cardId === 'heal' || c.cardId === 'discern' || c.cardId === 'dream_big_heal') {
      if (p.hp < p.maxHp) c.didActiveHeal = true;
    }

    // Attacks
    if (c.cardId === 'basic_slash') {
      // 夢貘一 【力大無窮】 【夢遊】《基礎劍招》 check
      if (
        p.trait === 'dream' &&
        p.dream.stage === 'deep_sleep' &&
        p.dream.branch === 'power' &&
        c.card.dreamWalk
      ) {
        if (p.dream.sleepiness >= 4) {
          const pre = p.dream.sleepiness;
          p.dream.sleepiness -= 4;
          c.card.dreamWalk = false;
          const raw = Math.max(10, 20 - Math.floor(pre / 2));
          c.didActiveAttack = true;
          c.attack = {
            rawBase: raw,
            element: 'dark',
            undodgeable: false,
            ignoreDarkShield: true,
            isHandCard: true,
            source: 'dream_entangle',
          };
          logs.push({
            kind: 'dream',
            text: `${p.name}【力大無窮】耗 4【睡意】（消耗前 ${pre} 層，保留附魔），【夢遊】劍招轉為《夢影交纏》（${raw} 暗傷，無視暗盾）！`,
          });
          continue;
        } else {
          const rem = p.dream.sleepiness;
          p.dream.sleepiness = 0;
          p.dream.remnant += rem;
          c.card.dreamWalk = false;
          c.dreamScheduledDreamWakeEnd = true;
          logs.push({
            kind: 'dream',
            text: `${p.name}【力大無窮】【睡意】不足 4 層（${rem} 層轉為【殘夢】），正常打出《基礎劍招》並預約格末發動《夢醒時分》！`,
          });
        }
      }

      c.didActiveAttack = true;
      let elem = 'physical';
      let baseFixed = 3;
      let enchantExtra = 0;
      let waterHeal = 0;
      let isLightningEnchant = false;

      // 白虎宮: 基礎劍招固定基礎 +1
      if (p.trait === 'constellation' && p.constellation.palace === 'baihu') {
        baseFixed = 4;
      }
      // 魔術一: 《基礎劍招．謎底》當格 6 基傷並永久 +1（3->4）
      if (p.trait === 'magic') {
        if (c.isMysterySkill) {
          baseFixed = 6;
          p.magic.unlockedSlash = true;
          logs.push({ kind: 'magic', text: `${p.name} 發動《基礎劍招．謎底》（當格 6 基傷，永久劍招基礎 +1）！` });
        } else if (p.magic.unlockedSlash) {
          baseFixed = 4;
        }
      }

      if (p.enchant && p.enchant.stacks > 0) {
        elem = p.enchant.element;
        const st = p.enchant.stacks;
        if (elem === 'fire') enchantExtra = 2 * st;
        else if (elem === 'water') {
          enchantExtra = st;
          waterHeal = st;
          if (p.hp < p.maxHp) c.didActiveHeal = true;
        } else if (elem === 'lightning') {
          enchantExtra = st + (p.enchant.lightningExtraBonus || 0);
          isLightningEnchant = true;
        }
        // 魔術一 《水附魔．謎底》混疊流水層數
        if (p.enchant.waterBonusStacks > 0) {
          enchantExtra += p.enchant.waterBonusStacks;
          waterHeal += p.enchant.waterBonusStacks;
          if (p.hp < p.maxHp) c.didActiveHeal = true;
        }
        p.enchant = null;
      } else if (p.trait === 'magic' && p.magic.unlockedFire) {
        // 魔術一 《火附魔．謎底》永久被動：無其他附魔時自動附加 1 層火焰附魔（轉火 +2）
        elem = 'fire';
        enchantExtra = 2;
      }

      // 月華一: baseFixed multiplied by phase mult (enchantExtra does NOT multiply!)
      if (p.trait === 'moon') {
        const phaseMult = MOON_PHASES[c.moonPhaseAtStart]?.mult || 1;
        baseFixed = cleanNum(baseFixed * phaseMult);
      }

      // 善惡一 【天傾】: add 3*k to base before multipliers
      let rawBase = cleanNum(baseFixed + enchantExtra);
      if (c.tianqingK) {
        rawBase = cleanNum(rawBase + 3 * c.tianqingK);
      }

      // 星宿一 Element conversion & mutation (when pure physical)
      if (elem === 'physical' && p.trait === 'constellation') {
        if (p.constellation.nextPhysToFire) {
          elem = 'fire';
          p.constellation.nextPhysToFire = false;
          logs.push({ kind: 'constellation', text: `${p.name}【朱雀．翼】將本次物理劍招轉為火屬性！` });
        } else if (getSpirit(p, 'qinglong')) {
          elem = 'wood';
        } else if (getSpirit(p, 'xuanwu')) {
          elem = 'water';
        }
      }

      // 星宿一 Wood->Wind / Water->Ice mutation
      if (p.trait === 'constellation') {
        if (elem === 'wood' && p.constellation.palace === 'qinglong') {
          const ch = Math.min(1, 0.1 * p.constellation.fourSymbols.wood);
          if (ch > 0 && rng() < ch) {
            elem = 'wind';
            logs.push({ kind: 'constellation', text: `${p.name} 木傷觸發【木轉風變異】！` });
          }
        } else if (elem === 'water' && p.constellation.palace === 'xuanwu') {
          const ch = Math.min(1, 0.03 * p.constellation.fourSymbols.water);
          if (ch > 0 && rng() < ch) {
            elem = 'ice';
            logs.push({ kind: 'constellation', text: `${p.name} 水傷觸發【水轉冰變異】！` });
          }
        }
      }

      // 星宿一 palace flat additions
      if (p.trait === 'constellation') {
        if (elem === 'wood' && hasActiveMansion(p, 'ql_jiao')) rawBase += 1;
        if (elem === 'physical' && hasActiveMansion(p, 'bh_kui')) rawBase += 1;
        if (elem === 'fire' && hasActiveMansion(p, 'zq_jing')) rawBase += 1;
      }

      // 白虎 physical crit
      let didCrit = false;
      if (elem === 'physical' && p.trait === 'constellation' && p.constellation.palace === 'baihu') {
        const metal = p.constellation.fourSymbols.metal;
        const critChance = Math.min(1, 0.25 + 0.025 * metal + (hasActiveMansion(p, 'bh_zi') ? 0.05 : 0));
        if (rng() < critChance) {
          didCrit = true;
          const critMult = 1 + 0.5 + 0.05 * metal + (hasActiveMansion(p, 'bh_shen') ? 0.1 : 0);
          rawBase = cleanNum(rawBase * critMult);
          logs.push({ kind: 'constellation', text: `${p.name} 觸發白虎暴擊（×${fmtNum(critMult)}）！` });
        }
      }

      c.attack = {
        rawBase,
        element: elem,
        undodgeable: false,
        ignoreDarkShield: false,
        ignoreLightningShield: p.trait === 'magic' && p.magic.unlockedLightning && elem === 'lightning',
        isHandCard: true,
        source: 'basic_slash',
        waterHeal,
        didCrit,
        tianqingK: c.tianqingK || 0,
        isLightningEnchant,
      };
    } else if (c.cardId === 'dream_nuke') {
      c.didActiveAttack = true;
      c.attack = {
        rawBase: 10,
        element: 'fire',
        undodgeable: false,
        ignoreDarkShield: false,
        isHandCard: true,
        source: 'dream_nuke',
      };
    } else if (c.cardId === 'dream_wake') {
      c.didActiveAttack = true;
      c.dreamUsedDreamWakeCard = true;
      const dist = c.enemy.dream.disturb;
      const slp = p.dream.sleepiness;
      c.enemy.dream.disturb = 0;
      p.dream.sleepiness = 0;
      const raw = cleanNum(10 + 2 * dist + 1.5 * slp);
      c.attack = {
        rawBase: raw,
        element: 'dark',
        undodgeable: true,
        ignoreDarkShield: true,
        ignoreAllActiveDefenses: true,
        ignoreJudgementCancel: true,
        isHandCard: true,
        source: 'dream_wake',
      };
      logs.push({
        kind: 'dream',
        text: `${p.name} 施放《夢，該醒了》！消耗敵方 ${dist} 擾夢與自身 ${slp} 睡意，造成 ${fmtNum(raw)} 點無視防閃盾暗傷！`,
      });
    } else if (c.cardId === 'pollution_spread') {
      c.didActiveAttack = true;
      c.attack = {
        rawBase: 3,
        element: 'poison',
        undodgeable: false,
        ignoreDarkShield: false,
        isHandCard: true,
        source: 'pollution_spread',
      };
    } else if (c.cardId === 'end_is_near') {
      c.didActiveAttack = true;
      let elem = 'physical';
      let rawBase = 1;
      let waterHeal = 0;
      let isLightningEnchant = false;
      if (p.enchant && p.enchant.stacks > 0) {
        elem = p.enchant.element;
        const st = p.enchant.stacks;
        if (elem === 'fire') rawBase = 1 + 2 * st;
        else if (elem === 'water') {
          rawBase = 1 + st;
          waterHeal = st;
          if (p.hp < p.maxHp) c.didActiveHeal = true;
        } else if (elem === 'lightning') {
          rawBase = 1 + st;
          isLightningEnchant = true;
        }
        p.enchant = null;
      }
      c.attack = {
        rawBase,
        element: elem,
        undodgeable: false,
        ignoreDarkShield: false,
        isHandCard: true,
        source: 'end_is_near',
        waterHeal,
        isLightningEnchant,
      };
    } else if (c.cardId === 'divine_smite') {
      c.didActiveAttack = true;
      c.attack = {
        rawBase: 2,
        element: 'lightning',
        undodgeable: true,
        ignoreDarkShield: false,
        isHandCard: true,
        source: 'divine_smite',
      };
    } else if (c.cardId === 'eclipse_codex') {
      if (p.trait !== 'moon' || c.moonPhaseAtStart === 'day') {
        c.fizzled = true;
        logs.push({ kind: 'moon', text: `${p.name} 處於【白晝】，打出的《蝕月禁典》空轉！` });
      } else {
        c.didActiveAttack = true;
        const n = p.moon.stacks;
        p.moon.stacks = 0;
        const ph = MOON_PHASES[c.moonPhaseAtStart];
        const base = n >= 1 ? 3 : 2;
        const coeff = c.moonPhaseAtStart === 'full' ? 3 : c.moonPhaseAtStart === 'crescent' ? 2 : 1;
        const rawBase = cleanNum(base * ph.mult + coeff * n);
        c.attack = {
          rawBase,
          element: 'dark',
          undodgeable: c.moonPhaseAtStart === 'full' && n >= 31,
          ignoreDarkShield: c.moonPhaseAtStart === 'full',
          isHandCard: true,
          source: 'eclipse_codex',
          eclipsePhase: c.moonPhaseAtStart,
          eclipseStacks: n,
        };
        logs.push({
          kind: 'moon',
          text: `${p.name} 於【${ph.name}】消耗 ${n} 層【月】施放《蝕月禁典》（基礎暗傷 ${fmtNum(rawBase)}）`,
        });
      }
    }

    // Check if player attached 《攻擊．果》 (counts as active attack for 審判一!)
    if (
      p.trait === 'chronos' &&
      c.order.attackFruit &&
      !p.chronos.attackFruitUsedRound
    ) {
      c.didActiveAttack = true;
    }
  }

  // =========================================================================
  // STEP 3: 審判一 Judgement Resolution (before regular damage!)
  // =========================================================================
  const pendingDivinePunishments = [];
  for (const pid of ['p1', 'p2']) {
    const c = ctx[pid];
    const p = c.player;
    const ec = ctx[oppOf[pid]];
    const enemy = c.enemy;
    if (c.nullified || p.trait !== 'judgement' || p.judgement.currentSlot !== slotIdx) continue;

    const theme = p.judgement.currentTheme;
    const themeLabel = theme === 'forbid_attack' ? '禁止攻擊' : '禁止治療';
    const cardName = CARDS[c.cardId]?.name || c.cardId;

    if (c.cardId === 'judge_abstain') {
      logs.push({
        kind: 'judgement',
        text: `${p.name} 審判格公開主題【${themeLabel}】，選擇《不予評價》直接施放《神罰》（3 雷傷）！`,
      });
      pendingDivinePunishments.push({
        attackerPid: pid,
        targetPid: oppOf[pid],
        dmg: 3,
        label: `${p.name}《神罰》`,
        curseMaxHp: 0,
      });
    } else if (theme === 'forbid_attack') {
      const violated = ec.didActiveAttack;
      const hit =
        (violated && c.cardId === 'judge_guilty') ||
        (!violated && c.cardId === 'judge_innocent');

      logs.push({
        kind: 'judgement',
        text: `${p.name} 審判格公開【禁止攻擊】！出牌《${cardName}》（敵方${violated ? '有攻擊' : '未攻擊'} → ${hit ? '猜中' : '猜錯'}）`,
      });

      if (hit) {
        if (enemy.judgement.publicOpinion > 0) {
          enemy.judgement.publicOpinion -= 1;
          logs.push({
            kind: 'judgement',
            text: `${enemy.name} 消耗 1 層【輿論】反制審判！結果無效，${p.name} 反受 +1【不公】`,
          });
          addInjustice(p, enemy, 1, logs);
        } else {
          addPrestige(p, 1, logs);
          if (violated) {
            if (ec.attack?.ignoreJudgementCancel) {
              logs.push({ kind: 'dream', text: `${enemy.name}《${CARDS[ec.cardId].name}》不受敵方該行動效果影響，無視審判攻擊無效化！` });
            } else {
              ec.attackCancelledByJudgement = true;
              ec.attack = null;
              logs.push({ kind: 'judgement', text: `${enemy.name} 本格攻擊遭到審判無效化！` });
            }
          }
          const rawSanction = cleanNum(
            (4 + 3 * p.judgement.prestige) * (p.judgement.authority ? 1.2 : 1.0)
          );
          pendingDivinePunishments.push({
            attackerPid: pid,
            targetPid: oppOf[pid],
            dmg: rawSanction,
            label: `${p.name}《神罰．制裁》`,
            curseMaxHp: 0,
          });
        }
      } else {
        if (p.judgement.authority) {
          p.judgement.authority = false;
          syncMaxHp(p, enemy);
          logs.push({
            kind: 'judgement',
            text: `${p.name} 消耗【權威】標記抵銷【不公】懲罰！（保留 ${p.judgement.prestige} 層威望，上限 ${fmtNum(p.maxHp)}）`,
          });
        } else {
          addInjustice(p, enemy, 1, logs);
        }
      }
    } else if (theme === 'forbid_heal') {
      const violated = ec.didActiveHeal;
      let selfHeal = 3;
      if (violated && c.cardId === 'judge_guilty') {
        selfHeal = 5;
        ec.healCancelledByJudgement = true;
        logs.push({
          kind: 'judgement',
          text: `${p.name} 審判格公開【禁止治療】，以《有罪》抓中敵方回血！回 5 血、無效敵回血並施放《神罰．詛咒》`,
        });
        pendingDivinePunishments.push({
          attackerPid: pid,
          targetPid: oppOf[pid],
          dmg: 5,
          label: `${p.name}《神罰．詛咒》`,
          curseMaxHp: 5,
        });
      } else if (!violated && c.cardId === 'judge_innocent') {
        selfHeal = 4;
        logs.push({
          kind: 'judgement',
          text: `${p.name} 審判格公開【禁止治療】，以《無罪》猜中敵未回血！回復 4 血`,
        });
      } else {
        logs.push({
          kind: 'judgement',
          text: `${p.name} 審判格公開【禁止治療】，出牌《${cardName}》未抓中，回復 3 血`,
        });
      }
      c.judgementHeal = selfHeal;
    }
  }

  // =========================================================================
  // STEP 4: Resolve Main Attacks vs Defenses, Reflect, On-Hit Triggers, Divine Punishments
  // =========================================================================
  const pendingReflects = []; // { targetPid, attackerPid, amount }
  const pendingWaterHeals = []; // { pid, amount }

  for (const pid of ['p1', 'p2']) {
    const c = ctx[pid];
    const ec = ctx[oppOf[pid]];
    const atk = c.attack;
    if (!atk) continue;

    const p = c.player;
    const def = ec.player;

    // 善惡一 無相影魔 【嘲諷】 check
    if (p.virtueSin.tauntedByShadow) {
      p.virtueSin.tauntedByShadow = false;
      logs.push({
        kind: 'demon',
        text: `${p.name} 受【嘲諷】影響，本次攻擊改打在《無相影魔》上（對 ${def.name} 造成 0 傷）！`,
      });
      continue;
    }

    // Track water enchant heal (triggers on attack execution unless cancelled by judgement)
    if (atk.waterHeal > 0 && !c.healCancelledByJudgement) {
      pendingWaterHeals.push({ pid, amount: atk.waterHeal });
    }

    // Step 4a: Attacker-side pre-defense modifiers (helper allows re-evaluating with Base v1.3 Lightning +2 on failed dodge)
    let consumedEmptyShieldMinus2 = false;
    if (def.dream.nextEnemyAtkMinus2 && atk.isHandCard) {
      def.dream.nextEnemyAtkMinus2 = false;
      consumedEmptyShieldMinus2 = true;
      logs.push({
        kind: 'dream',
        text: `${def.name} 強化《屬性盾》空盾效果生效，使 ${p.name} 本次攻擊傷害 -2！`,
      });
    }

    const isFinLeisureAtk = p.trait === 'finance' && c.card.finTag === 'leisure' && atk.isHandCard;
    const isFinFireLeisure = isFinLeisureAtk && p.finance.fireActive;

    const evalPreDefDmg = (lightningDodgeBonus = 0) => {
      // 金融一 v1.1 【休閒時刻】 攻傷增幅 +4.5% × U（上限 +170%）；雷附魔抓閃避 +2 不吃此倍率！
      let baseWithLeisure = atk.rawBase;
      if (isFinLeisureAtk && p.finance.utility > 0) {
        baseWithLeisure = cleanNum(baseWithLeisure * (1 + getFinanceLeisureAtkBonus(p)));
      }
      let dmg = cleanNum(baseWithLeisure + lightningDodgeBonus);
      // 夢貘一 【睡意朦朧】 (awake): own attack dmg -1 (min 0)
      if (hadControl[pid].drowsy) {
        dmg = Math.max(0, cleanNum(dmg - 1));
      }
      // 夢貘一 強化《屬性盾》空盾: next enemy attack -2 (min 0)
      if (consumedEmptyShieldMinus2) {
        dmg = Math.max(0, cleanNum(dmg - 2));
      }
      // 時序一 v1.2 【時隙破綻】 +4 flat before 【因果閉環】 & %
      if (def.chronos.timeFlawTurns > 0) {
        dmg = cleanNum(dmg + 4);
      }
      // 時序一 v1.2 【因果閉環】 +4% per stack (uncapped), after +4 & before enemy % DR
      if (p.trait === 'chronos' && p.chronos.causeLoop > 0) {
        dmg = cleanNum(dmg * (1 + 0.04 * p.chronos.causeLoop));
      }
      // 善惡一 【超渡】
      if (p.virtueSin.salvation > 0) {
        dmg = cleanNum(dmg * Math.max(0, 1 - 0.02 * p.virtueSin.salvation));
      }
      // 星宿一 attacker final dmg multipliers
      if (p.trait === 'constellation') {
        if (hasActiveMansion(p, 'ql_fang')) dmg = cleanNum(dmg * 1.015);
        if (atk.element === 'physical' && hasActiveMansion(p, 'bh_wei')) dmg = cleanNum(dmg * 1.1);
        if (atk.element === 'fire' && hasActiveMansion(p, 'zq_xing')) dmg = cleanNum(dmg * 1.05);
      }
      // 善惡一 【天傾】 ×2
      if (atk.tianqingK) {
        dmg = cleanNum(dmg * 2);
      }
      return dmg;
    };

    let preDefDmg = evalPreDefDmg(0);

    // Raw damage sum for 天界之主 《無敵》 threshold (>=3 / >=10)
    const rawForInvincible = atk.rawBase;

    // Step 4b: Active Defense checks (無敵, 防禦, 防禦．果, 閃避, 屬性盾)
    let blocked = false;
    let blockedReason = '';
    let blockedByKind = '';
    let guardPierceRatio = 0; // 白虎．婁 10% pierce against Guard
    let fireShieldPierceRatio = 0; // 金融一 FIRE 40% pierce against matching Element Shield (no reflect!)

    if (!atk.ignoreAllActiveDefenses) {
      // 1) 《無敵》
      if (ec.invincibleFull) {
        blocked = true;
        blockedReason = '《無敵》（全免）';
        blockedByKind = 'invincible';
      } else if (ec.invincibleBasic && atk.element === 'physical') {
        blocked = true;
        blockedReason = '《無敵》（物理免疫）';
        blockedByKind = 'invincible';
      }

      // 2) 時序一 《防禦．果》
      if (!blocked && ec.defenseFruit && ec.defenseFruit.active) {
        const df = ec.defenseFruit;
        const matches =
          (df.mode === 'physical' && atk.element === 'physical') ||
          (df.mode !== 'physical' && df.mode === atk.element);
        if (matches) {
          if (df.mode === 'dark' && atk.ignoreDarkShield) {
            logs.push({ kind: 'moon', text: `暗傷穿盾效果無視 ${def.name} 的暗屬性《防禦．果》！` });
          } else {
            blocked = true;
            blockedReason = `《防禦．果》`;
            blockedByKind = 'defense_fruit';
            const estDmg = cleanNum(preDefDmg * getPassiveDefensePercentMult(def, atk.element, false));
            df.blockedDmg = cleanNum(df.blockedDmg + estDmg);
          }
        }
      }

      // 3) Base 《防禦》
      if (!blocked && ec.guardActive) {
        const xwBlocksWater = def.trait === 'constellation' && def.constellation.palace === 'xuanwu';
        if (atk.element === 'physical' || (xwBlocksWater && atk.element === 'water')) {
          if (atk.element === 'physical' && hasActiveMansion(p, 'bh_lou')) {
            guardPierceRatio = 0.1;
            logs.push({ kind: 'constellation', text: `${p.name}【白虎．婁】穿透 ${def.name}《防禦》10% 物理傷害！` });
          } else {
            blocked = true;
            blockedReason = '《防禦》';
            blockedByKind = 'guard';
          }
          if (xwBlocksWater) {
            const healed = applyHeal(def, 1);
            if (healed > 0) {
              logs.push({ kind: 'constellation', text: `${def.name}【北宮．玄武】成功格擋回復 1 血` });
            }
          }
        }
      }

      // 4) Base 《屬性盾》 (supports multi-element for 異界一 【汙染．無盡】 & 35% reflect in 夢貘一)
      if (!blocked && ec.shieldElements.includes(atk.element)) {
        if (atk.element === 'dark' && atk.ignoreDarkShield) {
          logs.push({ kind: 'moon', text: `${p.name} 暗傷直接穿透 ${def.name} 暗屬性盾（不擋不反傷）！` });
        } else if (atk.element === 'lightning' && atk.ignoreLightningShield) {
          logs.push({ kind: 'magic', text: `${p.name}《雷附魔．謎底》永久無視 ${def.name} 雷屬性盾且不觸發反傷！` });
        } else if (
          atk.element === 'wood' &&
          p.trait === 'constellation' &&
          p.constellation.palace === 'qinglong' &&
          rng() < 0.2
        ) {
          logs.push({ kind: 'constellation', text: `${p.name}【東宮．青龍】20% 木傷破盾觸發！穿透木屬性盾` });
        } else if (isFinFireLeisure) {
          // 金融一 v1.1 FIRE 【休閒】攻擊撞上對應《屬性盾》：造成 40% 穿透傷害且完全不觸發反彈傷害！
          fireShieldPierceRatio = 0.4;
          logs.push({
            kind: 'finance',
            text: `${p.name}【財富自由 FIRE】穿透 ${def.name} 的${ELEMENTS[atk.element].name}盾 40% 傷害且免除反傷！`,
          });
        } else {
          blocked = true;
          blockedByKind = 'element_shield';
          ec.shieldBlockedMatching = true;
          const refRate = ec.dreamWasEnhancedAtStart ? 0.35 : 0.1;
          blockedReason = `${ec.dreamWasEnhancedAtStart ? '強化' : ''}${ELEMENTS[atk.element].name}盾`;
          const reflectAmt = cleanNum(preDefDmg * refRate);
          if (reflectAmt > 0) {
            pendingReflects.push({ targetPid: pid, attackerPid: oppOf[pid], amount: reflectAmt, rate: refRate });
          }
        }
      }

      // 5) Base 《閃避》 (+ Base v1.3 《雷電附魔》 failed-dodge +2 fixed Lightning dmg!)
      if (!blocked && ec.dodgeActive) {
        if (atk.undodgeable) {
          logs.push({ kind: 'attack', text: `${p.name} 攻擊無法被閃避！` });
        } else {
          const dodgeRate = computeEffectiveDodgeRate(def, p, {
            element: atk.element,
            moonPhase: c.moonPhaseAtStart,
            eclipseNewMoonStacks: atk.eclipsePhase === 'new' ? atk.eclipseStacks : 0,
            magicPerfectDodge: ec.magicPerfectDodge,
          });
          if (rng() < dodgeRate) {
            blocked = true;
            blockedByKind = 'dodge';
            blockedReason = `《閃避》（${(dodgeRate * 100).toFixed(1)}%）`;
          } else {
            logs.push({
              kind: 'defense',
              text: `${def.name}《閃避》判定失敗（機率 ${(dodgeRate * 100).toFixed(1)}%）`,
            });
            if (atk.isLightningEnchant) {
              preDefDmg = evalPreDefDmg(2);
              logs.push({
                kind: 'damage',
                text: `${p.name}《雷電附魔》捕捉閃避失敗，額外造成固定 +2 點雷屬性傷害！`,
              });
            }
          }
        }
      }
    }

    if (blocked) {
      ec.blockedAnyAttack = true;
      ec.blockedRawDmgSum = cleanNum(ec.blockedRawDmgSum + rawForInvincible);
      logs.push({
        kind: 'defense',
        text: `${def.name} 以${blockedReason}完全擋下 ${p.name} 的${ELEMENTS[atk.element].name}攻擊！`,
      });
      // 異界一 《汙染蔓延》反汙染：被毒屬性盾或閃避擋下且不在空間內 → 立即汙染敵方該張防禦牌！
      if (
        atk.source === 'pollution_spread' &&
        !match.otherworldDomain &&
        (blockedByKind === 'element_shield' || blockedByKind === 'dodge')
      ) {
        ec.card.polluted = true;
        ec.card.pollutedBy = pid;
        logs.push({
          kind: 'otherworld',
          text: `${p.name}《汙染蔓延》反汙染觸發！${def.name} 的《${CARDS[ec.cardId].name}》被附加【汙染】標記！`,
        });
      }
      // 善惡一 【惡魔／魔界之主】 >= 10 血池 when attack blocked/dodged: permanently -1 enemy MaxHP!
      if (
        p.trait === 'virtue_sin' &&
        (p.virtueSin.state === 'demon' || p.virtueSin.state === 'demon_lord') &&
        p.virtueSin.bloodPool >= 10
      ) {
        reducePermanentMaxHp(def, 1, p);
        logs.push({
          kind: 'demon',
          text: `${p.name} 血池 ≥ 10 層，攻擊被擋轉為永久削減 ${def.name} 1 點最大血量上限（賦予【祭品】）`,
        });
      }
      continue;
    }

    // Step 4c: Passive flat DR (玄武 spirit, 朱雀．張, 夢貘一 branches), then % DR, then 血池 & 你猜我在哪
    let finalDmg = preDefDmg;
    if (guardPierceRatio > 0) {
      finalDmg = cleanNum(finalDmg * guardPierceRatio);
    }

    // 夢貘一 《你猜我在哪》 check (only on direct hand card attacks that don't ignore slot effects)
    let hideZeroed = false;
    let hideMult = 1;
    if (def.dream.hideSlot !== null && atk.isHandCard && !atk.ignoreAllActiveDefenses) {
      if (def.dream.hideSlot !== slotIdx) {
        hideZeroed = true;
        finalDmg = 0;
        logs.push({
          kind: 'dream',
          text: `${def.name}《你猜我在哪》躲藏成功（非選定格），${p.name} 本次本體傷害歸 0！`,
        });
      } else {
        hideMult = 2.5;
        logs.push({
          kind: 'dream',
          text: `${p.name} 抓中 ${def.name}《你猜我在哪》躲藏格（第 ${slotIdx + 1} 格），本體傷害 ×2.5！`,
        });
      }
    }

    if (!hideZeroed) {
      // 夢貘一 【力大無窮】 <= 5 direct enemy card dmg => flat -1
      if (
        def.trait === 'dream' &&
        def.dream.stage === 'deep_sleep' &&
        def.dream.branch === 'power' &&
        atk.isHandCard &&
        finalDmg > 0 &&
        finalDmg <= 5
      ) {
        finalDmg = Math.max(0, cleanNum(finalDmg - 1));
        logs.push({ kind: 'dream', text: `${def.name}【力大無窮】承受 ≤5 本體傷，固定減免 1 點傷害` });
      }

      // 夢貘一 【邏輯崩壞】 attacked (max 1/slot): -1 sleepiness -> -3 dmg & +2 disturb
      if (
        def.trait === 'dream' &&
        def.dream.stage === 'deep_sleep' &&
        def.dream.branch === 'chaos' &&
        atk.isHandCard &&
        !ec.dreamChaosUsedDrThisSlot
      ) {
        ec.dreamChaosUsedDrThisSlot = true;
        p.dream.disturb += 2;
        if (!ec.dreamChaosOnlyOneSleepinessAtStart && def.dream.sleepiness >= 1) {
          def.dream.sleepiness -= 1;
          finalDmg = Math.max(0, cleanNum(finalDmg - 3));
          logs.push({
            kind: 'dream',
            text: `${def.name}【邏輯崩壞】耗 1【睡意】（剩 ${def.dream.sleepiness}）減傷 -3 並附加 ${p.name} +2【擾夢】`,
          });
        } else {
          logs.push({
            kind: 'dream',
            text: `${def.name}【邏輯崩壞】睡意不足減傷（優先行動回血），仍附加 ${p.name} +2【擾夢】`,
          });
        }
      }

      // 玄武 summon flat DR (only if not under 破甲 & not inside 【異界空間】)
      if (def.trait === 'constellation') {
        const xwSpirit = !match.otherworldDomain ? getSpirit(def, 'xuanwu') : null;
        if (xwSpirit && !hadControl[oppOf[pid]].armorBreak) {
          const prob = xwSpirit.heaven ? 0.8 : 0.5;
          if (rng() < prob) {
            const red = xwSpirit.heaven ? 7 : 5;
            const addW = xwSpirit.heaven ? 8 : 5;
            finalDmg = Math.max(0, cleanNum(finalDmg - red));
            def.constellation.fourSymbols.water += addW;
            logs.push({
              kind: 'constellation',
              text: `${def.name}《${xwSpirit.heaven ? '天靈．玄武' : '玄武'}》觸發防禦！減傷 ${red} 並疊 +${addW}【四象．水】`,
            });
          }
        }
        if (atk.element === 'fire' && hasActiveMansion(def, 'zq_zhang')) {
          finalDmg = Math.max(0, cleanNum(finalDmg - 3));
        }
      }

      // Passive % DR / Vulnerability
      let defMult = getPassiveDefensePercentMult(def, atk.element, false);
      // 異界一 v1.1 【汙染．無盡】 >2 層：打出《屬性盾》未擋到對應屬性時，額外乘法減傷 4%/層（上限 40%）
      if (
        def.trait === 'otherworld' &&
        def.otherworld.endless > 2 &&
        ec.shieldElements.length > 0 &&
        !atk.ignoreAllActiveDefenses
      ) {
        const endlessDr = Math.min(0.4, (def.otherworld.endless - 2) * 0.04);
        defMult *= 1 - endlessDr;
        logs.push({
          kind: 'otherworld',
          text: `${def.name}【汙染．無盡】《屬性盾》未擋減傷 -${Math.round(endlessDr * 100)}% 生效！`,
        });
      }
      // 金融一 v1.1 FIRE 【休閒】攻擊：穿透敵方 40% 常駐被動減傷（有效減傷率 = 原減傷率 × 0.6）
      if (isFinFireLeisure && defMult < 1) {
        const origDr = 1 - defMult;
        defMult = cleanNum(1 - origDr * 0.6);
      }
      finalDmg = cleanNum(finalDmg * defMult);

      // 金融一 v1.1 FIRE 40% 穿盾倍率（免反傷）
      if (fireShieldPierceRatio > 0) {
        finalDmg = cleanNum(finalDmg * fireShieldPierceRatio);
      }

      // 善惡一 【血池】 flat + floor(bloodPool / 10) AFTER % multipliers
      if (
        p.trait === 'virtue_sin' &&
        (p.virtueSin.state === 'demon' || p.virtueSin.state === 'demon_lord') &&
        p.virtueSin.bloodPool >= 10
      ) {
        const bpBonus = Math.floor(p.virtueSin.bloodPool / 10);
        finalDmg = cleanNum(finalDmg + bpBonus);
      }

      // 《你猜我在哪》 chosen-slot ×2.5 final multiplier
      if (hideMult !== 1) {
        finalDmg = cleanNum(finalDmg * hideMult);
      }
    }

    const dealt = applyHpDamage(def, p, finalDmg, { round: match.round, logs });
    recordMagicRewindDamage(def, atk.element, dealt);
    ec.directDmgTaken = cleanNum(ec.directDmgTaken + dealt);
    ec.totalDmgTaken = cleanNum(ec.totalDmgTaken + dealt);
    c.dealtAttackDmg = cleanNum(c.dealtAttackDmg + dealt);
    if (dealt > 0 && atk.isHandCard) {
      ec.directEnemyCardDmgTaken = cleanNum(ec.directEnemyCardDmgTaken + dealt);
      if (ec.shieldElements.length > 0 && !ec.shieldElements.includes(atk.element)) {
        ec.nonMatchingShieldDirectDmg = cleanNum(ec.nonMatchingShieldDirectDmg + dealt);
      }
    }

    logs.push({
      kind: 'damage',
      text: `${p.name}《${CARDS[c.cardId].name}》對 ${def.name} 造成 ${fmtNum(dealt)} 點${ELEMENTS[atk.element].name}傷害！`,
    });

    // 金融一 v1.1 FIRE 固定無屬性真傷 min(10, 0.18 × U)（僅未遭防禦/閃避/無敵歸零且非躲藏歸 0 時觸發）
    let finTrueDealt = 0;
    if (isFinFireLeisure && !hideZeroed) {
      const trueAmt = getFinanceFireTrueDmg(p);
      if (trueAmt > 0) {
        finTrueDealt = applyHpDamage(def, p, trueAmt, { round: match.round, logs });
        ec.directDmgTaken = cleanNum(ec.directDmgTaken + finTrueDealt);
        ec.totalDmgTaken = cleanNum(ec.totalDmgTaken + finTrueDealt);
        c.dealtAttackDmg = cleanNum(c.dealtAttackDmg + finTrueDealt);
        if (finTrueDealt > 0) {
          ec.directEnemyCardDmgTaken = cleanNum(ec.directEnemyCardDmgTaken + finTrueDealt);
        }
        logs.push({
          kind: 'finance',
          text: `${p.name}【財富自由 FIRE】附加 ${fmtNum(finTrueDealt)} 點無屬性固定真實傷害！`,
        });
      }
    }

    // 金融一 v1.1 【休閒】副業變現：主動攻擊造成實傷 >0 時即時 +$2 生活現金（每輪上限 $6）
    if (isFinLeisureAtk && cleanNum(dealt + finTrueDealt) > 0 && p.finance.sideHustleRound < 6) {
      p.finance.sideHustleRound = cleanNum(p.finance.sideHustleRound + 2);
      p.finance.cash = cleanNum(p.finance.cash + 2);
      logs.push({
        kind: 'finance',
        text: `${p.name}【休閒】命中觸發副業變現 +$2 生活現金（本輪副業 $${fmtNum(p.finance.sideHustleRound)} / $6）`,
      });
    }

    // 異界一 《終焉將至》: Final actual HP damage >= 5 -> +1 【怨念】 (or +1 【苦痛】 inside 【異界空間】)
    if (atk.source === 'end_is_near' && dealt >= 5) {
      if (match.otherworldDomain) {
        def.otherworld.pain += 1;
        logs.push({
          kind: 'otherworld',
          text: `${p.name}《終焉將至》實傷達 ${fmtNum(dealt)}（≥5），空間內為 ${def.name} 附加 +1【苦痛】（共 ${def.otherworld.pain}）！`,
        });
      } else {
        def.otherworld.resentment += 1;
        logs.push({
          kind: 'otherworld',
          text: `${p.name}《終焉將至》實傷達 ${fmtNum(dealt)}（≥5），為 ${def.name} 附加 +1【怨念】（共 ${def.otherworld.resentment}）！`,
        });
      }
    }

    if (dealt > 0) {
      // 月華一 弦月《蝕月禁典》 permanently reduce enemy MaxHP by 10% of actual dmg
      if (atk.source === 'eclipse_codex' && atk.eclipsePhase === 'crescent') {
        const drop = cleanNum(dealt * 0.1);
        reducePermanentMaxHp(def, drop, p);
        logs.push({
          kind: 'moon',
          text: `弦月《蝕月禁典》永久降低 ${def.name} 最大血量上限 ${fmtNum(drop)} 點（新上限 ${fmtNum(def.maxHp)}）`,
        });
      }

      // 星宿一 On-Hit triggers
      if (p.trait === 'constellation') {
        // 青龍: Wood/Wind card dmg >0 => +1 四象木; Wind => 20% lifesteal
        if (p.constellation.palace === 'qinglong' && (atk.element === 'wood' || atk.element === 'wind')) {
          p.constellation.fourSymbols.wood += 1;
          if (atk.element === 'wind') {
            const lh = applyHeal(p, cleanNum(dealt * 0.2));
            if (lh > 0) logs.push({ kind: 'heal', text: `${p.name} 風傷吸血回復 ${fmtNum(lh)} 血` });
          }
        }
        // 玄武: Water dmg > 10 => +2 MaxHP; Ice dmg > 0 => freeze next action & clear 四象水
        if (p.constellation.palace === 'xuanwu') {
          if (atk.element === 'water' && dealt > 10) {
            p.baseMaxHp = cleanNum(p.baseMaxHp + 2);
            syncMaxHp(p);
            logs.push({ kind: 'constellation', text: `${p.name} 水傷 > 10，永久 +2 最大血量上限（${fmtNum(p.maxHp)}）` });
          }
          if (atk.element === 'ice') {
            def.nextActionNullified = true;
            def.nextActionNullifySource = 'ice';
            p.constellation.fourSymbols.water = 0;
            logs.push({
              kind: 'constellation',
              text: `${p.name} 冰屬性命中！凍結 ${def.name} 下一個行動格並清空【四象．水】`,
            });
          }
        }
        // 白虎: physical hit > 0 => follow-up 2 (天靈 4) phys + 1 四象金 (disabled inside 【異界空間】)
        if (atk.element === 'physical' && !match.otherworldDomain) {
          const bhSpirit = getSpirit(p, 'baihu');
          if (bhSpirit) {
            const fBase = bhSpirit.heaven ? 4 : 2;
            // If enemy guarded with 白虎．婁 10% pierce, follow-up also pierces 10%
            let fDmg = fBase;
            if (p.constellation.palace === 'baihu') {
              const metal = p.constellation.fourSymbols.metal;
              const critCh = Math.min(1, 0.25 + 0.025 * metal + (hasActiveMansion(p, 'bh_zi') ? 0.05 : 0));
              if (rng() < critCh) {
                const cMult = 1 + 0.5 + 0.05 * metal + (hasActiveMansion(p, 'bh_shen') ? 0.1 : 0);
                fDmg = cleanNum(fDmg * cMult);
                logs.push({ kind: 'constellation', text: `${p.name} 白虎追加觸發暴擊（×${fmtNum(cMult)}）！` });
              }
            }
            p.constellation.fourSymbols.metal += 1;
            if (guardPierceRatio > 0) fDmg = cleanNum(fDmg * guardPierceRatio);
            fDmg = cleanNum(fDmg * getPassiveDefensePercentMult(def, 'physical', false));
            const fDealt = applyHpDamage(def, p, fDmg, { round: match.round, logs });
            recordMagicRewindDamage(def, 'physical', fDealt);
            ec.totalDmgTaken = cleanNum(ec.totalDmgTaken + fDealt);
            logs.push({
              kind: 'constellation',
              text: `${p.name}《${bhSpirit.heaven ? '天靈．白虎' : '白虎'}》連協追加 ${fmtNum(fDealt)} 物理傷並疊 +1【四象．金】`,
            });
          }
        }
        // 朱雀: Fire card dmg >0 => 50% +2, 50% +1 四象火
        if (p.constellation.palace === 'zhuque' && atk.element === 'fire') {
          const addF = rng() < 0.5 ? 2 : 1;
          p.constellation.fourSymbols.fire += addF;
          logs.push({ kind: 'constellation', text: `${p.name}【南宮．朱雀】火傷命中疊 +${addF}【四象．火】` });
        }
      }

      // Defender 青龍．亢: 5% when hit by phys to heal 50% of actual dmg
      if (atk.element === 'physical' && hasActiveMansion(def, 'ql_kang') && rng() < 0.05) {
        const kh = applyHeal(def, cleanNum(dealt * 0.5));
        if (kh > 0) logs.push({ kind: 'constellation', text: `${def.name}【青龍．亢】觸發回復 ${fmtNum(kh)} 血！` });
      }
    }
  }

  // Step 4d: Resolve pending Divine Punishments (審判一)
  for (const dp of pendingDivinePunishments) {
    const atkPlayer = players[dp.attackerPid];
    const defPlayer = players[dp.targetPid];
    const defCtx = ctx[dp.targetPid];
    if (defCtx.invincibleFull) {
      logs.push({ kind: 'virtue', text: `${defPlayer.name}《無敵》完全免疫 ${dp.label}！` });
      continue;
    }
    const mult = getPassiveDefensePercentMult(defPlayer, 'lightning', true);
    const finalDmg = cleanNum(dp.dmg * mult);
    const dealt = applyHpDamage(defPlayer, atkPlayer, finalDmg, { round: match.round, logs });
    defCtx.totalDmgTaken = cleanNum(defCtx.totalDmgTaken + dealt);
    if (dealt > 0) {
      defCtx.directEnemyCardDmgTaken = cleanNum(defCtx.directEnemyCardDmgTaken + dealt);
      if (defCtx.shieldElement && defCtx.shieldElement !== 'lightning') {
        defCtx.nonMatchingShieldDirectDmg = cleanNum(defCtx.nonMatchingShieldDirectDmg + dealt);
      }
    }
    logs.push({
      kind: 'judgement',
      text: `${dp.label} 對 ${defPlayer.name} 造成 ${fmtNum(dealt)} 點雷屬性傷害！`,
    });
    if (dp.curseMaxHp > 0) {
      reducePermanentMaxHp(defPlayer, dp.curseMaxHp, atkPlayer);
      logs.push({
        kind: 'judgement',
        text: `《神罰．詛咒》永久降低 ${defPlayer.name} 最大血量上限 ${dp.curseMaxHp} 點（新上限 ${fmtNum(defPlayer.maxHp)}）`,
      });
    }
  }

  // Step 4e: Apply Element Shield 10% Reflects (never trigger further reflects)
  for (const ref of pendingReflects) {
    const target = players[ref.targetPid];
    const reflector = players[ref.attackerPid];
    const mult = getPassiveDefensePercentMult(target, 'neutral', true);
    const finalRef = cleanNum(ref.amount * mult);
    const dealt = applyHpDamage(target, reflector, finalRef, { round: match.round, logs });
    ctx[ref.targetPid].reflectDmgTaken = cleanNum(ctx[ref.targetPid].reflectDmgTaken + dealt);
    ctx[ref.targetPid].totalDmgTaken = cleanNum(ctx[ref.targetPid].totalDmgTaken + dealt);
    if (dealt > 0) {
      const pct = Math.round((ref.rate || 0.1) * 100);
      logs.push({
        kind: 'damage',
        text: `${reflector.name}《屬性盾》反彈 ${pct}% 傷害 → ${target.name} 承受 ${fmtNum(dealt)} 點反傷`,
      });
    }
  }

  // =========================================================================
  // STEP 5: Active Spirit Attacks (星宿), Demon Co-op & 聖光 & 惡魔自殘 (善惡)
  // =========================================================================
  for (const pid of ['p1', 'p2']) {
    const c = ctx[pid];
    const p = c.player;
    const opp = c.enemy;
    const ec = ctx[oppOf[pid]];

    // 星宿一 active spirits: 青龍 & 朱雀 (disabled inside 【異界空間】)
    if (p.trait === 'constellation' && !match.otherworldDomain) {
      const ql = getSpirit(p, 'qinglong');
      if (ql) {
        const ch = ql.heaven ? 0.3 : 0.2;
        if (rng() < ch) {
          p.constellation.fourSymbols.wood += 1;
          dealPassiveDamage(p, opp, ql.heaven ? 7 : 5, 'wood', {
            round: match.round,
            rng,
            logs,
            label: `${p.name}《${ql.heaven ? '天靈．青龍' : '青龍'}》召喚開火`,
            allowWoodWindMutate: true,
          });
        }
      }
      const zq = getSpirit(p, 'zhuque');
      if (zq) {
        const addF = zq.heaven ? 3 : 1;
        p.constellation.fourSymbols.fire += addF;
        dealPassiveDamage(p, opp, zq.heaven ? 2 : 1, 'fire', {
          round: match.round,
          rng,
          logs,
          label: `${p.name}《${zq.heaven ? '天靈．朱雀' : '朱雀'}》召喚開火（+${addF} 四象火）`,
        });
      }
    }

    // 善惡一: Demon co-op (when dealtAttackDmg > 0), 聖光 2 Light, 惡魔自殘
    if (p.trait === 'virtue_sin' && !c.nullified) {
      const vs = p.virtueSin;
      // Demon co-op (disabled inside 【異界空間】)
      if (vs.state === 'demon_lord' && !match.otherworldDomain && c.dealtAttackDmg > 0 && vs.demons.length > 0) {
        for (const dm of vs.demons) {
          if (dm.id === 'soul_hound') {
            dealPassiveDamage(p, opp, 1, 'dark', {
              round: match.round,
              rng,
              logs,
              label: `${p.name}《噬魂犬》連協`,
            });
            const sh = applyHeal(p, 1);
            if (sh > 0) logs.push({ kind: 'heal', text: `${p.name}《噬魂犬》回復 1 血` });
          } else if (dm.id === 'skeleton') {
            dealPassiveDamage(p, opp, 2, 'dark', {
              round: match.round,
              rng,
              logs,
              label: `${p.name}《骷髏》連協`,
            });
          } else if (dm.id === 'demon_general') {
            if (!dm.chargeReady) {
              dm.chargeReady = true;
              logs.push({ kind: 'demon', text: `${p.name}《魔將》蓄力完畢（下次連協打出 5 傷）` });
            } else {
              dm.chargeReady = false;
              dealPassiveDamage(p, opp, 5, 'neutral', {
                round: match.round,
                rng,
                logs,
                label: `${p.name}《魔將》重擊連協`,
              });
            }
          } else if (dm.id === 'faceless_shadow') {
            dealPassiveDamage(p, opp, 2, 'dark', {
              round: match.round,
              rng,
              logs,
              label: `${p.name}《無相影魔》連協`,
            });
            if (dm.tauntsUsed < 3 && rng() < 0.1) {
              dm.tauntsUsed += 1;
              opp.virtueSin.tauntedByShadow = true;
              logs.push({ kind: 'demon', text: `${p.name}《無相影魔》附加【嘲諷】（第 ${dm.tauntsUsed}/3 次）！` });
            }
          } else if (dm.id === 'bone_dragon') {
            dealPassiveDamage(p, opp, 2, 'dark', {
              round: match.round,
              rng,
              logs,
              label: `${p.name}《焚世骨龍》連協`,
            });
          }
        }
      }

      // 聖人 / 天界之主 【聖光裁決】 (every 【正義】 card played => 2 Light dmg)
      if ((vs.state === 'saint' || vs.state === 'heaven_lord') && c.effectiveVsMark === 'justice') {
        dealPassiveDamage(p, opp, 2, 'light', {
          round: match.round,
          rng,
          logs,
          label: `${p.name}【聖光裁決】`,
          canBeBlockedByInvincible: true,
          defenderInvincibleFull: ec.invincibleFull,
        });
      }

      // 惡魔誤觸 【正義】 懲罰與退出
      if (vs.state === 'demon' && c.effectiveVsMark === 'justice') {
        if (vs.sin > 0) {
          vs.sin -= 1;
          applyHpDamage(p, null, 1, { bypassLock: true, countBloodPool: true, round: match.round, logs });
          logs.push({
            kind: 'demon',
            text: `${p.name}【惡魔】打出正義牌：罪孽 -1（剩 ${vs.sin}）、自傷 1 血（血池 ${fmtNum(vs.bloodPool)}）`,
          });
        } else {
          vs.state = 'none';
          vs.exitedDemon = true;
          vs.bloodPool = 0;
          opp.virtueSin.offering = 0;
          reshuffleVirtueSinMarks(p, 0.5, rng);
          logs.push({
            kind: 'demon',
            text: `${p.name}【惡魔】罪孽不足仍打出正義牌！強制退出【惡魔】，清空血池與敵方祭品`,
          });
        }
      }
    }
  }

  // =========================================================================
  // STEP 6: Heals (治療, 明辨, 流水附魔, 審判禁療回血) & Auxiliary Cards (附魔, 破甲, 禁錮, 時隙破綻, 夜幕降臨, 月相強化)
  // =========================================================================

  // 6a. Heals
  for (const wh of pendingWaterHeals) {
    const p = players[wh.pid];
    const healed = applyHeal(p, wh.amount);
    if (healed > 0) logs.push({ kind: 'heal', text: `${p.name}《流水附魔》回復 ${fmtNum(healed)} 血` });
  }
  for (const pid of ['p1', 'p2']) {
    const c = ctx[pid];
    const p = c.player;
    if (c.repayWaterHeal > 0 && !c.healCancelledByJudgement) {
      const healed = applyHeal(p, c.repayWaterHeal);
      if (healed > 0) logs.push({ kind: 'heal', text: `${p.name} 還債《流水附魔》回復 ${fmtNum(healed)} 血` });
    }
    if (c.judgementHeal > 0) {
      const healed = applyHeal(p, c.judgementHeal);
      if (healed > 0) logs.push({ kind: 'heal', text: `${p.name} 審判回血 +${fmtNum(healed)}` });
    }
    // 夢貘一 【邏輯崩壞】 scheduled slot heal (2.5 HP)
    if (c.dreamChaosSlotHeal > 0) {
      const healed = applyHeal(p, c.dreamChaosSlotHeal);
      if (healed > 0) logs.push({ kind: 'heal', text: `${p.name}【邏輯崩壞】回復 ${fmtNum(healed)} 血` });
    }
    if (!c.nullified && !c.healCancelledByJudgement) {
      if (c.cardId === 'heal') {
        if (c.dreamWasEnhancedAtStart) {
          // 夢貘一 強化《治療》: no enemy attack dmg => +5 HP (+3 sleepiness in sleep); took enemy attack dmg => +2 HP & -1 sleepiness
          if (c.directEnemyCardDmgTaken > 0) {
            const healed = applyHeal(p, 2);
            c.dreamEnhancedHealPenalty = true;
            logs.push({
              kind: 'heal',
              text: `${p.name} 強化《治療》（受敵攻擊）回復 ${fmtNum(healed)} 血（牌面扣 1【睡意】）`,
            });
          } else {
            const healed = applyHeal(p, 5);
            if (p.dream.stage === 'sleep') c.dreamEnhancedHealBonus = true;
            logs.push({
              kind: 'heal',
              text: `${p.name} 強化《治療》回復 ${fmtNum(healed)} 血${p.dream.stage === 'sleep' ? '（+3【睡意】）' : ''}`,
            });
          }
        } else {
          let healVal = c.totalDmgTaken >= 1 ? 1 : 2;
          let owNote = '';
          // 異界一 v1.1 【汙染．規則】: +1 per stack, single-heal cap = 4 HP!
          if (p.trait === 'otherworld' && p.otherworld.rule > 0) {
            const boosted = Math.min(4, healVal + p.otherworld.rule);
            if (boosted > healVal) {
              owNote = `（規則強化至 ${boosted}）`;
              healVal = boosted;
            }
          }
          const healed = applyHeal(p, healVal);
          logs.push({
            kind: 'heal',
            text: `${p.name}《治療》${c.totalDmgTaken >= 1 ? '（受 ≥1 傷減半）' : ''}${owNote}回復 ${fmtNum(healed)} 血`,
          });
        }
      } else if (c.cardId === 'dream_big_heal') {
        const healed = applyHeal(p, 15);
        logs.push({ kind: 'heal', text: `${p.name}《大回血之術》穩定回復 ${fmtNum(healed)} 血！` });
      } else if (c.cardId === 'discern') {
        const healed = applyHeal(p, 2);
        logs.push({ kind: 'heal', text: `${p.name}《明辨》穩定回復 ${fmtNum(healed)} 血` });
        if (p.trait === 'judgement' && rng() < 0.05) {
          addPrestige(p, 1, logs);
        }
      }
    }

    // 夢貘一 強化《屬性盾》 Case 1/2/3 (evaluated BEFORE end-of-slot HP baseline!)
    if (c.dreamWasEnhancedAtStart && !c.nullified && !c.repaidDebt && c.cardId === 'element_shield') {
      if (c.shieldBlockedMatching) {
        if (p.dream.stage === 'sleep') c.dreamEnhancedShieldBonus = true;
      } else if (c.nonMatchingShieldDirectDmg > 0 && p.hp > 0) {
        if (p.dream.sleepiness >= 1) {
          p.dream.sleepiness -= 1;
          const healAmt = Math.max(3, cleanNum(c.nonMatchingShieldDirectDmg * 0.5));
          const healed = applyHeal(p, healAmt);
          logs.push({
            kind: 'dream',
            text: `${p.name} 強化《屬性盾》受非指定本體傷（${fmtNum(c.nonMatchingShieldDirectDmg)}），耗 1【睡意】（剩 ${p.dream.sleepiness}）回復 ${fmtNum(healed)} 血（50% 保底 3）`,
          });
        } else {
          const healed = applyHeal(p, 2);
          logs.push({
            kind: 'dream',
            text: `${p.name} 強化《屬性盾》受非指定本體傷（0 睡意），回復 ${fmtNum(healed)} 血`,
          });
        }
      } else if (c.directEnemyCardDmgTaken === 0) {
        p.dream.nextEnemyAtkMinus2 = true;
        logs.push({
          kind: 'dream',
          text: `${p.name} 強化《屬性盾》空盾生效：敵方下一次攻擊牌傷害 -2！`,
        });
      }
    }
  }

  // 6b. Decrement EXISTING control / buff durations BEFORE new ones are applied
  for (const pid of ['p1', 'p2']) {
    const p = players[pid];
    if (hadControl[pid].armorBreak && p.armorBreakTurns > 0) p.armorBreakTurns -= 1;
    if (hadControl[pid].shackle && p.shackleTurns > 0) p.shackleTurns -= 1;
    if (hadControl[pid].beiming && p.constellation.beimingShieldTurns > 0) p.constellation.beimingShieldTurns -= 1;
    if (hadControl[pid].shadowSplit && p.virtueSin.shadowSplitTurns > 0) p.virtueSin.shadowSplitTurns -= 1;
    if (hadControl[pid].daze && p.dream.dazeTurns > 0) p.dream.dazeTurns -= 1;
    if (hadControl[pid].drowsy && p.dream.drowsyTurns > 0) p.dream.drowsyTurns -= 1;
  }

  // 6c. Non-attack auxiliary cards
  for (const pid of ['p1', 'p2']) {
    const c = ctx[pid];
    const ec = ctx[oppOf[pid]];
    const p = c.player;
    const opp = c.enemy;
    if (c.nullified || c.repaidDebt) continue;

    const enemyPurified = !ec.nullified && ec.cardId === 'purify';

    // Enchants (supports 魔術一 火/水/雷附魔．謎底!)
    const def = CARDS[c.cardId];
    if (def?.category === 'enchant') {
      const elem = def.enchantElement;
      if (p.trait === 'magic' && c.isMysterySkill) {
        if (elem === 'fire') p.magic.unlockedFire = true;
        else if (elem === 'water') p.magic.unlockedWater = true;
        else if (elem === 'lightning') p.magic.unlockedLightning = true;
      }

      if (
        elem === 'water' &&
        p.trait === 'magic' &&
        p.magic.unlockedWater &&
        p.enchant &&
        (p.enchant.element === 'fire' || p.enchant.element === 'lightning')
      ) {
        p.enchant.waterBonusStacks = (p.enchant.waterBonusStacks || 0) + 1;
        logs.push({
          kind: 'magic',
          text: `${p.name}《水附魔．謎底》疊水不重置！維持${ELEMENTS[p.enchant.element].short}×${p.enchant.stacks}，額外疊加流水 ×${p.enchant.waterBonusStacks}（+${p.enchant.waterBonusStacks} 傷與回血）`,
        });
      } else {
        if (p.enchant && p.enchant.element === elem) {
          p.enchant.stacks += 1;
        } else {
          p.enchant = { element: elem, stacks: 1, waterBonusStacks: 0, lightningExtraBonus: 0 };
        }
        if (elem === 'lightning' && p.trait === 'magic' && c.isMysterySkill) {
          p.enchant.lightningExtraBonus = (p.enchant.lightningExtraBonus || 0) + 2;
          logs.push({
            kind: 'magic',
            text: `${p.name} 發動《雷附魔．謎底》！下次劍招轉雷額外 +3 雷傷，並永久無視敵方雷屬性盾與反傷！`,
          });
        } else {
          logs.push({
            kind: c.isMysterySkill ? 'magic' : 'buff',
            text: `${p.name}《${def.name}${c.isMysterySkill ? '．謎底' : ''}》附魔層數 → ${ELEMENTS[elem].short} ×${p.enchant.stacks}${c.isMysterySkill ? '（永久謎底被動已解鎖！）' : ''}`,
          });
        }
      }
    } else if (c.cardId === 'armor_break') {
      if (enemyPurified) {
        logs.push({ kind: 'control', text: `${opp.name}《淨化》抵抗了《破甲》！` });
      } else {
        const dur = p.trait === 'constellation' && p.constellation.palace === 'qinglong' ? 2 : 1;
        opp.armorBreakTurns = Math.max(opp.armorBreakTurns, dur);
        logs.push({ kind: 'control', text: `${p.name} 施加【破甲】（持續 ${dur} 行動）` });
      }
    } else if (c.cardId === 'shackle') {
      if (enemyPurified) {
        logs.push({ kind: 'control', text: `${opp.name}《淨化》抵抗了《禁錮》！` });
      } else {
        const dur = p.trait === 'constellation' && p.constellation.palace === 'qinglong' ? 2 : 1;
        opp.shackleTurns = Math.max(opp.shackleTurns, dur);
        logs.push({ kind: 'control', text: `${p.name} 施加【禁錮】（持續 ${dur} 行動）` });
      }
    } else if (c.cardId === 'time_flaw') {
      if (enemyPurified) {
        logs.push({ kind: 'control', text: `${opp.name}《淨化》抵抗了《時隙破綻》！` });
      } else {
        // Lasts current slot fruit phase + next slot + next slot fruit phase (2 remaining ticks)
        opp.chronos.timeFlawTurns = 2;
        logs.push({ kind: 'chronos', text: `${p.name} 施加【時隙破綻】（受攻擊固定 +4 傷，持續至下格果牌結束）` });
      }
    } else if (c.cardId === 'dream_nuke') {
      if (!c.attackCancelledByJudgement) {
        opp.dream.radiations.push({ id: genUid('rad'), remainingTurns: 5 });
        logs.push({
          kind: 'dream',
          text: `${p.name}《送你一顆核彈》為 ${opp.name} 附加 1 層 5 行動【輻射】（現共 ${opp.dream.radiations.length} 層）！`,
        });
      }
    } else if (c.cardId === 'dream_sleep') {
      if (enemyPurified) {
        logs.push({ kind: 'control', text: `${opp.name}《淨化》抵抗了《你，去睡覺》的【迷離】！` });
      } else {
        opp.dream.dazeTurns = Math.max(opp.dream.dazeTurns, 4);
        logs.push({
          kind: 'dream',
          text: `${p.name}《你，去睡覺》對 ${opp.name} 施加 4 行動【迷離】（一般手牌 45% 無效化）！`,
        });
      }
    } else if (c.cardId === 'nightfall') {
      if (p.trait !== 'moon' || p.moon.stacks < 1) {
        c.fizzled = true;
        logs.push({ kind: 'moon', text: `${p.name}【月】不足 1 層，《夜幕降臨》空轉！` });
      } else {
        p.moon.stacks -= 1;
        p.moon.nightfallCount += 1;
        if (!p.moon.isNight) {
          p.moon.isNight = true;
          const rolledNames = [];
          for (let k = slotIdx + 1; k < 5; k++) {
            p.moon.phases[k] = rollMoonPhase(rng);
            rolledNames.push(`#${k + 1}${MOON_PHASES[p.moon.phases[k]].short}`);
          }
          logs.push({
            kind: 'moon',
            text: `${p.name} 耗 1【月】發動《夜幕降臨》！白晝反轉夜幕（抽得 ${rolledNames.join(' ') || '無剩餘格'}），本輪閃避率 ×1.3`,
          });
        } else {
          logs.push({
            kind: 'moon',
            text: `${p.name} 耗 1【月】發動《夜幕降臨》，本輪閃避率疊乘 ×1.3（共 ${p.moon.nightfallCount} 次）`,
          });
        }
      }
    } else if (c.cardId === 'moon_enhance') {
      if (p.trait !== 'moon' || c.moonPhaseAtStart === 'day' || slotIdx >= 4 || p.moon.stacks < 2) {
        c.fizzled = true;
        logs.push({ kind: 'moon', text: `${p.name} 條件不符，《月相強化》空轉！` });
      } else {
        p.moon.stacks -= 2;
        const nextPhase = p.moon.phases[slotIdx + 1];
        if (nextPhase === 'new') {
          p.moon.phases[slotIdx + 1] = 'crescent';
          logs.push({ kind: 'moon', text: `${p.name} 耗 2【月】《月相強化》：第 ${slotIdx + 2} 格新月→弦月！` });
        } else if (nextPhase === 'crescent') {
          p.moon.phases[slotIdx + 1] = 'full';
          logs.push({ kind: 'moon', text: `${p.name} 耗 2【月】《月相強化》：第 ${slotIdx + 2} 格弦月→滿月！` });
        } else if (nextPhase === 'full') {
          if (p.moon.stacks >= 2) {
            p.moon.stacks -= 2;
            opp.nextActionNullified = true;
            opp.nextActionNullifySource = 'moon';
            logs.push({
              kind: 'moon',
              text: `${p.name} 合計耗 4【月】滿月《月相強化》！使 ${opp.name} 第 ${slotIdx + 2} 格行動無效化！`,
            });
          } else {
            logs.push({
              kind: 'moon',
              text: `${p.name} 耗 2【月】但無額外 2【月】可支付，不觸發敵方行動無效化`,
            });
          }
        }
      }
    }
    // 魔術一 四類功能基礎牌（治療／淨化／破甲／禁錮）謎底強化：同步執行原卡效果 ＋ 永久 +10 最大血量上限與即時回 10 血！
    if (
      p.trait === 'magic' &&
      c.isMysterySkill &&
      (c.cardId === 'heal' || c.cardId === 'purify' || c.cardId === 'armor_break' || c.cardId === 'shackle')
    ) {
      p.baseMaxHp = cleanNum(p.baseMaxHp + 10);
      syncMaxHp(p);
      const bonusH = applyHeal(p, 10);
      logs.push({
        kind: 'magic',
        text: `${p.name} 發動《${CARDS[c.cardId].name}．謎底》！最大血量上限永久 +10（→ ${fmtNum(p.maxHp)}）並即時回復 ${fmtNum(bonusH)} 血！`,
      });
    }
  }

  // =========================================================================
  // STEP 7: 時序一 Fruit Resolution (Step 5 of Chronos) & Timers/Defaults (Step 6)
  // =========================================================================
  for (const pid of ['p1', 'p2']) {
    const c = ctx[pid];
    const p = c.player;
    const opp = c.enemy;
    const ec = ctx[oppOf[pid]];
    if (p.trait !== 'chronos') continue;

    // 7a. Finalize 《防禦．果》 debt creation
    if (c.defenseFruit) {
      const df = c.defenseFruit;
      const dType = df.mode === 'physical' ? 'defense' : 'attr_defense';
      p.chronos.debts.push({
        id: genUid('debt'),
        type: dType,
        layers: 1,
        remainingTurns: 10, // defense debt is always 10 turns
        blockedDmg: df.blockedDmg,
        soulLinkId: null,
      });
      logs.push({
        kind: 'chronos',
        text: `${p.name} 產生 1 層【${dType === 'defense' ? '因果．防禦' : '因果．屬性盾'}】債務（實擋 ${fmtNum(df.blockedDmg)}，10 行動）`,
      });
    }

    // 7b. Resolve attached 《攻擊．果》 (after both main actions; if not cancelled by judgement)
    if (
      c.order.attackFruit &&
      !p.chronos.attackFruitUsedRound &&
      !c.nullified
    ) {
      const af = c.order.attackFruit;
      const X = Math.max(1, Math.floor(Number(af.amount) || 1));
      const elem = af.element || 'physical';
      p.chronos.attackFruitUsedRound = true;

      if (c.attackCancelledByJudgement) {
        logs.push({ kind: 'judgement', text: `${p.name} 附掛的《攻擊．果》已被審判無效化！` });
      } else {
        // Check defender's active defenses from THIS slot (independent dodge roll!)
        let blocked = false;
        let blockSrc = '';
        if (ec.invincibleFull) {
          blocked = true;
          blockSrc = '《無敵》';
        } else if (ec.invincibleBasic && elem === 'physical') {
          blocked = true;
          blockSrc = '《無敵》（物理）';
        } else if (ec.defenseFruit && ec.defenseFruit.active && ((ec.defenseFruit.mode === 'physical' && elem === 'physical') || ec.defenseFruit.mode === elem)) {
          blocked = true;
          blockSrc = '《防禦．果》';
          ec.defenseFruit.blockedDmg = cleanNum(ec.defenseFruit.blockedDmg + X);
        } else if (ec.guardActive && (elem === 'physical' || (opp.trait === 'constellation' && opp.constellation.palace === 'xuanwu' && elem === 'water'))) {
          blocked = true;
          blockSrc = '《防禦》';
        } else if (ec.shieldElements.includes(elem)) {
          blocked = true;
          ec.shieldBlockedMatching = true;
          if (ec.dreamWasEnhancedAtStart) {
            if (opp.dream.stage === 'sleep') ec.dreamEnhancedShieldBonus = true;
            opp.dream.nextEnemyAtkMinus2 = false;
          }
          const refRate = ec.dreamWasEnhancedAtStart ? 0.35 : 0.1;
          blockSrc = `${ec.dreamWasEnhancedAtStart ? '強化' : ''}${ELEMENTS[elem].name}盾`;
          const refAmt = cleanNum(X * refRate * getPassiveDefensePercentMult(p, 'neutral', true));
          const refDealt = applyHpDamage(p, opp, refAmt, { round: match.round, logs });
          logs.push({
            kind: 'damage',
            text: `${opp.name}《屬性盾》擋下《攻擊．果》並反彈 ${Math.round(refRate * 100)}% → ${p.name} 承受 ${fmtNum(refDealt)} 傷`,
          });
        } else if (ec.dodgeActive) {
          const dr = computeEffectiveDodgeRate(opp, p, { element: elem });
          if (rng() < dr) {
            blocked = true;
            blockSrc = '《閃避》';
          }
        }

        const soulLinkId = genUid('soul');
        let actualA = 0;
        if (blocked) {
          ec.blockedAnyAttack = true;
          ec.blockedRawDmgSum = cleanNum(ec.blockedRawDmgSum + X);
          logs.push({ kind: 'chronos', text: `${p.name}《攻擊．果》（${ELEMENTS[elem].name} ${X}）遭 ${opp.name} ${blockSrc}擋下！` });
        } else {
          let fruitDmg = X;
          if (opp.dream.hideSlot !== null) {
            if (opp.dream.hideSlot !== slotIdx) {
              fruitDmg = 0;
              logs.push({ kind: 'dream', text: `${opp.name}《你猜我在哪》躲藏成功，使《攻擊．果》傷害歸 0！` });
            } else {
              fruitDmg = cleanNum(X * 2.5);
              logs.push({ kind: 'dream', text: `${p.name}《攻擊．果》抓中 ${opp.name}《你猜我在哪》躲藏格，傷害 ×2.5（${fmtNum(fruitDmg)}）！` });
            }
          }
          // Bypasses 1-HP lock and passive DR (represents damage conclusion!)
          actualA = applyHpDamage(opp, p, fruitDmg, { bypassLock: true, round: match.round, logs });
          recordMagicRewindDamage(opp, elem, actualA);
          if (actualA > 0) {
            opp.chronos.soulBar = cleanNum(opp.chronos.soulBar + actualA);
            opp.chronos.soulLinks.push({ id: soulLinkId, remaining: actualA });
            ec.directEnemyCardDmgTaken = cleanNum(ec.directEnemyCardDmgTaken + actualA);
            ec.totalDmgTaken = cleanNum(ec.totalDmgTaken + actualA);
          }
          logs.push({
            kind: 'chronos',
            text: `${p.name} 施放《攻擊．果》（${ELEMENTS[elem].name} ${X}）！${opp.name} 扣 ${fmtNum(actualA)} 血並附加 ${fmtNum(actualA)} 靈魂血條（進入【負血】）`,
          });
        }

        // Always gain X debt (10 turns, or 15 if causeLoop >= 6)
        const debtDur = p.chronos.causeLoop >= 6 ? 15 : 10;
        const dType = elem === 'physical' ? 'attack' : 'attr_attack';
        p.chronos.debts.push({
          id: genUid('debt'),
          type: dType,
          layers: X,
          remainingTurns: debtDur,
          blockedDmg: 0,
          soulLinkId: actualA > 0 ? soulLinkId : null,
        });

        // Always snapshot enemy state into Time Mark (max 2; overwrite if causeLoop >= 1 and requested)
        const snap = captureTimeMarkSnapshot(opp);
        if (opp.chronos.timeMarks.length < 2) {
          const usedSlots = new Set(opp.chronos.timeMarks.map((m) => m.slotIdx));
          const slotNum = usedSlots.has(1) ? 2 : 1;
          opp.chronos.timeMarks.push({
            uid: genUid('tm'),
            slotIdx: slotNum,
            remainingTurns: 15,
            snapshot: snap,
          });
          logs.push({
            kind: 'chronos',
            text: `拍下 ${opp.name}【時間標記${slotNum === 1 ? '一' : '二'}】快照（${snap.label}，15 行動）`,
          });
        } else if (af.overwriteSlot && p.chronos.causeLoop >= 1) {
          p.chronos.causeLoop -= 1;
          const targetIdx = opp.chronos.timeMarks.findIndex((m) => m.slotIdx === af.overwriteSlot);
          if (targetIdx !== -1) {
            opp.chronos.timeMarks[targetIdx] = {
              uid: genUid('tm'),
              slotIdx: af.overwriteSlot,
              remainingTurns: 15,
              snapshot: snap,
            };
            logs.push({
              kind: 'chronos',
              text: `${p.name} 耗 1【因果閉環】覆蓋【時間標記${af.overwriteSlot === 1 ? '一' : '二'}】快照（${snap.label}）`,
            });
          }
        }
      }
    }
  }

  // 7c. Tick EXISTING 時序 timers & resolve defaults!
  for (const pid of ['p1', 'p2']) {
    const p = players[pid];
    const opp = players[oppOf[pid]];
    const ex = existingChronosState[pid];

    // Time Flaw ticks down (if existed before this slot, or if newly created in this slot it stays 2 until next slot!)
    if (ex.hadTimeFlaw && p.chronos.timeFlawTurns > 0) {
      p.chronos.timeFlawTurns -= 1;
    }

    // Existing Time Marks tick down
    for (let i = p.chronos.timeMarks.length - 1; i >= 0; i--) {
      const m = p.chronos.timeMarks[i];
      if (!ex.existingMarkSlots.has(m.uid)) continue;
      m.remainingTurns -= 1;
      if (m.remainingTurns <= 0) {
        p.chronos.timeMarks.splice(i, 1);
        logs.push({ kind: 'chronos', text: `${p.name} 身上的【時間標記${m.slotIdx === 1 ? '一' : '二'}】到期消散` });
      }
    }

    // Existing Debts tick down
    for (let i = p.chronos.debts.length - 1; i >= 0; i--) {
      const d = p.chronos.debts[i];
      if (!ex.existingDebtIds.has(d.id)) continue;
      d.remainingTurns -= 1;
      if (d.remainingTurns <= 0) {
        p.chronos.debts.splice(i, 1);
        if (d.type === 'attack' || d.type === 'attr_attack') {
          const penaltyMax = cleanNum(d.layers * 2);
          reducePermanentMaxHp(p, penaltyMax, opp);
          let oppHeal = 0;
          if (d.soulLinkId) {
            const linkIdx = opp.chronos.soulLinks.findIndex((l) => l.id === d.soulLinkId);
            if (linkIdx !== -1) {
              const link = opp.chronos.soulLinks[linkIdx];
              const remSoul = link.remaining;
              opp.chronos.soulBar = cleanNum(Math.max(0, opp.chronos.soulBar - remSoul));
              opp.chronos.soulLinks.splice(linkIdx, 1);
              const healAmt = Math.min(d.layers, remSoul);
              if (healAmt > 0) oppHeal = applyHeal(opp, healAmt);
            }
          }
          logs.push({
            kind: 'chronos',
            text: `${p.name} 攻擊債務違約（剩 ${d.layers} 層）！最大血量永久 -${fmtNum(penaltyMax)}（新上限 ${fmtNum(p.maxHp)}）${oppHeal > 0 ? `，${opp.name} 清除靈魂血條並回復 ${fmtNum(oppHeal)} 血` : ''}`,
          });
        } else {
          const penaltyMax = cleanNum(Math.max(2, d.blockedDmg * 2));
          reducePermanentMaxHp(p, penaltyMax, opp);
          logs.push({
            kind: 'chronos',
            text: `${p.name} 防禦債務違約（實擋 ${fmtNum(d.blockedDmg)}）！最大血量永久 -${fmtNum(penaltyMax)}（新上限 ${fmtNum(p.maxHp)}）`,
          });
        }
      }
    }
  }

  // =========================================================================
  // STEP 8: 善惡一 Resource Gain (功德/罪孽/超渡/業火/天威/祭品額外罪孽) & State Promotions
  // =========================================================================
  for (const pid of ['p1', 'p2']) {
    const c = ctx[pid];
    const p = c.player;
    const opp = c.enemy;
    if (c.nullified || p.trait !== 'virtue_sin') continue;
    const vs = p.virtueSin;
    const mark = c.effectiveVsMark;
    const isDefCard = c.cardId === 'guard' || c.cardId === 'element_shield' || c.cardId === 'invincible';
    const isAtkCard = c.cardId === 'basic_slash';

    if (mark === 'justice') {
      if (vs.state === 'heaven_lord') {
        vs.merit += 2;
        if (c.cardId === 'invincible' && c.blockedAnyAttack && c.blockedRawDmgSum >= 3) {
          vs.merit += 2;
          opp.virtueSin.salvation += 2;
          const addMight = c.blockedRawDmgSum >= 10 ? 2 : 1;
          vs.heavenMight += addMight;
          logs.push({
            kind: 'virtue',
            text: `${p.name}【天界之主】《無敵》格擋成功！功德 +4（${vs.merit}）、敵超渡 +2、獲 +${addMight}【天威】（共 ${vs.heavenMight}）`,
          });
        }
      } else {
        vs.merit += 1;
        if (isDefCard && c.blockedAnyAttack) {
          vs.merit += 1;
          const addSalv = vs.state === 'saint' ? 2 : 1;
          opp.virtueSin.salvation += addSalv;
          if (vs.state === 'saint') {
            vs.saintRoundDR = true;
          }
          logs.push({
            kind: 'virtue',
            text: `${p.name} 正義格擋成功！功德 +2（${vs.merit}）、敵超渡 +${addSalv}${vs.state === 'saint' ? '、開啟本輪 20% 減傷' : ''}`,
          });
        }
      }
    } else if (mark === 'slaughter') {
      if (vs.state === 'demon_lord') {
        vs.sin += 2;
        if (isAtkCard && c.dealtAttackDmg > 0) {
          vs.sin += 2;
          opp.virtueSin.karmaFire += 1;
        }
      } else {
        vs.sin += 1;
        if (vs.state === 'demon') {
          vs.bloodPool = cleanNum(vs.bloodPool + 1);
        }
        if (isAtkCard && c.dealtAttackDmg > 0) {
          vs.sin += 1;
          opp.virtueSin.karmaFire += 1;
        }
      }
      // 【祭品】 extra sin on attack hit
      if (isAtkCard && c.dealtAttackDmg > 0 && opp.virtueSin.offering >= 5 && (vs.state === 'demon' || vs.state === 'demon_lord')) {
        const extraSin = Math.floor(opp.virtueSin.offering / 5);
        vs.sin += extraSin;
        logs.push({ kind: 'demon', text: `${opp.name}【祭品】觸發，${p.name} 額外獲得 +${extraSin}【罪孽】` });
      }
    }
  }

  // Check 善惡一 promotions
  for (const pid of ['p1', 'p2']) {
    checkVirtueSinTransitions(players[pid], players[oppOf[pid]], rng, logs);
  }

  // =========================================================================
  // STEP 9: First Death & Revive Check (before end-of-slot auto-charge & palace transitions!)
  // =========================================================================
  // Note: Discard played cards from hand to discard (non-derived)
  for (const pid of ['p1', 'p2']) {
    const p = players[pid];
    const card = ctx[pid].card;
    if (!CARDS[card.cardId]?.isDerived) {
      p.discard.push(card);
    }
  }

  if (resolveRevivesAndDeath(match, logs)) {
    report.hpAfter = { p1: p1.hp, p2: p2.hp };
    return report;
  }

  // =========================================================================
  // STEP 10: Post-Survival End-of-Slot Auto-Skills (月華蓄能, 星宿印記獲得 & 進宮/天靈/跨宮合擊)
  // =========================================================================

  // 10a. 月華一 《蓄能》 (triggers even if action was nullified!)
  for (const pid of ['p1', 'p2']) {
    const c = ctx[pid];
    const p = c.player;
    if (p.trait !== 'moon') continue;
    const actualPhase = c.moonPhaseAtStart; // Slot k's own phase at resolution (Nightfall converts k+1..5)
    const gain = MOON_PHASES[actualPhase]?.charge || 0;
    if (gain > 0) {
      p.moon.stacks += gain;
      logs.push({
        kind: 'moon',
        text: `${p.name} 自動《蓄能》（${MOON_PHASES[actualPhase].name}）獲得 +${gain}【月】（共 ${p.moon.stacks} 層）`,
      });
    }
  }

  // 10b. 星宿一 Mark Acquisition (Step 7) & Auto-Skills / Palace Transitions (Step 8)
  for (const pid of ['p1', 'p2']) {
    const c = ctx[pid];
    const p = c.player;
    const opp = c.enemy;
    if (p.trait !== 'constellation') continue;
    const cs = p.constellation;

    // Step 7: Mark acquisition if action NOT nullified & card has mansionMark
    const markId = c.card.mansionMark;
    if (!c.nullified && markId) {
      const mInfo = MANSION_BY_ID[markId];
      // 北宮．玄武: playing any marked card => +1 四象水 (+2 if xuanwu mark)
      if (cs.palace === 'xuanwu') {
        const addW = mInfo.palace === 'xuanwu' ? 2 : 1;
        cs.fourSymbols.water += addW;
      }
      if (!cs.marks.includes(markId)) {
        cs.marks.push(markId);
        syncMaxHp(p);
        logs.push({ kind: 'constellation', text: `${p.name} 獲得星宿標記【${mInfo.name}】` });
        // Instant effect ONLY if mark belongs to CURRENT palace
        if (cs.palace === mInfo.palace) {
          if (markId === 'ql_ji') {
            dealPassiveDamage(p, opp, 3, 'wood', {
              round: match.round,
              rng,
              logs,
              label: `${p.name}【青龍．箕】即時木傷`,
            });
          } else if (markId === 'xw_dou') {
            cs.fourSymbols.water += 2;
            logs.push({ kind: 'constellation', text: `${p.name}【玄武．斗】即時 +2【四象．水】` });
          } else if (markId === 'xw_shi') {
            const h = applyHeal(p, 2);
            logs.push({ kind: 'heal', text: `${p.name}【玄武．室】即時回復 ${fmtNum(h)} 血` });
          } else if (markId === 'zq_yi') {
            cs.nextPhysToFire = true;
            logs.push({ kind: 'constellation', text: `${p.name}【朱雀．翼】下次物理傷害轉為火屬性` });
          } else if (markId === 'zq_zhen') {
            cs.fourSymbols.fire += 2;
            logs.push({ kind: 'constellation', text: `${p.name}【朱雀．軫】即時 +2【四象．火】` });
          }
        }
      }
    }

    // Step 8a: 【東宮．青龍】 四象木 >= 10 => 《四海回春》
    if (cs.palace === 'qinglong' && cs.fourSymbols.wood >= 10) {
      cs.fourSymbols.wood = 1; // consume all, refund 1
      p.baseMaxHp = cleanNum(p.baseMaxHp + 20);
      syncMaxHp(p);
      const h = applyHeal(p, 10);
      logs.push({
        kind: 'constellation',
        text: `${p.name} 自動施放《四海回春》！上限 +20（${fmtNum(p.maxHp)}）、回復 ${fmtNum(h)} 血，返還 1【四象．木】`,
      });
    }

    // Step 8b: 【南宮．朱雀】 10 / 20 / 30 thresholds => 《南明神焰》
    if (cs.palace === 'zhuque') {
      for (const th of [10, 20, 30]) {
        if (!cs.fireThresholdsTriggered[th] && cs.fourSymbols.fire >= th) {
          cs.fireThresholdsTriggered[th] = true;
          dealPassiveDamage(p, opp, 10, 'fire', {
            round: match.round,
            rng,
            logs,
            label: `${p.name} 四象火達 ${th} 層觸發《南明神焰》`,
          });
        }
      }
    }

    // Step 8c: Check if any palace has all 7 marks collected!
    const completedPalace = Object.keys(PALACES).find((palId) =>
      PALACES[palId].mansions.every((m) => cs.marks.includes(m.id))
    );

    if (completedPalace) {
      if (!cs.palace) {
        // Tier 1: Enter Palace & Summon 《四靈》 (Plan B: clear ALL marks)
        cs.marks = [];
        cs.palace = completedPalace;
        syncMaxHp(p, opp);
        const pal = PALACES[completedPalace];
        logs.push({
          kind: 'constellation',
          text: `${p.name} 集齊七宿發動《四靈．${pal.short}》！清空標記進入【${pal.name}】`,
        });

        if (completedPalace === 'qinglong') {
          cs.spirits.push({ palace: 'qinglong', heaven: false });
          dealPassiveDamage(p, opp, 7, 'wood', { round: match.round, rng, logs, label: `${p.name}《四靈．青龍》進場` });
        } else if (completedPalace === 'xuanwu') {
          cs.spirits.push({ palace: 'xuanwu', heaven: false });
          const h = applyHeal(p, 5);
          logs.push({ kind: 'heal', text: `${p.name}《四靈．玄武》進場回復 ${fmtNum(h)} 血` });
        } else if (completedPalace === 'baihu') {
          cs.spirits.push({ palace: 'baihu', heaven: false });
          dealPassiveDamage(p, opp, 10, 'physical', { round: match.round, rng, logs, label: `${p.name}《四靈．白虎》進場` });
        } else if (completedPalace === 'zhuque') {
          const existingZq = getSpirit(p, 'zhuque');
          if (!existingZq) {
            cs.spirits.push({ palace: 'zhuque', heaven: false });
          } else if (existingZq.heaven) {
            existingZq.heaven = false;
            cs.fourSymbols.fire += 5;
          }
          cs.nirvana = false; // in South Palace, nirvana only active when NOT in South Palace
          dealPassiveDamage(p, opp, 5, 'fire', { round: match.round, rng, logs, label: `${p.name}《四靈．朱雀》進場` });
        }
      } else if (cs.palace === completedPalace) {
        // Tier 2: Upgrade to 《天靈》 (only if not yet heaven)
        const curSpirit = getSpirit(p, completedPalace);
        if (curSpirit && !curSpirit.heaven) {
          cs.marks = []; // Plan B: clear ALL marks, keep fourSymbols
          syncMaxHp(p, opp);
          curSpirit.heaven = true;
          const pal = PALACES[completedPalace];
          logs.push({
            kind: 'constellation',
            text: `${p.name} 再次集齊本宮七宿！升級《${pal.heavenSpiritName}》！`,
          });
          if (completedPalace === 'qinglong') {
            cs.fourSymbols.wood = 1;
            p.baseMaxHp = cleanNum(p.baseMaxHp + 20);
            syncMaxHp(p);
            const h = applyHeal(p, 10);
            logs.push({ kind: 'constellation', text: `${p.name} 升級免費施放《四海回春》！上限 +20、回 ${fmtNum(h)} 血、返 1 木` });
          } else if (completedPalace === 'xuanwu') {
            cs.beimingShieldTurns = 10;
            logs.push({ kind: 'constellation', text: `${p.name} 升級免費施放《北冥玄盾》（10 行動 25% 最終減傷）` });
            dealPassiveDamage(p, opp, 3, 'water', { round: match.round, rng, logs, label: `${p.name}《北冥玄盾》水傷` });
          } else if (completedPalace === 'baihu') {
            dealPassiveDamage(p, opp, 25, 'physical', {
              round: match.round,
              rng,
              logs,
              label: `${p.name}《虎嘯山河》`,
              allowWhiteTigerCritAndFollowup: true,
            });
            cs.fourSymbols.metal += 1;
          } else if (completedPalace === 'zhuque') {
            dealPassiveDamage(p, opp, 10, 'fire', { round: match.round, rng, logs, label: `${p.name} 升級免費《南明神焰》` });
          }
        }
      } else {
        // Tier 3: Cross-Palace Combo!
        const fromPal = cs.palace;
        const toPal = completedPalace;
        const comboKey = `${fromPal}->${toPal}`;
        const combo = CROSS_PALACE_COMBOS[comboKey];
        const curSpirit = getSpirit(p, fromPal);
        const zqRetain = fromPal === 'zhuque' && cs.fourSymbols.fire >= 30;
        const enhanced = Boolean((curSpirit && curSpirit.heaven) || zqRetain);

        // Clear current palace fourSymbols & all marks BEFORE combo damage (per FAQ!)
        const symKey =
          fromPal === 'qinglong' ? 'wood' : fromPal === 'xuanwu' ? 'water' : fromPal === 'baihu' ? 'metal' : 'fire';
        cs.fourSymbols[symKey] = 0;
        cs.marks = [];
        syncMaxHp(p, opp);

        const comboName = enhanced ? combo.enhName : combo.baseName;
        const hits = enhanced ? combo.enhHits : combo.baseHits;
        logs.push({
          kind: 'constellation',
          text: `${p.name} 集齊【${PALACES[toPal].name}】七宿，發動跨宮合擊《${comboName}》${zqRetain ? '（30 層保留朱雀獲【涅槃】！）' : ''}！`,
        });

        // Resolve both segments independently (before deleting old spirit so 白虎 follow-up works per FAQ!)
        for (const seg of hits) {
          dealPassiveDamage(p, opp, seg.amount, seg.element, {
            round: match.round,
            rng,
            logs,
            label: `${p.name}《${comboName}》`,
            allowWhiteTigerCritAndFollowup: fromPal === 'baihu' && seg.element === 'physical',
          });
        }

        // Remove old spirit (except 朱雀 >= 30 retains & gains 涅槃!)
        if (zqRetain) {
          cs.nirvana = true;
        } else {
          cs.spirits = cs.spirits.filter((s) => s.palace !== fromPal);
        }

        // Enter new palace & summon new base spirit
        cs.palace = toPal;
        if (!getSpirit(p, toPal)) {
          cs.spirits.push({ palace: toPal, heaven: false });
        } else if (toPal === 'zhuque') {
          const zq = getSpirit(p, 'zhuque');
          if (zq.heaven) {
            zq.heaven = false;
            cs.fourSymbols.fire += 5;
          }
          cs.nirvana = false;
        }
      }
    }
  }

  // 10c. 夢貘一 Step 6: Single-Slot HP Baseline, Sleepiness Gain/Loss, >5 Counters, Stage Transitions & Finishers
  for (const pid of ['p1', 'p2']) {
    const c = ctx[pid];
    const p = c.player;
    const opp = c.enemy;
    if (p.trait !== 'dream') continue;

    // Special case: 《夢，該醒了》 safely exits deep_sleep with no drowsyTurns
    if (c.dreamUsedDreamWakeCard && !c.nullified) {
      p.dream.stage = 'awake';
      p.dream.branch = null;
      p.dream.sleepiness = 0;
      setDreamWalkOnAllAttackCards(p, false);
      logs.push({
        kind: 'dream',
        text: `${p.name}《夢，該醒了》收尾完成，安全退出【深度休眠】（不陷入【睡意朦朧】）！`,
      });
      continue;
    }

    const hpBefore = report.hpBefore[pid];
    const hpAfter = p.hp;
    const noNetLoss = hpAfter >= hpBefore;
    const netLoss = hpAfter < hpBefore;
    let forceWakeUpAnger = false;

    // Enhanced shield / heal +3 sleepiness (sleep stage only; deep_sleep never gains sleepiness)
    if (p.dream.stage === 'sleep') {
      if (c.dreamEnhancedShieldBonus) {
        p.dream.sleepiness += 3;
        logs.push({ kind: 'dream', text: `${p.name} 強化《屬性盾》格擋獎勵 +3【睡意】（共 ${p.dream.sleepiness}）` });
      }
      if (c.dreamEnhancedHealBonus) {
        p.dream.sleepiness += 3;
        logs.push({ kind: 'dream', text: `${p.name} 強化《治療》無損獎勵 +3【睡意】（共 ${p.dream.sleepiness}）` });
      }
    }

    // Enhanced heal card-face -1 sleepiness (stacks with sleep passive net-loss -1!)
    if (c.dreamEnhancedHealPenalty) {
      p.dream.sleepiness = Math.max(0, p.dream.sleepiness - 1);
      logs.push({ kind: 'dream', text: `${p.name} 強化《治療》受擊牌面扣除 1【睡意】（剩 ${p.dream.sleepiness}）` });
    }

    // Stage-specific HP baseline & >5 counters
    if (p.dream.stage === 'awake') {
      if (noNetLoss) {
        p.dream.sleepiness += 1;
        logs.push({ kind: 'dream', text: `${p.name}【清醒期】無損 +1【睡意】（共 ${p.dream.sleepiness}）` });
      }
    } else if (p.dream.stage === 'sleep') {
      if (noNetLoss) {
        p.dream.sleepiness += 1;
        logs.push({ kind: 'dream', text: `${p.name}【睡眠】無損 +1【睡意】（共 ${p.dream.sleepiness}）` });
      } else if (netLoss && c.directEnemyCardDmgTaken > 0) {
        p.dream.sleepiness = Math.max(0, p.dream.sleepiness - 1);
        opp.dream.disturb += 1;
        logs.push({
          kind: 'dream',
          text: `${p.name}【睡眠】受敵本體傷淨損血：-1【睡意】（剩 ${p.dream.sleepiness}）、${opp.name} +1【擾夢】（共 ${opp.dream.disturb}）`,
        });
      }
    } else if (p.dream.stage === 'deep_sleep') {
      if (p.dream.branch === 'power' && netLoss && c.directEnemyCardDmgTaken > 5) {
        if (p.dream.sleepiness < 2) {
          const rem = p.dream.sleepiness;
          p.dream.sleepiness = 0;
          p.dream.remnant += rem;
          forceWakeUpAnger = true;
          logs.push({
            kind: 'dream',
            text: `${p.name}【力大無窮】受 >5 本體傷且睡意不足 2（${rem} 層轉【殘夢】），立即退出並發動《起床氣》！`,
          });
        } else {
          p.dream.sleepiness -= 2;
          opp.dream.disturb += 1;
          logs.push({
            kind: 'dream',
            text: `${p.name}【力大無窮】受 >5 本體傷：-2【睡意】（剩 ${p.dream.sleepiness}）、${opp.name} +1【擾夢】、反彈 2 暗傷`,
          });
          dealPassiveDamage(p, opp, 2, 'dark', {
            round: match.round,
            rng,
            logs,
            label: `${p.name}【力大無窮】反彈`,
          });
        }
      } else if (p.dream.branch === 'wish' && netLoss && c.directEnemyCardDmgTaken > 5) {
        if (p.dream.sleepiness <= 2) {
          p.dream.sleepiness = 0;
          forceWakeUpAnger = true;
          logs.push({
            kind: 'dream',
            text: `${p.name}【心想事成】受 >5 本體傷且睡意 ≤2，清空睡意立即退出並發動《起床氣》！`,
          });
        } else {
          p.dream.sleepiness -= 2;
          opp.dream.disturb += 1;
          const h = applyHeal(p, 1);
          logs.push({
            kind: 'dream',
            text: `${p.name}【心想事成】受 >5 本體傷：-2【睡意】（剩 ${p.dream.sleepiness}）、${opp.name} +1【擾夢】、回復 ${fmtNum(h)} 血`,
          });
        }
      }
    }

    // Immediate stage transitions & finishers
    if (c.dreamScheduledDreamWakeEnd) {
      castDreamEndFinisher(p, opp, match, logs);
    } else if (forceWakeUpAnger) {
      castDreamWakeUpAnger(p, opp, match, logs);
    } else if (p.dream.stage === 'awake' && p.dream.sleepiness >= 8) {
      p.dream.stage = 'sleep';
      p.dream.drowsyTurns = 0;
      logs.push({
        kind: 'dream',
        text: `${p.name}【睡意】達 ${p.dream.sleepiness} 層（≥8），立即進入【睡眠】狀態！（強化《屬性盾》與《治療》）`,
      });
    } else if (p.dream.stage === 'sleep') {
      if (p.dream.sleepiness <= 0) {
        castDreamWakeUpAnger(p, opp, match, logs);
      } else if (p.dream.sleepiness >= 22) {
        const r = rng();
        const branch = r < 0.35 ? 'power' : r < 0.65 ? 'wish' : 'chaos';
        p.dream.stage = 'deep_sleep';
        p.dream.branch = branch;
        if (branch === 'power') {
          setDreamWalkOnAllAttackCards(p, true);
        }
        logs.push({
          kind: 'dream',
          text: `${p.name}【睡意】達 ${p.dream.sleepiness} 層（≥22），進入【深度休眠．美夢時刻】→ 隨機覺醒【${DREAM_BRANCH_NAMES[branch]}】！`,
        });
      }
    } else if (p.dream.stage === 'deep_sleep') {
      // Note: wish allows 0 sleepiness mid-round (penalized at round end if still 0)
      if ((p.dream.branch === 'power' || p.dream.branch === 'chaos') && p.dream.sleepiness <= 0) {
        castDreamWakeUpAnger(p, opp, match, logs);
      }
    }
  }

  // 10d. 異界一 v1.1 【異界空間】 Single-Sided Pain Transfer, Domain Mechanics & Slot-10 Finale!
  if (match.otherworldDomain) {
    const dom = match.otherworldDomain;
    const owner = players[dom.ownerPid];
    const opp = players[oppOf[dom.ownerPid]];
    const domainSlotIdx = dom.elapsedSlots;

    // Step 5: Single-sided real HP dmg transfer (1 pain) or mutual real HP dmg (+1 pain each)
    const p1Hit = Boolean(activeSlotDmgTracker?.p1);
    const p2Hit = Boolean(activeSlotDmgTracker?.p2);
    if (p1Hit && !p2Hit) {
      p1.otherworld.pain -= 1;
      p2.otherworld.pain += 1;
      logs.push({
        kind: 'otherworld',
        text: `${p1.name} 單方面造傷，將 1 層【苦痛】轉移給 ${p2.name}（${p1.otherworld.pain} : ${p2.otherworld.pain}）`,
      });
      enforcePainFloor(p1, logs);
    } else if (p2Hit && !p1Hit) {
      p2.otherworld.pain -= 1;
      p1.otherworld.pain += 1;
      logs.push({
        kind: 'otherworld',
        text: `${p2.name} 單方面造傷，將 1 層【苦痛】轉移給 ${p1.name}（${p2.otherworld.pain} : ${p1.otherworld.pain}）`,
      });
      enforcePainFloor(p2, logs);
    } else if (p1Hit && p2Hit) {
      p1.otherworld.pain += 1;
      p2.otherworld.pain += 1;
      logs.push({
        kind: 'otherworld',
        text: `雙方於空間內互傷，雙方各附加 +1【苦痛】（${p1.otherworld.pain} : ${p2.otherworld.pain}）！`,
      });
    }

    // Step 6: Domain-Exclusive Pain Generation
    if (dom.type === 'mirror') {
      for (let s = 0; s < dom.shadows; s++) {
        if (rng() < 0.5) {
          const victim = rollMatthewTarget(owner, opp, rng);
          victim.otherworld.pain += 1;
          logs.push({
            kind: 'otherworld',
            text: `鏡中影魔 #${s + 1} 發動攻擊！依馬太機率為 ${victim.name} 附加 +1【苦痛】（現 ${victim.otherworld.pain}）`,
          });
        }
      }
    } else if (dom.type === 'folklore') {
      for (const pid of ['p1', 'p2']) {
        if (!ctx[pid].nullified && dom.tabooCards.includes(ctx[pid].cardId)) {
          const victim = rollMatthewTarget(owner, opp, rng);
          victim.otherworld.pain += 1;
          logs.push({
            kind: 'otherworld',
            text: `${players[pid].name} 觸犯禁忌《${CARDS[ctx[pid].cardId].name}》！依馬太機率為 ${victim.name} 附加 +1【苦痛】（現 ${victim.otherworld.pain}）`,
          });
        }
      }
    } else if (dom.type === 'maze') {
      if (dom.mazeSlots.includes(domainSlotIdx)) {
        const victim = rollMatthewTarget(owner, opp, rng);
        victim.otherworld.pain += 3;
        logs.push({
          kind: 'otherworld',
          text: `空間第 ${domainSlotIdx + 1} 格【迷航】觸發！單次馬太判定為 ${victim.name} 一次性附加 +3【苦痛】（現 ${victim.otherworld.pain}）！`,
        });
      }
    }

    // Step 7: Advance domain counter & check Slot 10 Finale!
    dom.elapsedSlots += 1;
    if (dom.elapsedSlots >= dom.totalSlots) {
      logs.push({
        kind: 'otherworld',
        text: `【${OTHERWORLD_DOMAIN_NAMES[dom.type]}】10 個行動結束！執行【苦痛】絕對穿透暗傷大結算：`,
      });
      for (const pl of [p1, p2]) {
        const stacks = pl.otherworld.pain;
        pl.otherworld.pain = 0;
        const per = stacks >= 20 ? 4 : 2;
        const dmg = stacks * per;
        pl.hp = cleanNum(pl.hp - dmg);
        logs.push({
          kind: 'damage',
          text: `${pl.name} 清除 ${stacks} 層【苦痛】${stacks >= 20 ? '（≥20 層翻倍！）' : ''}，承受 ${dmg} 點絕對穿透暗傷（血量 → ${fmtNum(pl.hp)}）`,
        });
      }

      match.otherworldDomain = null;

      // Double Negative HP / Victory Ruling (takes precedence over Chronos SoulBar per FAQ Q6!)
      const p1Dead = p1.hp <= 0 || p1.maxHp <= 0;
      const p2Dead = p2.hp <= 0 || p2.maxHp <= 0;
      if (p1Dead && p2Dead) {
        match.phase = 'finished';
        if (p1.hp > p2.hp) {
          match.winner = 'p1';
          match.winReason = `【異界空間】大結算雙方皆 ≤ 0 血：${p1.name}（${fmtNum(p1.hp)}）高於 ${p2.name}（${fmtNum(p2.hp)}），${p1.name} 獲勝！`;
        } else if (p2.hp > p1.hp) {
          match.winner = 'p2';
          match.winReason = `【異界空間】大結算雙方皆 ≤ 0 血：${p2.name}（${fmtNum(p2.hp)}）高於 ${p1.name}（${fmtNum(p1.hp)}），${p2.name} 獲勝！`;
        } else {
          match.winner = 'draw';
          match.winReason = `【異界空間】大結算雙方血量同為 ${fmtNum(p1.hp)}，判定平手！`;
        }
        logs.push({ kind: 'system', text: match.winReason });
      } else if (p1Dead) {
        match.phase = 'finished';
        match.winner = 'p2';
        match.winReason = `【異界空間】大結算後 ${p1.name} 生命值歸零（${fmtNum(p1.hp)}），${p2.name} 獲勝！`;
        logs.push({ kind: 'system', text: match.winReason });
      } else if (p2Dead) {
        match.phase = 'finished';
        match.winner = 'p1';
        match.winReason = `【異界空間】大結算後 ${p2.name} 生命值歸零（${fmtNum(p2.hp)}），${p1.name} 獲勝！`;
        logs.push({ kind: 'system', text: match.winReason });
      } else {
        // Both survived! Clear owner's evolution stacks and remaining 3-color marks across all zones
        owner.otherworld.mirror = 0;
        owner.otherworld.rule = 0;
        owner.otherworld.endless = 0;
        clearAllOwColorsOnPlayer(owner);
        logs.push({
          kind: 'otherworld',
          text: `雙方於【異界空間】大結算後存活！同步清除 ${owner.name} 所有三系進化層數與剩餘三色標記，回歸常態。`,
        });
      }
      report.hpAfter = { p1: p1.hp, p2: p2.hp };
      return report;
    }
  }

  // 10e. 金融一 v1.1 Count valid resolved 【工作】 (Nt) & 【休閒】 (Lt) cards (nullified / judgement-cancelled cards do NOT count!)
  for (const pid of ['p1', 'p2']) {
    const c = ctx[pid];
    const p = c.player;
    if (p.trait !== 'finance') continue;
    if (c.nullified || c.attackCancelledByJudgement || c.healCancelledByJudgement) continue;
    if (c.card.finTag === 'work') p.finance.workPlayedRound += 1;
    else if (c.card.finTag === 'leisure') p.finance.leisurePlayedRound += 1;
  }

  // Final death/revive check after end-of-slot passive damage!
  resolveRevivesAndDeath(match, logs);

  report.hpAfter = { p1: p1.hp, p2: p2.hp };
  return report;
}

// 魔術一 v1.0 Round-End Effects (after Slot 5 while both alive!):
// 1) 《防禦．謎底》 & 《屬性盾．謎底》整輪損傷回溯回血
// 2) 《成功演出》 2火 + 2水 + 2毒 + 2雷 絕對穿透傷（受敵第5格屬性盾擋對應系並反10%；解鎖雷附魔謎底後2雷無視雷盾）+ 消1挫敗
// 3) 清除當輪演出標記與最後死亡判定
export function resolveMagicRoundEndEffects(match, logs = []) {
  if (match.phase === 'finished') return;
  const { p1, p2 } = match.players;
  const players = { p1, p2 };
  const oppOf = { p1: 'p2', p2: 'p1' };

  // 1. Rewind heals (only if alive!)
  for (const pid of ['p1', 'p2']) {
    const p = players[pid];
    if (p.trait !== 'magic' || (p.hp <= 0 && p.chronos.soulBar <= 0)) continue;
    const mg = p.magic;
    if (mg.physRewindActive && mg.roundPhysDmgTaken > 0) {
      const h = applyHeal(p, mg.roundPhysDmgTaken);
      logs.push({
        kind: 'magic',
        text: `${p.name}《防禦．謎底》整輪物理損傷回溯！回復本輪實受物傷 +${fmtNum(h)} 血（現 ${fmtNum(p.hp)}/${fmtNum(p.maxHp)}）`,
      });
    }
    if (mg.elemRewindActive && mg.roundElemDmgTaken > 0) {
      const h = applyHeal(p, mg.roundElemDmgTaken);
      logs.push({
        kind: 'magic',
        text: `${p.name}《屬性盾．謎底》整輪元素損傷回溯！回復本輪合法實受元素傷 +${fmtNum(h)} 血（現 ${fmtNum(p.hp)}/${fmtNum(p.maxHp)}）`,
      });
    }
  }

  // 2. 《成功演出》 (2 Fire + 2 Water + 2 Poison + 2 Lightning = 8 dmg, absolute pierce, undodgeable, penetrates 無敵!)
  for (const pid of ['p1', 'p2']) {
    const p = players[pid];
    const oppPid = oppOf[pid];
    const opp = players[oppPid];
    if (p.trait !== 'magic' || !p.magic.scheduledSuccessShow) continue;

    // Inspect opponent's Slot 5 (index 4) active 《屬性盾》
    const oppSlot5Order = match.placements?.[oppPid]?.[4];
    let oppShieldElems = [];
    if (oppSlot5Order && !oppSlot5Order.repayDebt && !oppSlot5Order.magicCaughtNullified) {
      const effId =
        oppSlot5Order.magicMode === 'disguise' && oppSlot5Order.disguiseCardId
          ? oppSlot5Order.disguiseCardId
          : oppSlot5Order.card?.cardId;
      const isOppShieldMystery = oppSlot5Order.magicMode === 'mystery_skill';
      // Also check whether Slot 5 was nullified in slotReports[4]
      const rep5 = match.slotReports?.[4];
      const wasNullified =
        rep5?.logs?.some((l) => l.text.includes(`${opp.name}`) && l.text.includes('無效化')) || false;
      if (effId === 'element_shield' && !isOppShieldMystery && !wasNullified) {
        oppShieldElems =
          oppSlot5Order.magicMode === 'disguise' && oppSlot5Order.disguiseShieldElement
            ? [oppSlot5Order.disguiseShieldElement]
            : getOrderShieldElements(oppSlot5Order);
      }
    }

    const oppDreamEnh = opp.trait === 'dream' && (opp.dream.stage === 'sleep' || opp.dream.stage === 'deep_sleep');
    const refRate = oppDreamEnh ? 0.35 : 0.1;
    const segments = ['fire', 'water', 'poison', 'lightning'];
    let totalDealt = 0;
    let totalReflected = 0;
    const blockedNames = [];

    for (const el of segments) {
      const shielded =
        oppShieldElems.includes(el) && !(el === 'lightning' && p.magic.unlockedLightning);
      if (shielded) {
        blockedNames.push(ELEMENTS[el].short);
        const refAmt = cleanNum(2 * refRate);
        const rd = applyHpDamage(p, opp, refAmt, { round: match.round, logs });
        totalReflected = cleanNum(totalReflected + rd);
      } else {
        const d = applyHpDamage(opp, p, 2, { round: match.round, logs });
        totalDealt = cleanNum(totalDealt + d);
      }
    }

    const hadSetback = p.magic.setback;
    p.magic.setback = Math.max(0, p.magic.setback - 1);
    logs.push({
      kind: 'magic',
      text: `${p.name} 發動《成功演出》！對 ${opp.name} 造成 ${fmtNum(totalDealt)} 點四系穿透元素傷（火/水/毒/雷${blockedNames.length ? `，第 5 格盾擋 ${blockedNames.join('/')}${totalReflected > 0 ? ` 並反傷 ${fmtNum(totalReflected)}` : ''}` : ''}）${hadSetback > 0 ? `，同時消除 1 層【挫敗】（剩 ${p.magic.setback} 層）` : ''}`,
    });
  }

  // 3. Clear per-round magic marks across all zones
  for (const pid of ['p1', 'p2']) {
    const p = players[pid];
    for (const list of [p.hand, p.deck, p.discard]) {
      for (const c of list) c.mystery = false;
    }
    if (p.magic) {
      p.magic.hasPerformance = false;
      p.magic.performingRound = false;
      p.magic.exposedSlots = [];
      p.magic.exposeResolved = false;
      p.magic.caughtMystery = false;
      p.magic.choiceResolved = false;
      p.magic.chosenOption = null;
      p.magic.chosenSlotIdx = null;
      p.magic.scheduledSuccessShow = false;
      p.magic.physRewindActive = false;
      p.magic.elemRewindActive = false;
      p.magic.roundPhysDmgTaken = 0;
      p.magic.roundElemDmgTaken = 0;
    }
  }

  // 4. Final death/revive check after 《成功演出》!
  resolveRevivesAndDeath(match, logs);
}
