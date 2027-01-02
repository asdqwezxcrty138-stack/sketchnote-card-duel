import {
  ALL_MANSIONS,
  CARDS,
  DEMONS,
  MOON_PHASES,
  PALACES,
  PRESET_DECKS,
  TRAITS,
} from '../data/cards.js';

export function cleanNum(n) {
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 1e6) / 1e6;
}

export function fmtNum(n) {
  const c = cleanNum(n);
  if (Number.isInteger(c)) return String(c);
  return String(Number(c.toFixed(3)));
}

export function shuffleInPlace(arr, rng = Math.random) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

let nextUid = 1;
export function genUid(prefix = 'c') {
  return `${prefix}_${nextUid++}`;
}

export function buildDeckFromCounts(traitId, counts, rng = Math.random, extraOpts = {}) {
  const source = counts || PRESET_DECKS[traitId] || PRESET_DECKS.none;
  const deck = [];
  for (const [cardId, count] of Object.entries(source)) {
    const def = CARDS[cardId];
    if (!def) continue;
    for (let i = 0; i < count; i++) {
      deck.push({
        uid: genUid('card'),
        cardId,
        mansionMark: null, // 星宿一: mansion id
        vsMark: null, // 善惡一: 'justice' | 'slaughter'
        causeMark: null, // 時序一: 'attack' | 'defense'
        dreamWalk: false, // 夢貘一 【力大無窮】: 【夢遊】
        polluted: false, // 異界一: 【汙染】 (binary true/false)
        owColor: null, // 異界一: 'mirror' | 'define' | 'chaos' | null
        finTag: null, // 金融一: 'leisure' | 'work' | null
        mystery: false, // 魔術一: 【謎底】 hidden card (cleared at round end)
      });
    }
  }

  // Trait-specific initial deck tagging
  if (traitId === 'constellation') {
    // 56 double marks (28 mansions x 2) across 60 cards; 4 unmarked
    const markPool = [];
    for (const m of ALL_MANSIONS) {
      markPool.push(m.id, m.id);
    }
    while (markPool.length < deck.length) markPool.push(null);
    shuffleInPlace(markPool, rng);
    for (let i = 0; i < deck.length; i++) {
      deck[i].mansionMark = markPool[i];
    }
  } else if (traitId === 'virtue_sin') {
    // 50% justice / 50% slaughter
    for (const card of deck) {
      card.vsMark = rng() < 0.5 ? 'justice' : 'slaughter';
    }
  } else if (traitId === 'chronos') {
    for (const card of deck) {
      if (card.cardId === 'basic_slash') card.causeMark = 'attack';
      else if (card.cardId === 'guard' || card.cardId === 'element_shield') card.causeMark = 'defense';
    }
  } else if (traitId === 'otherworld') {
    // Mutually exclusive 20 鏡面 / 20 定義 / 20 混亂 across 60 cards
    const colorPool = [];
    const each = Math.floor(deck.length / 3);
    for (let i = 0; i < each; i++) colorPool.push('mirror', 'define', 'chaos');
    const extras = ['mirror', 'define', 'chaos'];
    let k = 0;
    while (colorPool.length < deck.length) colorPool.push(extras[k++ % 3]);
    shuffleInPlace(colorPool, rng);
    for (let i = 0; i < deck.length; i++) {
      deck[i].owColor = colorPool[i];
    }
  } else if (traitId === 'finance') {
    // Mutually exclusive n 【休閒】 & (60 - n) 【工作】, n in [20, 40]
    const n = Math.max(20, Math.min(40, Math.floor(Number(extraOpts.leisureCount ?? 28))));
    const tagPool = [];
    for (let i = 0; i < deck.length; i++) {
      tagPool.push(i < n ? 'leisure' : 'work');
    }
    shuffleInPlace(tagPool, rng);
    for (let i = 0; i < deck.length; i++) {
      deck[i].finTag = tagPool[i];
    }
  }

  shuffleInPlace(deck, rng);
  return deck;
}

export function createPlayerState(id, name, traitId, deckCounts = null, isAI = false, rng = Math.random, extraOpts = {}) {
  const trait = TRAITS[traitId] || TRAITS.none;
  const startHp = trait.startHp;
  const rawCounts = deckCounts || PRESET_DECKS[trait.id] || PRESET_DECKS.none;
  const deckList = {};
  for (const [cardId, cnt] of Object.entries(rawCounts)) {
    const n = Math.max(0, Math.floor(Number(cnt) || 0));
    if (n > 0 && CARDS[cardId]) deckList[cardId] = n;
  }
  const leisureCount = Math.max(20, Math.min(40, Math.floor(Number(extraOpts.leisureCount ?? 28))));
  const deck = buildDeckFromCounts(trait.id, deckList, rng, { leisureCount });

  const player = {
    id,
    name,
    isAI,
    trait: trait.id,
    deckList, // Static initial 60-card configuration ONLY (publicly inspectable via 「查看牌組」)
    hp: startHp,
    baseMaxHp: startHp,
    maxHp: startHp,
    deck,
    hand: [],
    discard: [],
    // Base combat state
    enchant: null, // { element: 'fire'|'water'|'lightning', stacks: number }
    armorBreakTurns: 0, // enemy applied破甲 remaining actions
    shackleTurns: 0, // enemy applied禁錮 remaining actions
    nextActionNullified: false, // Full Moon 月相強化 or 玄武 Ice Freeze
    nextActionNullifySource: null, // 'moon' | 'ice'
    // 月華一 state
    moon: {
      stacks: 0,
      isNight: false,
      phases: ['day', 'day', 'day', 'day', 'day'], // 5 slots
      nightfallCount: 0, // this round
    },
    // 審判一 state
    judgement: {
      prestige: 0, // 威望
      authority: false, // 權威
      injustice: 0, // 不公
      unrighteous: false, // 不義
      publicOpinion: 0, // 輿論 (held BY this player against an opposing 審判一!)
      currentSlot: null, // 0..4 for THIS round (null on round 1)
      currentTheme: null, // 'forbid_attack' | 'forbid_heal'
      nextSlot: null, // 0..4 declared for NEXT round
      nextTheme: null,
      derivedHand: [], // 3 derived cards during Round 2+
    },
    // 星宿一 state
    constellation: {
      palace: null, // 'qinglong' | 'xuanwu' | 'baihu' | 'zhuque' | null
      marks: [], // unique mansion IDs currently held
      spirits: [], // [{ palace, heaven: boolean }] (supports dual spirit when zhuque retained!)
      fourSymbols: { wood: 0, water: 0, metal: 0, fire: 0 },
      beimingShieldTurns: 0, // 北冥玄盾 25% final dmg reduction remaining actions
      fireThresholdsTriggered: { 10: false, 20: false, 30: false }, // 南明神焰整局各一次
      nirvana: false,
      nirvanaUsed: false,
      nextPhysToFire: false, // 朱雀．翼
    },
    // 時序一 state
    chronos: {
      attackFruitUsedRound: false,
      defenseFruitUsedRound: false,
      causeLoop: 0, // 因果閉環
      debts: [], // { id, type: 'attack'|'attr_attack'|'defense'|'attr_defense', layers, remainingTurns, blockedDmg, soulLinkId }
      // Received BY this player from opposing 時序一:
      soulBar: 0,
      soulLinks: [], // { id, remaining } tracks per-debt soul bar to prevent empty-debt heal
      timeMarks: [], // max 2: { slotIdx: 1|2, remainingTurns, snapshot: {...} }
      timeFlawTurns: 0, // 時隙破綻 (lasts current slot + next slot fruit phase => 2 ticks)
    },
    // 善惡一 state
    virtueSin: {
      state: 'none', // 'none' | 'saint' | 'heaven_lord' | 'demon' | 'demon_lord'
      lockedFinal: false,
      exitedSaint: false,
      exitedDemon: false,
      merit: 0, // 功德
      sin: 0, // 罪孽
      corrupted: false, // 墮化 (permanent)
      salvation: 0, // 超渡 (debuff held BY this player from opposing 善惡一)
      karmaFire: 0, // 業火 (debuff held BY this player from opposing 善惡一)
      saintRoundDR: false, // 聖人本輪 20% 減傷
      heavenMight: 0, // 天威
      shadowSplitTurns: 0, // 分影 (debuff held BY this player, 5 slots)
      reviveUsed: false, // 奪捨限一次
      bloodPool: 0, // 血池 (allows decimal accumulation)
      offering: 0, // 祭品 (debuff held BY this player)
      demons: [], // [{ uid, id, name, chargeReady, tauntsUsed }]
      tauntedByShadow: false, // 嘲諷 (next attack forced to miss)
      boneDragonLockRound: null, // if set to round number, HP locked >= 1 until end of that round
      demonGateOpened: false,
    },
    // 夢貘一 state
    dream: {
      stage: 'awake', // 'awake' | 'sleep' | 'deep_sleep'
      branch: null, // 'power' | 'wish' | 'chaos' | null
      sleepiness: 0, // 【睡意】
      remnant: 0, // 【殘夢】
      drowsyTurns: 0, // 【睡意朦朧】 (active in awake)
      nextEnemyAtkMinus2: false, // 強化屬性盾空盾：敵下次攻擊牌 -2
      shopHand: [], // temporary derived cards bought in 《夢裡什麼都有商店》
      shopBoughtCounts: {}, // { [cardId]: number } this round
      hideSlot: null, // 0..4 secret slot chosen by 《你猜我在哪》
      // Debuffs received BY this player from opposing 夢貘一:
      disturb: 0, // 【擾夢】
      radiations: [], // [{ id, remainingTurns }] independent 5-action stacks
      dazeTurns: 0, // 【迷離】 4-action 45% nullify non-derived hand cards
    },
    // 異界一 state
    otherworld: {
      mirror: 0, // 【汙染．鏡影】 (0..20)
      rule: 0, // 【汙染．規則】 (0..20)
      endless: 0, // 【汙染．無盡】 (0..20)
      domainUsed: false, // 限展開一次【異界空間】
      pendingDesperateLock: false, // 條件 2 絕境鎖血 1 血直到下輪展開空間
      // Held BY either player:
      resentment: 0, // 【怨念】
      pain: 0, // 【苦痛】
    },
    // 金融一 v1.1 (v2.6 定案) state
    finance: {
      leisureCount, // n in [20, 40]
      cash: 20, // 生活現金 ($20 start)
      investCash: 20, // 專用投資金 ($20 start; CD/Bond/Stock ONLY)
      savings: 0, // 活存餘額 (隔輪計息 +10%)
      cds: [], // [{ id, name, term, remainingRounds, principal, returnRate, netRate }]
      bonds: [], // [{ id, tierId, name, term, remainingRounds, principal, couponRate, defaultRate }]
      stockPrice: 10.0, // Independent market ($10.0 start, floor $2.0, 1 decimal)
      shares: 0, // Integer shares held
      loans: [], // [{ id, remainingRounds, principal }] (term 2, 15%/round, max total $60)
      bankrupt: false, // 信用破產 (permanent: no new loans, no new bonds)
      utility: 0, // U_t active for THIS round (0 on Round 1)
      fireActive: false, // 【財富自由】 active for THIS round
      workPlayedRound: 0, // Nt valid resolved Work cards this round
      leisurePlayedRound: 0, // Lt valid resolved Leisure cards this round
      sideHustleRound: 0, // $0..$6 ($2/hit, max 3 hits)
      passiveIncomeRound: 0, // Step B passive income accumulated this round
      loanDefaultedRound: false, // Step C loan default flag this round
      bondBoughtRound: {}, // { [tierId]: amount } cap $30 per tier per round
      pendingPhase: null, // 'pre_r1' | 'round_end' | null
      stepAutoSettled: false, // Whether Steps A/B/C already ran for current round_end
      lastRoundLogs: [],
    },
    // 魔術一 v1.0 (V4 平衡定案) state
    magic: {
      setback: 0, // 【挫敗】 0..4 (hand cap = 10 - setback, min 6)
      sealedTypes: [], // base cardIds permanently sealed from 【謎底】
      unlockedSlash: false, // 《基礎劍招．謎底》 +1 permanent base dmg
      unlockedFire: false, // 《火焰附魔．謎底》 auto +1 fire when basic_slash has no enchant
      unlockedWater: false, // 《流水附魔．謎底》 stack water onto fire/lightning without reset
      unlockedLightning: false, // 《雷電附魔．謎底》 all lightning ignores Lightning Shield & 10% reflect
      unlockedDodge: false, // 《閃避．謎底》 base dodge 50% -> 80%
      // Per-round performance state (reset each round):
      hasPerformance: false, // 【魔術表演】
      performingRound: false,
      roundOpenHandCounts: {}, // public open hand counts at start of round
      exposedSlots: [], // enemy's 2 《揭露》 slot indices
      exposeResolved: false,
      caughtMystery: false,
      choiceResolved: false,
      chosenOption: null, // 1 | 2 | null
      chosenSlotIdx: null,
      scheduledSuccessShow: false,
      physRewindActive: false,
      elemRewindActive: false,
      roundPhysDmgTaken: 0,
      roundElemDmgTaken: 0,
    },
  };

  syncMaxHp(player);
  return player;
}

export function getShieldMaxChoices(player) {
  if (!player || player.trait !== 'otherworld') return 1;
  return 1 + Math.min(2, player.otherworld?.endless || 0);
}

export function getOrderShieldElements(order) {
  if (!order) return [];
  if (Array.isArray(order.shieldElements) && order.shieldElements.length > 0) {
    return Array.from(new Set(order.shieldElements.filter(Boolean)));
  }
  if (order.shieldElement) return [order.shieldElement];
  return [];
}

export function clearAllPollutionOnPlayer(player) {
  for (const list of [player.deck, player.hand, player.discard, player.dream?.shopHand || []]) {
    for (const c of list) {
      c.polluted = false;
    }
  }
}

export function clearAllOwColorsOnPlayer(player) {
  for (const list of [player.deck, player.hand, player.discard]) {
    for (const c of list) {
      c.owColor = null;
    }
  }
}

export function setDreamWalkOnAllAttackCards(player, enabled) {
  const lists = [player.deck, player.hand, player.discard, player.dream?.shopHand || []];
  for (const list of lists) {
    for (const c of list) {
      if (!enabled) {
        c.dreamWalk = false;
      } else if (CARDS[c.cardId]?.category === 'attack') {
        c.dreamWalk = true;
      }
    }
  }
}

export function getDynamicMaxHpBonus(player) {
  let bonus = 0;
  // 審判一
  if (player.trait === 'judgement') {
    const j = player.judgement;
    bonus += (j.authority ? 10 : 5) * j.prestige;
    bonus -= (j.unrighteous ? 10 : 5) * j.injustice;
  }
  // 星宿一 (only active palace's marks)
  if (player.trait === 'constellation' && player.constellation.palace) {
    const c = player.constellation;
    if (c.palace === 'qinglong' && c.marks.includes('ql_xin')) bonus += 5;
    if (c.palace === 'xuanwu' && c.marks.includes('xw_xu')) bonus += 3;
    if (c.palace === 'baihu' && c.marks.includes('bh_bi')) bonus += 6;
    if (c.palace === 'zhuque' && c.marks.includes('zq_liu')) bonus += 5;
  }
  return bonus;
}

export function syncMaxHp(player, enemyForOffering = null) {
  const prevMax = player.maxHp;
  const newMax = Math.max(0, cleanNum(player.baseMaxHp + getDynamicMaxHpBonus(player)));
  player.maxHp = newMax;
  if (player.hp > player.maxHp) {
    player.hp = player.maxHp;
  }
  // Track 【祭品】 when enemy is 善惡一 in 惡魔/魔界之主 and player's maxHp decreases
  if (
    enemyForOffering &&
    enemyForOffering.trait === 'virtue_sin' &&
    (enemyForOffering.virtueSin.state === 'demon' || enemyForOffering.virtueSin.state === 'demon_lord') &&
    newMax < prevMax
  ) {
    const drop = cleanNum(prevMax - newMax);
    player.virtueSin.offering = cleanNum(player.virtueSin.offering + drop);
  }
}

export function reducePermanentMaxHp(player, amount, enemyForOffering = null) {
  if (amount <= 0) return 0;
  const before = player.maxHp;
  player.baseMaxHp = cleanNum(player.baseMaxHp - amount);
  syncMaxHp(player, enemyForOffering);
  return cleanNum(Math.max(0, before - player.maxHp));
}

export function drawCards(player, count, rng = Math.random) {
  const drawn = [];
  for (let i = 0; i < count; i++) {
    if (player.deck.length === 0) {
      if (player.discard.length === 0) break;
      player.deck = player.discard.splice(0, player.discard.length);
      shuffleInPlace(player.deck, rng);
    }
    const card = player.deck.pop();
    if (card) {
      player.hand.push(card);
      drawn.push(card);
    }
  }
  return drawn;
}

export function rollMoonPhase(rng = Math.random) {
  const r = rng();
  if (r < 0.6) return 'new';
  if (r < 0.9) return 'crescent';
  return 'full';
}

export function rollMoonRound(player, rng = Math.random) {
  player.moon.nightfallCount = 0;
  const isNight = rng() < 0.8;
  player.moon.isNight = isNight;
  if (isNight) {
    player.moon.phases = [0, 1, 2, 3, 4].map(() => rollMoonPhase(rng));
  } else {
    player.moon.phases = ['day', 'day', 'day', 'day', 'day'];
  }
}

export function reshuffleVirtueSinMarks(player, justiceRatio, rng = Math.random) {
  // Re-tag deck & discard immediately upon state transition
  for (const c of player.deck) {
    c.vsMark = rng() < justiceRatio ? 'justice' : 'slaughter';
  }
  for (const c of player.discard) {
    c.vsMark = rng() < justiceRatio ? 'justice' : 'slaughter';
  }
}

export function convertGuardsToInvincible(player) {
  // When ascending to 天界之主, convert all basic 《防禦》 in deck & discard to 《無敵》
  for (const c of player.deck) {
    if (c.cardId === 'guard') c.cardId = 'invincible';
  }
  for (const c of player.discard) {
    if (c.cardId === 'guard') c.cardId = 'invincible';
  }
}

export function rollDemon(rng = Math.random) {
  const r = rng() * 100;
  let acc = 0;
  for (const d of DEMONS) {
    acc += d.weight;
    if (r < acc) {
      return {
        uid: genUid('demon'),
        id: d.id,
        name: d.name,
        chargeReady: false, // 魔將: false -> charge on 1st trigger, true -> 5 dmg on 2nd trigger
        tauntsUsed: 0,
      };
    }
  }
  const fallback = DEMONS[0];
  return { uid: genUid('demon'), id: fallback.id, name: fallback.name, chargeReady: false, tauntsUsed: 0 };
}

export function createMatchState(config = {}) {
  const rng = config.rng || Math.random;
  const p1 = createPlayerState(
    'p1',
    config.p1Name || '玩家 A',
    config.p1Trait || 'none',
    config.p1Deck || null,
    Boolean(config.p1IsAI),
    rng,
    { leisureCount: config.p1FinanceN ?? 28 }
  );
  const p2 = createPlayerState(
    'p2',
    config.p2Name || (config.mode === 'ai' ? 'AI 對手' : '玩家 B'),
    config.p2Trait || 'none',
    config.p2Deck || null,
    config.mode === 'ai' ? true : Boolean(config.p2IsAI),
    rng,
    { leisureCount: config.p2FinanceN ?? 28 }
  );

  return {
    mode: config.mode || 'ai', // 'ai' | 'hotseat' | 'sandbox'
    round: 0,
    maxRounds: 60,
    phase: 'init', // 'init' | 'declare_judgement' | 'placement' | 'resolving' | 'round_end' | 'finished'
    winner: null, // 'p1' | 'p2' | 'draw' | null
    winReason: '',
    players: { p1, p2 },
    placements: { p1: null, p2: null }, // array of 5 slot orders
    currentSlotIndex: 0,
    slotReports: [], // detailed report for each resolved slot in current round
    history: [], // archive of past rounds
    otherworldDomain: null, // Active 10-slot 【異界空間】
    pendingOtherworldChoice: null, // { ownerPid, trigger, candidates } when max evolution stacks tie
    rng,
  };
}
