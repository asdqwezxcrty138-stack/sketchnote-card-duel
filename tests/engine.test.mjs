import assert from 'node:assert/strict';
import { createMatchState, genUid, setDreamWalkOnAllAttackCards, syncMaxHp } from '../src/engine/state.js';
import { activateOtherworldDomain, openDemonGate, resolveSlot } from '../src/engine/resolver.js';
import { computeFinanceUtilityPreview, runFinanceAutoStepsABC } from '../src/engine/finance.js';
import { sanitizeMatchForViewer } from '../src/net/sanitize.js';
import {
  buyDreamShopCard,
  chooseOtherworldDomain,
  commitFinanceStep,
  finalizeRound,
  performFinanceOp,
  startNewRound,
  submitMagicChoice,
  submitMagicExpose,
  submitPlacement,
  resolveAllRemainingSlots,
} from '../src/engine/game.js';

function makeCard(cardId, extra = {}) {
  return { uid: genUid('t'), cardId, mansionMark: null, vsMark: null, causeMark: null, ...extra };
}

function makeOrder(cardId, opts = {}) {
  const { mansionMark, vsMark, causeMark, ...rest } = opts;
  return { card: makeCard(cardId, { mansionMark, vsMark, causeMark }), ...rest };
}

function fixedRng(values) {
  let i = 0;
  return () => {
    const v = values[i % values.length];
    i++;
    return v;
  };
}

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  PASS  ${name}`);
    passed++;
  } catch (err) {
    console.error(`  FAIL  ${name}`);
    console.error(`        ${err.message}`);
    failed++;
  }
}

console.log('=== 1. Base Rules v1.3 ===');

test('Base Ex1: 2x Fire Enchant + Basic Slash (7 Fire) penetrates Guard', () => {
  const m = createMatchState({ p1Trait: 'none', p2Trait: 'none' });
  m.round = 1;
  m.placements.p1 = [
    makeOrder('fire_enchant'),
    makeOrder('fire_enchant'),
    makeOrder('basic_slash'),
    makeOrder('heal'),
    makeOrder('heal'),
  ];
  m.placements.p2 = [
    makeOrder('guard'),
    makeOrder('guard'),
    makeOrder('guard'),
    makeOrder('guard'),
    makeOrder('guard'),
  ];
  resolveSlot(m, 0);
  resolveSlot(m, 1);
  assert.equal(m.players.p1.enchant.element, 'fire');
  assert.equal(m.players.p1.enchant.stacks, 2);
  resolveSlot(m, 2);
  assert.equal(m.players.p2.hp, 93);
  assert.equal(m.players.p1.enchant, null);
});

test('Base Ex2: Water Enchant replaces 3x Fire, Water Shield blocks & reflects 0.4, net +0.6 HP', () => {
  const m = createMatchState({ p1Trait: 'none', p2Trait: 'none' });
  m.round = 1;
  m.players.p1.hp = 90;
  m.players.p1.enchant = { element: 'fire', stacks: 3 };
  m.placements.p1 = [makeOrder('water_enchant'), makeOrder('basic_slash'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  m.placements.p2 = [makeOrder('guard'), makeOrder('element_shield', { shieldElement: 'water' }), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  resolveSlot(m, 0);
  assert.equal(m.players.p1.enchant.element, 'water');
  assert.equal(m.players.p1.enchant.stacks, 1);
  resolveSlot(m, 1);
  assert.equal(m.players.p2.hp, 100);
  assert.equal(m.players.p1.hp, 90.6); // 90 - 0.4 + 1 = 90.6
});

test('Base Ex3: Same-slot Heal saves 3 HP player taking 3 dmg (0 -> +1 = 1 HP alive)', () => {
  const m = createMatchState({ p1Trait: 'none', p2Trait: 'none' });
  m.round = 1;
  m.players.p1.hp = 3;
  m.players.p2.hp = 2;
  m.placements.p1 = [makeOrder('heal'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  m.placements.p2 = [makeOrder('basic_slash'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  resolveSlot(m, 0);
  assert.equal(m.players.p1.hp, 1);
  assert.equal(m.winner, null);
});

test('Base: Purify negates Armor Break; Slot 5 Armor Break carries to Round 2 Slot 1', () => {
  const m = createMatchState({ p1Trait: 'none', p2Trait: 'none' });
  m.round = 1;
  m.placements.p1 = [makeOrder('armor_break'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('armor_break')];
  m.placements.p2 = [makeOrder('purify'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  resolveSlot(m, 0);
  assert.equal(m.players.p2.armorBreakTurns, 0);
  resolveSlot(m, 4);
  assert.equal(m.players.p2.armorBreakTurns, 1);
  m.round = 2;
  m.placements.p1 = [makeOrder('basic_slash'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  m.placements.p2 = [makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  resolveSlot(m, 0);
  assert.equal(m.players.p2.hp, 97);
  assert.equal(m.players.p2.armorBreakTurns, 0);
});

test('Base Secrecy: Submitting P1 placement keeps P1 hand at 10 cards until P2 also locks in', () => {
  const m = createMatchState({ p1Trait: 'none', p2Trait: 'none' });
  startNewRound(m);
  const origP1Uids = m.players.p1.hand.map((c) => c.uid);
  const p1Slots = m.players.p1.hand.slice(0, 5).map((card) => ({ card, shieldElement: 'fire' }));
  const r1 = submitPlacement(m, 'p1', p1Slots);
  assert.equal(r1.valid, true);
  assert.equal(m.phase, 'placement');
  // P1 hand MUST still contain all 10 original cards so P2 cannot deduce P1's 5 hidden slots!
  assert.equal(m.players.p1.hand.length, 10);
  assert.deepEqual(
    m.players.p1.hand.map((c) => c.uid),
    origP1Uids
  );
  // Once P2 also locks in, simultaneous reveal removes placed 5 cards from both hands
  const p2Slots = m.players.p2.hand.slice(0, 5).map((card) => ({ card, shieldElement: 'fire' }));
  const r2 = submitPlacement(m, 'p2', p2Slots);
  assert.equal(r2.valid, true);
  assert.equal(m.phase, 'resolving');
  assert.equal(m.players.p1.hand.length, 5);
  assert.equal(m.players.p2.hand.length, 5);
});

test('Base v1.3: Lightning Enchant deals extra fixed +2 on failed Dodge (does NOT scale with stacks, NO trigger if shackled)', () => {
  // rng 0.99 ensures dodge fails
  const m = createMatchState({ p1Trait: 'none', p2Trait: 'none', rng: fixedRng([0.99]) });
  m.round = 1;
  m.players.p1.enchant = { element: 'lightning', stacks: 2 }; // 3 + 2 = 5 base + 2 failed dodge = 7
  m.placements.p1 = [
    makeOrder('basic_slash'),
    makeOrder('shackle'),
    makeOrder('lightning_enchant'),
    makeOrder('basic_slash'),
    makeOrder('guard'),
  ];
  m.placements.p2 = [
    makeOrder('dodge'),
    makeOrder('guard'),
    makeOrder('guard'),
    makeOrder('dodge'), // shackled! wait: shackle was slot 1 so slot 2 is shackled, put shackle on slot 2!
    makeOrder('guard'),
  ];
  m.placements.p1[1] = makeOrder('lightning_enchant');
  m.placements.p1[2] = makeOrder('shackle');
  resolveSlot(m, 0);
  assert.equal(m.players.p2.hp, 93); // 100 - (3 + 2 + 2) = 93
  resolveSlot(m, 1); // +1 lightning enchant
  resolveSlot(m, 2); // shackle p2 for slot 3
  resolveSlot(m, 3); // p2 plays dodge while shackled -> NO dodge roll -> NO +2 bonus -> only 3 + 1 = 4 dmg!
  assert.equal(m.players.p2.hp, 89); // 93 - 4 = 89
});

test('Moon v1.2 + Base v1.3: Full Moon + 1 Lightning Enchant + failed Dodge = 3*1.6 + 1 + 2 = 7.8', () => {
  const m = createMatchState({ p1Trait: 'moon', p2Trait: 'none', rng: fixedRng([0.99]) });
  m.round = 1;
  m.players.p1.moon = { stacks: 0, isNight: true, phases: ['full', 'new', 'new', 'new', 'new'], nightfallCount: 0 };
  m.players.p1.enchant = { element: 'lightning', stacks: 1 };
  m.placements.p1 = [makeOrder('basic_slash'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  m.placements.p2 = [makeOrder('dodge'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  resolveSlot(m, 0);
  assert.equal(m.players.p2.hp, 92.2); // 100 - (4.8 + 1 + 2 = 7.8) = 92.2
});

console.log('=== 2. 月華一 v1.1 ===');

test('Moon Ex1: Day reversal with Nightfall + Crescent 10-Moon Eclipse (23.6 dmg, -2.36 MaxHP)', () => {
  // rng 0.99 ensures dodge fails (52% < 99%) and Nightfall rolls full moon for slots 2..5
  const m = createMatchState({ p1Trait: 'moon', p2Trait: 'moon', rng: fixedRng([0.99]) });
  m.round = 1;
  m.players.p1.moon = { stacks: 5, isNight: false, phases: ['day', 'day', 'day', 'day', 'day'], nightfallCount: 0 };
  m.players.p2.moon = { stacks: 10, isNight: true, phases: ['new', 'crescent', 'new', 'new', 'new'], nightfallCount: 0 };
  m.placements.p1 = [makeOrder('nightfall'), makeOrder('dodge'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  m.placements.p2 = [makeOrder('guard'), makeOrder('eclipse_codex'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  resolveSlot(m, 0);
  assert.equal(m.players.p1.moon.stacks, 4); // spent 1, slot 1 was Day => 0 charge
  assert.equal(m.players.p1.moon.isNight, true);
  assert.equal(m.players.p1.moon.nightfallCount, 1);
  resolveSlot(m, 1);
  assert.equal(m.players.p1.hp, 76.4); // 100 - 23.6
  assert.equal(m.players.p1.maxHp, 97.64); // 100 - 2.36
  assert.equal(m.players.p2.moon.stacks, 1); // spent 10, then crescent auto-charge +1
});

test('Moon Ex2: Moon Enhance Crescent->Full (net 0 Moon), Full Eclipse 37.8 pierces Dark Shield', () => {
  const m = createMatchState({ p1Trait: 'moon', p2Trait: 'none' });
  m.round = 1;
  m.players.p1.moon = { stacks: 12, isNight: true, phases: ['new', 'crescent', 'crescent', 'new', 'new'], nightfallCount: 0 };
  m.placements.p1 = [makeOrder('guard'), makeOrder('moon_enhance'), makeOrder('eclipse_codex'), makeOrder('guard'), makeOrder('guard')];
  m.placements.p2 = [makeOrder('guard'), makeOrder('guard'), makeOrder('element_shield', { shieldElement: 'dark' }), makeOrder('guard'), makeOrder('guard')];
  resolveSlot(m, 1);
  assert.equal(m.players.p1.moon.phases[2], 'full');
  assert.equal(m.players.p1.moon.stacks, 11); // 12 - 2 + 1 (crescent charge)
  resolveSlot(m, 2);
  assert.equal(m.players.p2.hp, 62.2); // 100 - (3*1.6 + 33 = 37.8)
  assert.equal(m.players.p1.hp, 100); // NO reflect!
  assert.equal(m.players.p1.moon.stacks, 3); // Full moon auto-charge +3
});

test('Moon Ex3: 0-Moon Crescent Eclipse (2.4 dmg) blocked by Dark Shield & reflects 0.24', () => {
  const m = createMatchState({ p1Trait: 'moon', p2Trait: 'none' });
  m.round = 1;
  m.players.p1.moon = { stacks: 0, isNight: true, phases: ['crescent', 'new', 'new', 'new', 'new'], nightfallCount: 0 };
  m.placements.p1 = [makeOrder('eclipse_codex'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  m.placements.p2 = [makeOrder('element_shield', { shieldElement: 'dark' }), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  resolveSlot(m, 0);
  assert.equal(m.players.p2.hp, 100);
  assert.equal(m.players.p2.maxHp, 100);
  assert.equal(m.players.p1.hp, 99.76);
});

test('Moon Ex4: Full Moon Enhance (4 Moon) nullifies enemy Slot 4, enemy still keeps Moon & charges +3', () => {
  const m = createMatchState({ p1Trait: 'moon', p2Trait: 'moon' });
  m.round = 1;
  m.players.p1.moon = { stacks: 6, isNight: true, phases: ['new', 'new', 'new', 'full', 'new'], nightfallCount: 0 };
  m.players.p2.moon = { stacks: 15, isNight: true, phases: ['new', 'new', 'new', 'full', 'new'], nightfallCount: 0 };
  m.placements.p1 = [makeOrder('guard'), makeOrder('guard'), makeOrder('moon_enhance'), makeOrder('guard'), makeOrder('guard')];
  m.placements.p2 = [makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('eclipse_codex'), makeOrder('guard')];
  resolveSlot(m, 2);
  assert.equal(m.players.p1.moon.stacks, 2); // 6 - 4
  assert.equal(m.players.p2.nextActionNullified, true);
  resolveSlot(m, 3);
  assert.equal(m.players.p1.hp, 100);
  assert.equal(m.players.p2.moon.stacks, 18); // kept 15 + 3 auto-charge!
  assert.equal(m.players.p1.moon.stacks, 5); // 2 + 3 auto-charge!
});

console.log('=== 3. 審判一 v1.1 ===');

test('Judgement Ex1: 2 Prestige + 1 Injustice catches Attack -> Authority clears Injustice, Sanction 15.6', () => {
  const m = createMatchState({ p1Trait: 'judgement', p2Trait: 'none' });
  m.round = 4;
  m.players.p1.judgement.prestige = 2;
  m.players.p1.judgement.injustice = 1;
  m.players.p1.judgement.currentSlot = 2;
  m.players.p1.judgement.currentTheme = 'forbid_attack';
  syncMaxHp(m.players.p1);
  m.players.p1.hp = 82;
  m.players.p2.hp = 60;
  m.players.p2.enchant = { element: 'fire', stacks: 1 };
  m.placements.p1 = [makeOrder('guard'), makeOrder('guard'), makeOrder('judge_guilty'), makeOrder('guard'), makeOrder('guard')];
  m.placements.p2 = [makeOrder('guard'), makeOrder('guard'), makeOrder('basic_slash'), makeOrder('guard'), makeOrder('guard')];
  resolveSlot(m, 2);
  assert.equal(m.players.p1.judgement.prestige, 3);
  assert.equal(m.players.p1.judgement.authority, true);
  assert.equal(m.players.p1.judgement.injustice, 0);
  assert.equal(m.players.p1.maxHp, 130);
  assert.equal(m.players.p1.hp, 82); // attack nullified & MaxHP rise doesn't heal
  assert.equal(m.players.p2.hp, 44.4); // 60 - 15.6
});

test('Judgement Ex2: Hidden Forbid Heal catches Water Slash -> +5 Heal & Curse 5.5 dmg + -5 MaxHP', () => {
  const m = createMatchState({ p1Trait: 'judgement', p2Trait: 'judgement' });
  m.round = 5;
  m.players.p1.judgement.prestige = 2;
  m.players.p1.judgement.currentSlot = 1;
  m.players.p1.judgement.currentTheme = 'forbid_heal';
  syncMaxHp(m.players.p1);
  m.players.p1.hp = 75;
  m.players.p2.judgement.injustice = 1;
  syncMaxHp(m.players.p2);
  m.players.p2.hp = 68;
  m.players.p2.enchant = { element: 'water', stacks: 1 };
  m.placements.p1 = [makeOrder('guard'), makeOrder('judge_guilty'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  m.placements.p2 = [makeOrder('guard'), makeOrder('basic_slash'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  resolveSlot(m, 1);
  // P1 takes 4 * 0.81 = 3.24 water dmg, heals +5 => 75 - 3.24 + 5 = 76.76
  assert.equal(m.players.p1.hp, 76.76);
  // P2 takes 5 * 1.1 = 5.5 dmg (68 -> 62.5), baseMaxHp 100->95, minus 1 injustice (-5) => 90
  assert.equal(m.players.p2.hp, 62.5);
  assert.equal(m.players.p2.maxHp, 90);
});

test('Judgement Ex3: Authority shield consumed on miss clamps HP 124 -> 115', () => {
  const m = createMatchState({ p1Trait: 'judgement', p2Trait: 'none' });
  m.round = 7;
  m.players.p1.judgement.prestige = 3;
  m.players.p1.judgement.authority = true;
  m.players.p1.judgement.currentSlot = 0;
  m.players.p1.judgement.currentTheme = 'forbid_attack';
  syncMaxHp(m.players.p1);
  m.players.p1.hp = 124;
  m.placements.p1 = [makeOrder('judge_guilty'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  m.placements.p2 = [makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  resolveSlot(m, 0);
  assert.equal(m.players.p1.judgement.authority, false);
  assert.equal(m.players.p1.judgement.prestige, 3);
  assert.equal(m.players.p1.maxHp, 115);
  assert.equal(m.players.p1.hp, 115);
});

test('Judgement Ex4: Unrighteous grants enemy Public Opinion which cancels next hit', () => {
  const m = createMatchState({ p1Trait: 'judgement', p2Trait: 'none' });
  m.round = 5;
  m.players.p1.judgement.prestige = 2;
  m.players.p1.judgement.injustice = 2;
  m.players.p1.judgement.currentSlot = 0;
  m.players.p1.judgement.currentTheme = 'forbid_attack';
  syncMaxHp(m.players.p1);
  m.placements.p1 = [makeOrder('judge_guilty'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  m.placements.p2 = [makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  resolveSlot(m, 0);
  assert.equal(m.players.p1.judgement.unrighteous, true);
  assert.equal(m.players.p1.judgement.prestige, 0);
  assert.equal(m.players.p2.judgement.publicOpinion, 1);
  assert.equal(m.players.p1.maxHp, 70);
  // Next round: P1 catches attack, but P2 Public Opinion cancels it & adds 4th injustice!
  m.round = 6;
  m.players.p1.judgement.currentSlot = 0;
  m.players.p1.judgement.currentTheme = 'forbid_attack';
  m.placements.p1 = [makeOrder('judge_guilty'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  m.placements.p2 = [makeOrder('basic_slash'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  resolveSlot(m, 0);
  assert.equal(m.players.p2.judgement.publicOpinion, 0);
  assert.equal(m.players.p1.judgement.injustice, 4);
  assert.equal(m.players.p1.maxHp, 60);
});

console.log('=== 4. 星宿一 v1.1 ===');

test('Constellation Ex1: Qinglong Wind mutation pierces Wood Shield, lifesteals 0.6, triggers 四海回春', () => {
  // rng = 0.5 (<0.9 wind mutate, >0.2 qinglong spirit no-fire)
  const m = createMatchState({ p1Trait: 'constellation', p2Trait: 'none', rng: fixedRng([0.5]) });
  m.round = 5;
  m.players.p1.constellation.palace = 'qinglong';
  m.players.p1.constellation.spirits = [{ palace: 'qinglong', heaven: false }];
  m.players.p1.constellation.fourSymbols.wood = 9;
  m.players.p1.hp = 80;
  m.placements.p1 = [makeOrder('basic_slash'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  m.placements.p2 = [makeOrder('element_shield', { shieldElement: 'wood' }), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  resolveSlot(m, 0);
  assert.equal(m.players.p2.hp, 97); // 3 wind dmg pierced wood shield
  assert.equal(m.players.p1.maxHp, 120); // +20 from 四海回春
  assert.equal(m.players.p1.hp, 90.6); // 80 + 0.6 lifesteal + 10 四海回春
  assert.equal(m.players.p1.constellation.fourSymbols.wood, 1);
});

test('Constellation Ex3: Baihu Lou 10% pierces Guard (0.55) + follow-up + 天靈 upgrade 虎嘯山河', () => {
  // rng = 0.99 ensures no crits for exact deterministic check
  const m = createMatchState({ p1Trait: 'constellation', p2Trait: 'none', rng: fixedRng([0.99]) });
  m.round = 9;
  const cs = m.players.p1.constellation;
  cs.palace = 'baihu';
  cs.spirits = [{ palace: 'baihu', heaven: false }];
  cs.fourSymbols.metal = 8;
  cs.marks = ['bh_kui', 'bh_lou', 'bh_wei', 'bh_mao', 'bh_bi', 'bh_zi'];
  syncMaxHp(m.players.p1);
  m.placements.p1 = [makeOrder('basic_slash', { mansionMark: 'bh_shen' }), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  m.placements.p2 = [makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  resolveSlot(m, 0);
  // Slash: (4 + 1) * 1.1 * 0.1 = 0.55; Follow-up: 2 * 0.1 = 0.2; 虎嘯山河: 25 + 天靈白虎 follow-up 4 = 29
  // Total = 0.55 + 0.2 + 29 = 29.75 -> P2 HP = 70.25
  assert.equal(m.players.p2.hp, 70.25);
  assert.equal(cs.spirits[0].heaven, true);
  assert.equal(cs.marks.length, 0);
});

test('Constellation Ex4: Zhuque >=30 cross-palace combo 九霄劫火 (60 dmg) retains 天靈朱雀 & Nirvana revives to 20 + 10 Fire', () => {
  const m = createMatchState({ p1Trait: 'constellation', p2Trait: 'none', rng: fixedRng([0.99]) });
  m.round = 10;
  const cs = m.players.p1.constellation;
  cs.palace = 'zhuque';
  cs.spirits = [{ palace: 'zhuque', heaven: true }];
  cs.fourSymbols.fire = 31;
  cs.fireThresholdsTriggered = { 10: true, 20: true, 30: true };
  cs.marks = ['ql_jiao', 'ql_kang', 'ql_di', 'ql_fang', 'ql_xin', 'ql_wei'];
  m.placements.p1 = [makeOrder('guard', { mansionMark: 'ql_ji' }), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  m.placements.p2 = [makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  resolveSlot(m, 0);
  // 天靈朱雀 active fire 2 dmg + 九霄劫火強化 (40 fire + 20 wood) = 62 dmg -> P2 HP = 38
  assert.equal(m.players.p2.hp, 38);
  assert.equal(cs.palace, 'qinglong');
  assert.equal(cs.nirvana, true);
  assert.equal(cs.spirits.length, 2); // 天靈朱雀 + 青龍

  // Lethal hit triggers Nirvana!
  m.players.p1.hp = 2;
  m.players.p2.enchant = { element: 'fire', stacks: 3 }; // 9 fire dmg
  m.placements.p1 = [makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  m.placements.p2 = [makeOrder('basic_slash'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  resolveSlot(m, 0);
  assert.equal(m.players.p1.hp, 20);
  assert.equal(cs.nirvana, false);
  assert.equal(cs.nirvanaUsed, true);
  // P2 took 2 (天靈朱雀 before death) + 10 (涅槃免費南明神焰) = 12 -> 38 - 12 = 26
  assert.equal(m.players.p2.hp, 26);
});

console.log('=== 5. 時序一 v1.2 ===');

test('Chronos v1.2 Ex1: Time Flaw (+4) + Attack Fruit (Fire 18) + 2x 1-Fire Slash repay (0 loop=9, 1 loop=floor(9.36)=9)', () => {
  const m = createMatchState({ p1Trait: 'chronos', p2Trait: 'none' });
  m.round = 1;
  m.placements.p1 = [
    makeOrder('time_flaw', { attackFruit: { element: 'fire', amount: 18 } }),
    makeOrder('fire_enchant'),
    makeOrder('basic_slash', { repayDebt: true, targetTimeMark: 1 }),
    makeOrder('fire_enchant'),
    makeOrder('basic_slash', { repayDebt: true, targetTimeMark: 1 }),
  ];
  m.placements.p2 = [
    makeOrder('basic_slash'),
    makeOrder('guard'),
    makeOrder('element_shield', { shieldElement: 'fire' }),
    makeOrder('guard'),
    makeOrder('element_shield', { shieldElement: 'fire' }),
  ];
  resolveSlot(m, 0);
  assert.equal(m.players.p1.hp, 97);
  assert.equal(m.players.p2.hp, 82);
  assert.equal(m.players.p2.chronos.soulBar, 18);
  assert.equal(m.players.p2.chronos.timeMarks[0].snapshot.timeFlaw, true);
  assert.ok(m.players.p2.chronos.timeMarks[0].snapshot.label.includes('破綻+4'));
  resolveSlot(m, 1);
  resolveSlot(m, 2);
  assert.equal(m.players.p1.chronos.debts[0].layers, 9);
  assert.equal(m.players.p2.chronos.soulBar, 9);
  assert.equal(m.players.p1.chronos.causeLoop, 1);
  resolveSlot(m, 3);
  resolveSlot(m, 4);
  assert.equal(m.players.p1.chronos.debts.length, 0);
  assert.equal(m.players.p2.chronos.soulBar, 0);
  assert.equal(m.players.p1.chronos.causeLoop, 2);
  assert.equal(m.players.p2.hp, 82);
});

test('Chronos v1.2: Cause Loop +4%/stack uncapped applies to normal attacks & repay snapshots after Time Flaw +4', () => {
  const m = createMatchState({ p1Trait: 'chronos', p2Trait: 'none' });
  m.round = 2;
  m.players.p1.chronos.causeLoop = 5; // +20% (x1.20)
  m.players.p2.chronos.timeFlawTurns = 2; // +4
  m.players.p1.enchant = { element: 'fire', stacks: 1 }; // 5 fire
  m.placements.p1 = [makeOrder('basic_slash'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  m.placements.p2 = [makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  resolveSlot(m, 0);
  // (5 + 4) * 1.20 = 10.8
  assert.equal(m.players.p2.hp, 89.2);
});

test('Chronos v1.2 Ex4: Negative HP (-8 + 18 SoulBar), 1-HP lock, repay clears SoulBar -> instant kill', () => {
  const m = createMatchState({ p1Trait: 'chronos', p2Trait: 'none' });
  m.round = 7;
  m.players.p2.hp = 10;
  m.placements.p1 = [
    makeOrder('time_flaw', { attackFruit: { element: 'fire', amount: 18 } }),
    makeOrder('basic_slash'), // non-repay while in debt -> 1 HP lock!
    makeOrder('fire_enchant'),
    makeOrder('basic_slash', { repayDebt: true, targetTimeMark: 1 }),
    makeOrder('fire_enchant'),
  ];
  m.placements.p2 = [
    makeOrder('guard'),
    makeOrder('guard'),
    makeOrder('guard'),
    makeOrder('guard'),
    makeOrder('guard'),
  ];
  resolveSlot(m, 0);
  assert.equal(m.players.p2.hp, -8);
  assert.equal(m.players.p2.chronos.soulBar, 18);
  assert.equal(m.winner, null); // Negative HP immunity!
  resolveSlot(m, 1);
  assert.equal(m.players.p2.hp, -8); // unchanged because <= 1!
  resolveSlot(m, 2);
  resolveSlot(m, 3); // repaid 9 -> 9 left
  assert.equal(m.players.p2.chronos.soulBar, 9);
  assert.equal(m.winner, null);
  resolveSlot(m, 4); // fire enchant
  m.round = 8;
  m.placements.p1 = [makeOrder('basic_slash', { repayDebt: true, targetTimeMark: 1 }), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  m.placements.p2 = [makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  resolveSlot(m, 0);
  assert.equal(m.players.p2.chronos.soulBar, 0);
  assert.equal(m.winner, 'p1');
});

console.log('=== 6. 善惡一 v1.1 ===');

test('VirtueSin Ex1: 105 HP, Saint clears 4 KarmaFire (-8 MaxHP -> 97), low-merit Slaughter -> Corrupted (-20 -> 77)', () => {
  const m = createMatchState({ p1Trait: 'virtue_sin', p2Trait: 'none', rng: fixedRng([0.99]) });
  assert.equal(m.players.p1.hp, 105);
  m.round = 5;
  m.players.p1.virtueSin.merit = 19;
  m.players.p2.virtueSin.karmaFire = 4;
  m.placements.p1 = [makeOrder('guard', { vsMark: 'justice' }), makeOrder('basic_slash', { vsMark: 'slaughter' }), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  m.placements.p2 = [makeOrder('basic_slash'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  resolveSlot(m, 0);
  assert.equal(m.players.p1.virtueSin.state, 'saint');
  assert.equal(m.players.p1.maxHp, 97); // 105 - 8
  assert.equal(m.players.p2.virtueSin.karmaFire, 0);
  // Drop merit to 5 and play slaughter (rng 0.99 fails 50% purify -> Corrupted!)
  m.players.p1.virtueSin.merit = 5;
  resolveSlot(m, 1);
  assert.equal(m.players.p1.virtueSin.corrupted, true);
  assert.equal(m.players.p1.virtueSin.state, 'demon');
  assert.equal(m.players.p1.maxHp, 77); // 97 - 20
});

test('VirtueSin Ex2: Heaven Lord Invincible blocks 40.8 Moon Nuke, Tianqing deals 40 Fire + 10 Heal, Revive drains enemy', () => {
  const m = createMatchState({ p1Trait: 'virtue_sin', p2Trait: 'moon' });
  m.round = 8;
  const vs = m.players.p1.virtueSin;
  vs.state = 'heaven_lord';
  vs.lockedFinal = true;
  vs.merit = 25;
  vs.heavenMight = 3;
  m.players.p1.hp = 60;
  m.players.p2.moon = { stacks: 12, isNight: true, phases: ['full', 'new', 'new', 'new', 'new'], nightfallCount: 0 };
  m.placements.p1 = [
    makeOrder('invincible', { vsMark: 'justice' }),
    makeOrder('basic_slash', { vsMark: 'justice', useTianqing: true }),
    makeOrder('guard', { vsMark: 'justice' }),
    makeOrder('guard', { vsMark: 'justice' }),
    makeOrder('guard', { vsMark: 'justice' }),
  ];
  m.placements.p2 = [
    makeOrder('eclipse_codex'),
    makeOrder('guard'),
    makeOrder('basic_slash'),
    makeOrder('guard'),
    makeOrder('guard'),
  ];
  resolveSlot(m, 0);
  assert.equal(m.players.p1.hp, 60); // Completely blocked 40.8!
  assert.equal(vs.merit, 19); // 25 - 10 + 4 = 19
  assert.equal(vs.heavenMight, 5); // 3 + 2 (>=10 raw)
  assert.equal(m.players.p2.hp, 98); // 2 Light dmg from 聖光裁決!

  // Slot 1: 1-Fire Enchant + Tianqing (5 天威 -> +10 heal, (5 + 15) * 2 = 40 Fire + 2 Light!)
  m.players.p1.enchant = { element: 'fire', stacks: 1 };
  resolveSlot(m, 1);
  assert.equal(m.players.p1.hp, 70); // 60 + 10 overflow heal
  assert.equal(m.players.p2.hp, 56); // 98 - 40 - 2 聖光
  assert.equal(m.players.p2.virtueSin.shadowSplitTurns, 5);
  assert.equal(vs.merit, 21); // 19 + 2

  // Slot 2: P1 takes lethal damage from P2 (who has 分影) -> 奪捨 revives!
  m.players.p1.hp = 2;
  m.players.p2.enchant = { element: 'fire', stacks: 2 }; // 7 fire dmg
  resolveSlot(m, 2);
  // merit = 21 => m = floor(21 / 10) = 2
  assert.equal(m.players.p1.hp, 2);
  assert.equal(vs.reviveUsed, true);
  assert.equal(vs.state, 'none');
  assert.equal(m.players.p2.maxHp, 98); // drained 2 MaxHP
});

test('VirtueSin Ex4: Demon Gate 47 Blood Pool summons 3 Demons + Bone Dragon Self-Destruct (20 dmg + 1 HP lock)', () => {
  const m = createMatchState({ p1Trait: 'virtue_sin', p2Trait: 'none', rng: fixedRng([0.5]) });
  m.round = 7;
  const vs = m.players.p1.virtueSin;
  vs.state = 'demon';
  vs.bloodPool = 47;
  const ok = openDemonGate(m.players.p1, fixedRng([0.5, 0.1, 0.99]), []);
  assert.equal(ok, true);
  assert.equal(vs.state, 'demon_lord');
  assert.equal(vs.demons.length, 3);
  // Set exact 3 demons from Ex4: skeleton, soul_hound, bone_dragon
  vs.demons = [
    { uid: 'd1', id: 'skeleton', name: '骷髏', chargeReady: false, tauntsUsed: 0 },
    { uid: 'd2', id: 'soul_hound', name: '噬魂犬', chargeReady: false, tauntsUsed: 0 },
    { uid: 'd3', id: 'bone_dragon', name: '焚世骨龍', chargeReady: false, tauntsUsed: 0 },
  ];
  m.players.p1.hp = 50;
  m.placements.p1 = [makeOrder('basic_slash', { vsMark: 'slaughter' }), makeOrder('guard', { vsMark: 'slaughter' }), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  m.placements.p2 = [makeOrder('heal'), makeOrder('basic_slash'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  resolveSlot(m, 0);
  // P2 takes 3 phys + 2 skeleton + 1 hound + 2 dragon = 8 dmg, heals 1 => 93 HP; P1 heals 1 from hound => 51 HP
  assert.equal(m.players.p2.hp, 93);
  assert.equal(m.players.p1.hp, 51);

  // Slot 1: P1 at 2 HP takes 5 fire dmg -> Bone Dragon self-destructs for 20 dmg & locks P1 at 1 HP!
  m.players.p1.hp = 2;
  m.players.p2.hp = 15;
  m.players.p2.enchant = { element: 'fire', stacks: 1 };
  resolveSlot(m, 1);
  assert.equal(m.players.p1.hp, 1);
  assert.equal(m.winner, 'p1'); // P2 dropped 15 -> -5 and died!
});

console.log('=== 7. 夢貘一 v1.2 ===');

test('Dream v1.2 Ex1: Sleep Enhanced Shield (35% reflect 2.45, +4 sleepiness) + Enhanced Heal double deduction + non-matching 50% min-3 no-loss', () => {
  const m = createMatchState({ p1Trait: 'dream', p2Trait: 'none' });
  m.round = 4;
  m.players.p1.hp = 85;
  m.players.p1.dream.stage = 'sleep';
  m.players.p1.dream.sleepiness = 12;
  m.players.p2.enchant = { element: 'fire', stacks: 2 }; // 7 fire dmg
  m.placements.p1 = [
    makeOrder('element_shield', { shieldElement: 'fire' }),
    makeOrder('heal'),
    makeOrder('element_shield', { shieldElement: 'water' }), // non-matching vs 3 phys -> heal 3 -> 82==82 no loss!
    makeOrder('guard'),
    makeOrder('guard'),
  ];
  m.placements.p2 = [
    makeOrder('basic_slash'),
    makeOrder('basic_slash'),
    makeOrder('basic_slash'),
    makeOrder('guard'),
    makeOrder('guard'),
  ];
  // Slot 0: Enhanced Fire Shield blocks 7 Fire -> reflects 2.45, +3 shield +1 no-loss = 16 sleepiness
  resolveSlot(m, 0);
  assert.equal(m.players.p1.hp, 85);
  assert.equal(m.players.p2.hp, 97.55); // 100 - 2.45
  assert.equal(m.players.p1.dream.sleepiness, 16);

  // Slot 1: 1-Fire Slash (5 dmg) vs Enhanced Heal (+2 heal => 82 < 85 net loss -> -1 card -1 passive = 14, P2 +1 disturb)
  m.players.p2.enchant = { element: 'fire', stacks: 1 };
  resolveSlot(m, 1);
  assert.equal(m.players.p1.hp, 82);
  assert.equal(m.players.p1.dream.sleepiness, 14);
  assert.equal(m.players.p2.dream.disturb, 1);

  // Slot 2: 3 Phys dmg vs Enhanced Water Shield -> 82-3=79, spend 1 sleepiness (13) heal max(3, 1.5)=3 -> 82>=82 no loss -> +1 sleepiness = 14, P2 disturb stays 1!
  resolveSlot(m, 2);
  assert.equal(m.players.p1.hp, 82);
  assert.equal(m.players.p1.dream.sleepiness, 14);
  assert.equal(m.players.p2.dream.disturb, 1);
});

test('Dream v1.2 Ex2: Power DreamWalk Slash -> Dream Entangle (10 dark pierces Dark Shield, keeps Fire enchant) & <4 sleepiness -> 5 Fire + Dream End (21 Dark, refunds 5 sleepiness)', () => {
  const m = createMatchState({ p1Trait: 'dream', p2Trait: 'none' });
  m.round = 6;
  m.players.p1.dream.stage = 'deep_sleep';
  m.players.p1.dream.branch = 'power';
  m.players.p1.dream.sleepiness = 22;
  m.players.p1.enchant = { element: 'fire', stacks: 1 };
  m.players.p2.dream.disturb = 3;

  const dwSlash1 = makeOrder('basic_slash');
  dwSlash1.card.dreamWalk = true;
  const dwSlash2 = makeOrder('basic_slash');
  dwSlash2.card.dreamWalk = true;

  m.placements.p1 = [dwSlash1, dwSlash2, makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  m.placements.p2 = [
    makeOrder('element_shield', { shieldElement: 'dark' }),
    makeOrder('guard'),
    makeOrder('guard'),
    makeOrder('guard'),
    makeOrder('guard'),
  ];

  // Slot 0: 22 sleepiness -> -4 (=18), max(10, 20 - 11) = 10 Dark pierces Dark Shield, keeps Fire enchant!
  resolveSlot(m, 0);
  assert.equal(m.players.p1.dream.sleepiness, 18);
  assert.equal(m.players.p1.enchant?.element, 'fire');
  assert.equal(m.players.p1.enchant?.stacks, 1);
  assert.equal(m.players.p1.hp, 100); // no dark shield reflect!
  assert.equal(m.players.p2.hp, 90);

  // Slot 1: Drop sleepiness to 2 -> <4 plays normal Fire Slash (5 Fire) + converts 2 sleepiness to 2 remnant -> 《夢醒時分》 15 + 2*3 = 21 Dark -> refunds 5 sleepiness, 0 drowsy!
  m.players.p1.dream.sleepiness = 2;
  resolveSlot(m, 1);
  assert.equal(m.players.p2.hp, 64); // 90 - 5 - 21 = 64
  assert.equal(m.players.p2.dream.disturb, 0);
  assert.equal(m.players.p1.dream.stage, 'awake');
  assert.equal(m.players.p1.dream.sleepiness, 5);
  assert.equal(m.players.p1.dream.remnant, 0);
  assert.equal(m.players.p1.dream.drowsyTurns, 0);
});

test('Dream v1.2 Ex3: Wish Shop (Nuke+Radiation ignoring Poison Shield, Daze, Slot-5 Wake 22.5) & 0-Sleepiness Round-End Penalty + Hide', () => {
  const m = createMatchState({ p1Trait: 'dream', p2Trait: 'none', rng: fixedRng([0.99]) });
  startNewRound(m);
  m.players.p1.dream.stage = 'deep_sleep';
  m.players.p1.dream.branch = 'wish';
  m.players.p1.dream.sleepiness = 22;
  m.players.p2.dream.disturb = 4;

  const bNuke1 = buyDreamShopCard(m, 'p1', 'dream_nuke');
  const bNuke2 = buyDreamShopCard(m, 'p1', 'dream_nuke');
  const bSleep = buyDreamShopCard(m, 'p1', 'dream_sleep');
  const bWake = buyDreamShopCard(m, 'p1', 'dream_wake');
  assert.equal(bNuke1.ok && bNuke2.ok && bSleep.ok && bWake.ok, true);
  assert.equal(m.players.p1.dream.sleepiness, 3);

  // Verify dream_wake is rejected on Slot 1..4
  const badRes = submitPlacement(m, 'p1', [
    { card: bWake.card },
    makeOrder('guard'),
    makeOrder('guard'),
    makeOrder('guard'),
    makeOrder('guard'),
  ]);
  assert.equal(badRes.valid, false);

  m.placements.p1 = [
    { card: bSleep.card },
    { card: bNuke1.card },
    { card: bNuke2.card },
    makeOrder('guard'),
    { card: bWake.card },
  ];
  m.placements.p2 = [
    makeOrder('guard'),
    makeOrder('guard'),
    makeOrder('element_shield', { shieldElement: 'poison' }), // Poison shield does NOT block Radiation!
    makeOrder('purify'), // Purify does NOT remove Radiation!
    makeOrder('element_shield', { shieldElement: 'dark' }), // Wake ignores Dark Shield!
  ];
  m.phase = 'resolving';
  resolveAllRemainingSlots(m);
  // P2 dmg breakdown:
  // Slot 0: daze applied (4 turns)
  // Slot 1: Nuke1 10 Fire + rad1(5)
  // Slot 2: rad1 ticks 3 Poison (ignores Poison Shield) + Nuke2 10 Fire + rad2(5)
  // Slot 3: rad1+rad2 tick 6 Poison (Purify doesn't remove!)
  // Slot 4: rad1+rad2 tick 6 Poison + Wake 10 + 2*4 + 1.5*3 = 22.5 Dark (ignores Dark Shield)
  // Total dmg = 10 + 3 + 10 + 6 + 6 + 22.5 = 57.5 -> P2 HP = 42.5
  assert.equal(m.players.p2.hp, 42.5);
  assert.equal(m.players.p1.dream.stage, 'awake');
  assert.equal(m.players.p1.dream.drowsyTurns, 0);

  // Contrast case: spend to 0 sleepiness with dream_hide (Slot 0) -> non-chosen Slot 1 takes 0, chosen Slot 0 takes x2.5, round-end penalty triggers!
  const m2 = createMatchState({ p1Trait: 'dream', p2Trait: 'none', rng: fixedRng([0.99]) });
  startNewRound(m2);
  m2.players.p1.dream.stage = 'deep_sleep';
  m2.players.p1.dream.branch = 'wish';
  m2.players.p1.dream.sleepiness = 22;
  m2.players.p2.dream.disturb = 4;
  assert.equal(buyDreamShopCard(m2, 'p1', 'dream_hide', 0).ok, true); // -8 -> 14
  const n1 = buyDreamShopCard(m2, 'p1', 'dream_nuke'); // -6 -> 8
  const h1 = buyDreamShopCard(m2, 'p1', 'dream_big_heal'); // -4 -> 4
  const h2 = buyDreamShopCard(m2, 'p1', 'dream_big_heal'); // -4 -> 0
  assert.equal(m2.players.p1.dream.sleepiness, 0);
  m2.players.p1.dream.shopHand = []; // all 3 placed
  m2.placements.p1 = [makeOrder('guard'), { card: h1.card }, { card: h2.card }, { card: n1.card }, makeOrder('guard')];
  m2.placements.p2 = [makeOrder('basic_slash'), makeOrder('basic_slash'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  m2.players.p2.enchant = { element: 'fire', stacks: 1 }; // Slot 0: 5 Fire -> chosen hideSlot 0 -> 5 * 2.5 = 12.5!
  m2.phase = 'resolving';
  resolveSlot(m2, 0);
  // Note: >5 dmg while sleepiness <= 2 in wish normally exits! Wait: test hideSlot non-chosen (Slot 1) with non-lethal first:
  // Let's check exact Ex3 contrast without >5 hit on hideSlot:
  const m3 = createMatchState({ p1Trait: 'dream', p2Trait: 'none', rng: fixedRng([0.99]) });
  startNewRound(m3);
  m3.players.p1.dream.stage = 'deep_sleep';
  m3.players.p1.dream.branch = 'wish';
  m3.players.p1.dream.sleepiness = 22;
  m3.players.p2.dream.disturb = 4;
  assert.equal(buyDreamShopCard(m3, 'p1', 'dream_hide', 4).ok, true); // hide on Slot 4
  const sn = buyDreamShopCard(m3, 'p1', 'dream_nuke');
  const sh1 = buyDreamShopCard(m3, 'p1', 'dream_big_heal');
  const sh2 = buyDreamShopCard(m3, 'p1', 'dream_big_heal');
  assert.equal(m3.players.p1.dream.sleepiness, 0);
  m3.players.p1.dream.shopHand = [];
  m3.placements.p1 = [{ card: sh1.card }, { card: sh2.card }, { card: sn.card }, makeOrder('guard'), makeOrder('guard')];
  m3.placements.p2 = [makeOrder('basic_slash'), makeOrder('basic_slash'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  m3.phase = 'resolving';
  resolveAllRemainingSlots(m3);
  assert.equal(m3.players.p1.hp, 100); // Slots 0 & 1 hid -> 0 dmg!
  assert.equal(m3.players.p1.dream.stage, 'awake'); // 0-sleepiness round-end forced exit!
  assert.equal(m3.players.p2.dream.disturb, 0); // Cleared without Wake Up Anger!
  assert.equal(m3.players.p1.dream.drowsyTurns, 3); // Full 3-action drowsy!
});

test('Dream v1.2 Ex4: Chaos 30% Time Desync keeps Chronos attackFruit on Slot 1, triggers pre-Slot-1 Wake Up Anger (24 Dark) & 1 drowsy', () => {
  // rng 0.05 < 0.30 guarantees Time Desync triggers
  const m = createMatchState({ p1Trait: 'dream', p2Trait: 'chronos', rng: fixedRng([0.05, 0.5, 0.2, 0.7, 0.1, 0.9]) });
  startNewRound(m);
  m.players.p1.dream.stage = 'deep_sleep';
  m.players.p1.dream.branch = 'chaos';
  m.players.p1.dream.sleepiness = 4;
  m.players.p1.dream.remnant = 0;
  m.players.p2.dream.disturb = 5;

  const p1Slots = m.players.p1.hand.slice(0, 5).map((card) => ({ card }));
  const p2Slots = m.players.p2.hand.slice(0, 5).map((card, i) =>
    i === 0 ? { card, attackFruit: { element: 'fire', amount: 10 } } : { card }
  );
  submitPlacement(m, 'p1', p1Slots);
  submitPlacement(m, 'p2', p2Slots);

  // Chronos attackFruit MUST stay on Slot 0!
  assert.equal(m.placements.p2[0].attackFruit?.amount, 10);
  // Time Desync (8 Dark) + Wake Up Anger (10 + 2*(5+2) = 24 Dark) = 32 Dark -> P2 HP = 68!
  assert.equal(m.players.p2.hp, 68);
  assert.equal(m.players.p2.dream.disturb, 0);
  assert.equal(m.players.p1.maxHp, 100); // NO MaxHP penalty!
  assert.equal(m.players.p1.dream.stage, 'awake');
  assert.equal(m.players.p1.dream.sleepiness, 0);
  assert.equal(m.players.p1.dream.remnant, 0);
  assert.equal(m.players.p1.dream.drowsyTurns, 1); // 3 - 2 remnant = 1!
});

console.log('=== 8. 異界一 v1.1 ===');

test('Otherworld v1.1 Ex1: 60-card 20/20/20 color split, 5 polluted played transmits 3 (not 4), unplayed reshuffle polluted back to deck, enemy polluted stays in hand', () => {
  const m = createMatchState({ p1Trait: 'otherworld', p2Trait: 'none' });
  const cCounts = { mirror: 0, define: 0, chaos: 0 };
  for (const c of m.players.p1.deck) cCounts[c.owColor]++;
  assert.deepEqual(cCounts, { mirror: 20, define: 20, chaos: 20 });

  startNewRound(m);
  // Give P1 5 polluted cards (2 with mirror) to play, and 5 unpolluted (3 with mirror) held back
  for (let i = 0; i < 5; i++) {
    m.players.p1.hand[i].polluted = true;
    m.players.p1.hand[i].pollutedBy = 'p1';
    m.players.p1.hand[i].owColor = i < 2 ? 'mirror' : null;
  }
  for (let i = 5; i < 10; i++) {
    m.players.p1.hand[i].polluted = false;
    m.players.p1.hand[i].owColor = i < 8 ? 'mirror' : 'define';
  }
  // Mark 2 of P2's unplayed cards as already polluted to verify enemy hand retention!
  m.players.p2.hand[8].polluted = true;
  m.players.p2.hand[9].polluted = true;
  const p1DeckBefore = m.players.p1.deck.length;

  const s1 = m.players.p1.hand.slice(0, 5).map((card) => ({ card, shieldElement: 'fire' }));
  const s2 = m.players.p2.hand.slice(0, 5).map((card) => ({ card, shieldElement: 'fire' }));
  submitPlacement(m, 'p1', s1);
  submitPlacement(m, 'p2', s2);
  resolveAllRemainingSlots(m);

  // 2 mirror evolutions converted
  assert.equal(m.players.p1.otherworld.mirror, 2);
  // 5 polluted played -> transmits exactly 3 to P2's played cards in discard!
  const p2PollutedInDiscard = m.players.p2.discard.filter((c) => c.polluted).length;
  assert.equal(p2PollutedInDiscard, 3);
  // P1's 5 unplayed cards reshuffled back into P1's deck with polluted=true
  assert.equal(m.players.p1.deck.length, p1DeckBefore + 5);
  assert.equal(m.players.p1.hand.length, 0);
  // P2's 2 unplayed polluted cards stayed in P2's hand!
  assert.equal(m.players.p2.hand.length, 2);
  assert.equal(m.players.p2.hand.every((c) => c.polluted), true);
  // Next round P2 draws 8 to reach 10 total
  startNewRound(m);
  assert.equal(m.players.p2.hand.length, 10);
});

test('Otherworld v1.1 Ex2: Mirror 15 stacks (30% DR cap + 3 shadows), Round 10 +2 resentment, floor-1 transfer & >=20 double execution (96 dark)', () => {
  // rng 0.99 ensures shadows don't randomly fire when testing exact transfer, and 0.0 triggers shadows
  const m = createMatchState({ p1Trait: 'otherworld', p2Trait: 'none', rng: fixedRng([0.99]) });
  m.round = 10;
  m.players.p1.otherworld.mirror = 15; // 30% DR cap, 3 shadows
  m.players.p2.otherworld.resentment = 11;

  activateOtherworldDomain(m, 'p1', 'mirror', 'full_hand');
  assert.equal(m.otherworldDomain.shadows, 3);
  assert.equal(m.players.p1.otherworld.pain, 3); // fixed +3 opening pain
  assert.equal(m.players.p2.otherworld.pain, 13); // 11 + 2 (round >=10) = 13

  // 3 slots of P1 《汙染蔓延》 single-sided dmg -> pain moves 3:13 -> 2:14 -> 1:15 -> (0->floor 1):16!
  m.placements.p1 = [
    makeOrder('pollution_spread'),
    makeOrder('pollution_spread'),
    makeOrder('pollution_spread'),
    makeOrder('guard'),
    makeOrder('guard'),
  ];
  m.placements.p2 = [makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  resolveSlot(m, 0);
  assert.equal(m.players.p1.otherworld.pain, 2);
  assert.equal(m.players.p2.otherworld.pain, 14);
  resolveSlot(m, 1);
  assert.equal(m.players.p1.otherworld.pain, 1);
  assert.equal(m.players.p2.otherworld.pain, 15);
  resolveSlot(m, 2);
  assert.equal(m.players.p1.otherworld.pain, 1); // floor 1 triggered!
  assert.equal(m.players.p2.otherworld.pain, 16);

  // Set Slot 10 finale with pain 2 vs 24 -> P1 takes 2*2=4 dark, P2 takes 24*4=96 dark (absolute pierce)!
  m.players.p1.hp = 50;
  m.players.p2.hp = 80;
  m.players.p1.otherworld.pain = 2;
  m.players.p2.otherworld.pain = 24;
  m.otherworldDomain.elapsedSlots = 9;
  resolveSlot(m, 3);
  assert.equal(m.players.p1.hp, 46); // 50 - 4 (NOT reduced by 30% Mirror DR!)
  assert.equal(m.players.p2.hp, -16); // 80 - 96 -> P2 dead!
  assert.equal(m.winner, 'p1');
});

test('Otherworld v1.1 Ex3: Folklore taboo only picks from union of existing base cards in both initial 60-card decks + Rule 4-HP heal cap', () => {
  const deckA = { pollution_spread: 6, basic_slash: 15, heal: 15, guard: 12, element_shield: 12 };
  const deckB = { basic_slash: 15, fire_enchant: 15, element_shield: 10, heal: 10, dodge: 10 };
  const m = createMatchState({ p1Trait: 'otherworld', p2Trait: 'none', p1Deck: deckA, p2Deck: deckB });
  m.round = 9;
  m.players.p1.otherworld.rule = 10; // 2 taboos, heal cap = 4
  activateOtherworldDomain(m, 'p1', 'folklore', 'desperate');
  assert.equal(m.otherworldDomain.tabooCards.length, 2);
  const allowedBaseUnion = new Set(['basic_slash', 'heal', 'guard', 'element_shield', 'fire_enchant', 'dodge']);
  for (const cid of m.otherworldDomain.tabooCards) {
    assert.equal(allowedBaseUnion.has(cid), true);
  }
  assert.equal(m.players.p1.otherworld.pain, 8); // 5 desperate + 3 base opening = 8!

  // Rule heal cap = 4 HP (both unhit and hit)
  m.players.p1.hp = 80;
  m.placements.p1 = [makeOrder('heal'), makeOrder('heal'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  m.placements.p2 = [makeOrder('guard'), makeOrder('basic_slash'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  resolveSlot(m, 0);
  assert.equal(m.players.p1.hp, 84); // +4 cap!
  resolveSlot(m, 1);
  assert.equal(m.players.p1.hp, 85); // 84 - 3 + 4 = 85!
});

test('Otherworld v1.1 Ex4 + FAQ Q1 + Counter-Pollution + EndIsNear >=5 + Desperate Lock + Double Negative HP', () => {
  // 1) FAQ Q1: Endless 12 (40% unmatched DR, 3 shield elements) x Mirror 5 (0.97^5 = 0.858734) on physical attack
  const m = createMatchState({ p1Trait: 'otherworld', p2Trait: 'none', rng: fixedRng([0.99]) });
  m.round = 8;
  m.players.p1.otherworld.endless = 12; // 3 shield elements + 40% unmatched DR
  m.players.p1.otherworld.mirror = 5; // 0.97^5
  m.placements.p1 = [
    makeOrder('element_shield', { shieldElements: ['fire', 'water', 'dark'] }),
    makeOrder('pollution_spread'),
    makeOrder('end_is_near'),
    makeOrder('guard'),
    makeOrder('guard'),
  ];
  m.placements.p2 = [
    makeOrder('basic_slash'), // 3 phys -> unmatched shield -> 3 * 0.6 * 0.97^5 = 1.545721
    makeOrder('element_shield', { shieldElement: 'poison' }), // blocks pollution_spread -> counter-pollutes P2 shield!
    makeOrder('guard'),
    makeOrder('guard'),
    makeOrder('guard'),
  ];
  resolveSlot(m, 0);
  const expectedHp = Math.round((100 - 3 * 0.6 * Math.pow(0.97, 5)) * 1e6) / 1e6;
  assert.equal(m.players.p1.hp, expectedHp);

  // 2) Counter-pollution on Poison Shield
  resolveSlot(m, 1);
  assert.equal(m.placements.p2[1].card.polluted, true);

  // 3) 《終焉將至》 with 2 Fire Enchant = 1 + 4 = 5 Fire (>=5 real dmg -> +1 resentment!)
  m.players.p1.enchant = { element: 'fire', stacks: 2 };
  resolveSlot(m, 2);
  assert.equal(m.players.p2.otherworld.resentment, 1);

  // 4) Ex4: Maze +3 single roll & Double Negative HP ruling (-10 > -46 -> P1 wins!)
  const m2 = createMatchState({ p1Trait: 'otherworld', p2Trait: 'none', rng: fixedRng([0.99]) });
  m2.round = 8;
  m2.players.p1.otherworld.endless = 12;
  activateOtherworldDomain(m2, 'p1', 'maze', 'full_hand');
  m2.otherworldDomain.mazeSlots = [2, 7]; // 3rd and 8th slot
  m2.otherworldDomain.elapsedSlots = 2;
  m2.players.p1.otherworld.pain = 2;
  m2.players.p2.otherworld.pain = 10;
  m2.placements.p1 = [makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  m2.placements.p2 = [makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  // rng 0.99 >= 2/12 => P2 hit by Maze for +3 pain (10 -> 13)!
  resolveSlot(m2, 0);
  assert.equal(m2.players.p2.otherworld.pain, 13);

  // Slot 10 Double Negative HP: P1 hp -6 - 4 = -10, P2 hp 50 - 96 = -46 -> P1 wins!
  m2.players.p1.hp = -6;
  m2.players.p2.hp = 50;
  m2.players.p1.otherworld.pain = 2;
  m2.players.p2.otherworld.pain = 24;
  m2.otherworldDomain.elapsedSlots = 9;
  resolveSlot(m2, 1);
  assert.equal(m2.players.p1.hp, -10);
  assert.equal(m2.players.p2.hp, -46);
  assert.equal(m2.winner, 'p1');
});

test('Otherworld v1.1 Condition 2 Desperate Lock + Tie-breaker Choice', () => {
  const m = createMatchState({ p1Trait: 'otherworld', p2Trait: 'none' });
  m.round = 5;
  m.players.p1.hp = 2;
  m.players.p1.otherworld.mirror = 7;
  m.players.p1.otherworld.rule = 7; // Tie between mirror & folklore!
  m.placements.p1 = [makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  m.placements.p2 = [makeOrder('basic_slash'), makeOrder('basic_slash'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  m.players.p2.enchant = { element: 'fire', stacks: 2 }; // 7 fire lethal!
  resolveSlot(m, 0);
  // Desperate lock keeps P1 at 1 HP alive!
  assert.equal(m.players.p1.hp, 1);
  assert.equal(m.players.p1.otherworld.pendingDesperateLock, true);
  assert.equal(m.winner, null);
  // Slot 1 another lethal hit STILL keeps P1 at 1 HP!
  m.players.p2.enchant = { element: 'fire', stacks: 2 };
  resolveSlot(m, 1);
  assert.equal(m.players.p1.hp, 1);
  assert.equal(m.winner, null);

  // Next round start triggers tie-breaker choice!
  startNewRound(m);
  assert.equal(m.phase, 'choose_otherworld');
  assert.deepEqual(m.pendingOtherworldChoice.candidates, ['mirror', 'folklore']);
  assert.equal(chooseOtherworldDomain(m, 'p1', 'folklore'), true);
  assert.equal(m.otherworldDomain.type, 'folklore');
  assert.equal(m.phase, 'placement');
});

console.log('=== 9. 金融一 v1.1 (v2.6 定案) ===');

test('Finance v1.1 Table 4.1 + Ex1: Pre-R1 $20 2R CD, 3 Work + 2 Leisure hits (+$4 side hustle), C=$30 -> U=12.36, +0.80 QoL, $24 savings', () => {
  const m = createMatchState({ p1Trait: 'finance', p2Trait: 'none', p1FinanceN: 28 });
  const lCnt = m.players.p1.deck.filter((c) => c.finTag === 'leisure').length;
  const wCnt = m.players.p1.deck.filter((c) => c.finTag === 'work').length;
  assert.equal(lCnt, 28);
  assert.equal(wCnt, 32);

  // Start match -> Pre-R1 phase
  startNewRound(m);
  assert.equal(m.phase, 'finance_pre_r1');
  assert.equal(performFinanceOp(m, 'p1', { kind: 'buy_cd', term: 2, amount: 20 }).ok, true);
  assert.equal(m.players.p1.finance.investCash, 0);
  assert.equal(m.players.p1.finance.cash, 20);
  assert.equal(commitFinanceStep(m, 'p1', 0).ok, true);
  assert.equal(m.round, 1);
  assert.equal(m.phase, 'placement');

  // Place 3 Work cards + 2 Leisure basic_slash (both hit opponent)
  m.players.p1.hp = 95;
  const w1 = makeOrder('guard'); w1.card.finTag = 'work';
  const w2 = makeOrder('guard'); w2.card.finTag = 'work';
  const w3 = makeOrder('guard'); w3.card.finTag = 'work';
  const l1 = makeOrder('basic_slash'); l1.card.finTag = 'leisure';
  const l2 = makeOrder('basic_slash'); l2.card.finTag = 'leisure';
  m.placements.p1 = [w1, w2, w3, l1, l2];
  m.placements.p2 = [makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('heal'), makeOrder('heal')];
  m.phase = 'resolving';
  resolveAllRemainingSlots(m);
  assert.equal(m.phase, 'finance_round_end');
  // $20 start + $4 side hustle + $30 wage = $54 living cash!
  assert.equal(m.players.p1.finance.cash, 54);
  assert.equal(m.players.p1.finance.sideHustleRound, 4);
  assert.equal(m.players.p1.finance.passiveIncomeRound, 0);

  // Step D: Consume $30 -> $24 auto-rolls into savings, QoL +0.80 HP, U = 12.36
  commitFinanceStep(m, 'p1', 30);
  assert.equal(m.players.p1.finance.savings, 24);
  assert.equal(m.players.p1.finance.cash, 0);
  assert.equal(m.players.p1.hp, 95.8);
  assert.equal(Math.round(m.players.p1.finance.utility * 100) / 100, 12.36);
  assert.equal(m.players.p1.finance.fireActive, false);
  assert.equal(m.phase, 'round_end');
});

test('Finance v1.1 Ex2: Round 2 CD matures ($7.6 net) + $24 savings ($2.4 int) = $10.0 passive >= $8, repay $20 loan in Step D -> FIRE active + U=26.85 + QoL +2.0', () => {
  const m = createMatchState({ p1Trait: 'finance', p2Trait: 'none' });
  m.round = 2;
  m.players.p1.hp = 90;
  const f = m.players.p1.finance;
  f.cash = 20;
  f.investCash = 0;
  f.savings = 24;
  f.cds = [{ id: 'cd1', name: '2 輪定存', term: 2, remainingRounds: 1, principal: 20, returnRate: 1.38, netRate: 0.38 }];
  f.loans = [{ id: 'ln1', remainingRounds: 2, principal: 20 }];
  f.workPlayedRound = 2;
  f.leisurePlayedRound = 3;

  runFinanceAutoStepsABC(m, 'p1', []);
  f.pendingPhase = 'round_end';
  m.phase = 'finance_round_end';
  // Cash: 20 + 20(wage) + 26.4(sav) + 27.6(CD) - 3(15% loan interest) = 91
  assert.equal(f.cash, 91);
  assert.equal(f.passiveIncomeRound, 10); // 2.4 + 7.6 = 10.0!

  // Repay $20 loan in Step D -> D = 0! Then consume $45 -> U = 26.85, FIRE active, QoL +2.0!
  assert.equal(performFinanceOp(m, 'p1', { kind: 'repay_loan', amount: 20 }).ok, true);
  commitFinanceStep(m, 'p1', 45);
  assert.equal(Math.round(f.utility * 100) / 100, 26.85);
  assert.equal(f.fireActive, true);
  assert.equal(m.players.p1.hp, 92);
});

test('Finance v1.1 Ex3: FIRE U=35.0 Leisure 1-Fire Slash vs Fire Shield -> 40% pierce (5.15, 0 reflect) + 6.30 true dmg = 11.45 total + $2 side hustle', () => {
  const m = createMatchState({ p1Trait: 'finance', p2Trait: 'none' });
  m.round = 6;
  m.players.p1.finance.utility = 35.0;
  m.players.p1.finance.fireActive = true;
  m.players.p1.finance.cash = 0;
  m.players.p1.enchant = { element: 'fire', stacks: 1 }; // 5 Fire
  const atkOrder = makeOrder('basic_slash');
  atkOrder.card.finTag = 'leisure';
  m.placements.p1 = [atkOrder, makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  m.placements.p2 = [makeOrder('element_shield', { shieldElement: 'fire' }), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  resolveSlot(m, 0);
  // 5 * 2.575 = 12.875 * 40% = 5.15 (0 reflect!) + 6.30 true = 11.45 -> P2 HP = 88.55, P1 HP = 100!
  assert.equal(m.players.p2.hp, 88.55);
  assert.equal(m.players.p1.hp, 100);
  assert.equal(m.players.p1.finance.cash, 2);
});

test('Finance v1.1 Ex4: Low-consumption default (C=$12, gap=$8 -> -10 HP, -4 MaxHP, U halved) & Loan forced stock liquidation + Credit Bankruptcy', () => {
  // Part A: Low consumption C=$12 (gap $8)
  const m1 = createMatchState({ p1Trait: 'finance', p2Trait: 'none' });
  m1.round = 3;
  m1.players.p1.hp = 70;
  m1.players.p1.finance.cash = 12;
  m1.players.p1.finance.leisurePlayedRound = 2; // U_raw = 4.40 -> halved = 2.20
  m1.players.p1.finance.pendingPhase = 'round_end';
  m1.phase = 'finance_round_end';
  commitFinanceStep(m1, 'p1', 12);
  assert.equal(m1.players.p1.hp, 60); // 70 - ceil(8*1.2=9.6 => 10) = 60
  assert.equal(m1.players.p1.maxHp, 96); // 100 - ceil(8*0.5=4) = 96
  assert.equal(m1.players.p1.finance.utility, 2.2);

  // Part B: Loan default ($50 matured -> $57.5 due; cash $14.7 + sav $10*1.1=$11 + 2 shares@$8.0 + 5% div=$16.8 = $42.5 -> shortfall $15.0 -> -12 HP, -15 MaxHP, Bankrupt!)
  // rng 0.0 -> delta = -0.20 => stock $10.0 -> $8.0 exact!
  const m2 = createMatchState({ p1Trait: 'finance', p2Trait: 'none', rng: fixedRng([0.0]) });
  m2.round = 4;
  m2.players.p1.hp = 80;
  const f2 = m2.players.p1.finance;
  f2.cash = 14.7;
  f2.savings = 10;
  f2.shares = 2;
  f2.stockPrice = 10.0;
  f2.loans = [{ id: 'l1', remainingRounds: 1, principal: 50 }];
  f2.workPlayedRound = 0;
  runFinanceAutoStepsABC(m2, 'p1', []);
  assert.equal(f2.stockPrice, 8.0);
  assert.equal(f2.shares, 0);
  assert.equal(f2.loans.length, 0);
  assert.equal(f2.bankrupt, true);
  assert.equal(f2.loanDefaultedRound, true);
  assert.equal(m2.players.p1.hp, 68); // 80 - ceil(15 * 0.8 = 12) = 68
  assert.equal(m2.players.p1.maxHp, 85); // 100 - ceil(15 * 1.0 = 15) = 85
});

test('Otherworld Domain + Finance: skip round-end death checks (Step C & Step G) while inside 【異界空間】', () => {
  const m = createMatchState({ p1Trait: 'otherworld', p2Trait: 'finance', rng: fixedRng([0.2]) });
  m.round = 24;
  m.players.p1.otherworld.mirror = 20;
  activateOtherworldDomain(m, 'p1', 'mirror', 'desperate');
  assert.ok(m.otherworldDomain);

  // Simulate end of first 5 slots inside domain: P1 (Otherworld) dropped to negative HP (-2.5),
  // while P2 (Finance) also defaults on a loan & low consumption inside domain.
  m.otherworldDomain.elapsedSlots = 5;
  m.players.p1.hp = -2.5;
  m.players.p2.hp = 5;
  m.players.p2.finance.cash = 0;
  m.players.p2.finance.savings = 0;
  m.players.p2.finance.shares = 0;
  m.players.p2.finance.loans = [{ id: 'ln_dom', remainingRounds: 1, principal: 20 }];
  m.slotReports = [{ slotIndex: 4, logs: [] }];

  // Step C loan default settlement via finalizeRound MUST NOT kill either player inside domain!
  finalizeRound(m);
  assert.equal(m.phase, 'finance_round_end');
  assert.equal(m.winner, null);
  assert.equal(m.winReason, '');

  // Step G low-consumption settlement via commitFinanceStep MUST NOT kill either player inside domain!
  const res = commitFinanceStep(m, 'p2', 0);
  assert.equal(res.ok, true);
  assert.equal(m.phase, 'round_end');
  assert.equal(m.winner, null);
  assert.equal(m.winReason, '');
  assert.ok(m.players.p1.hp < 0);
  assert.ok(m.players.p2.hp <= 0);
});

console.log('=== 10. 魔術一 v1.0 (V4 定案) ===');

test('Magic v1.0 Ex1 + Secrecy: Subset Disguise (Heal disguised as Slash) + Option 2 (+10 MaxHP & +12 Heal, sealed) + 8-dmg piercing Success Show vs 48.8% DR Judgement', () => {
  const m = createMatchState({ p1Trait: 'magic', p2Trait: 'judgement' });
  startNewRound(m);
  // Set P2 Judgement with 3 Prestige + Authority (0.8^3 = 0.512 => 48.8% DR!)
  m.players.p2.judgement.prestige = 3;
  m.players.p2.judgement.authority = true;
  m.players.p2.judgement.nextSlot = 0;
  m.players.p2.judgement.nextTheme = 'forbid_attack';
  syncMaxHp(m.players.p2);
  m.phase = 'placement';

  // Verify remote sanitizer STRICTLY masks P1's 【謎底】 cards from P2!
  const p2ViewPlacement = sanitizeMatchForViewer(m, 'p2');
  const maskedCards = p2ViewPlacement.players.p1.hand.filter((c) => c.mystery);
  assert.equal(maskedCards.length, 2);
  assert.equal(maskedCards.every((c) => c.cardId === '__hidden_mystery__' && c.masked === true), true);

  // Craft P1 hand with 1 Mystery Heal disguised as Basic Slash in Slot 2 (index 2)
  m.players.p1.hp = 85;
  const mystHeal = makeCard('heal', { mystery: true });
  const o1 = makeOrder('basic_slash'); o1.magicPerform = true;
  const o2 = makeOrder('dodge');
  const o3 = { card: mystHeal, disguiseCardId: 'basic_slash' };
  const o4 = makeOrder('element_shield', { shieldElement: 'fire' });
  const o5 = makeOrder('fire_enchant');
  m.players.p1.hand = [o1.card, o2.card, o3.card, o4.card, o5.card];
  const p2Slots = [makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  m.players.p2.hand = p2Slots.map((x) => x.card);

  submitPlacement(m, 'p1', [o1, o2, o3, o4, o5]);
  submitPlacement(m, 'p2', p2Slots);
  assert.equal(m.phase, 'magic_expose');

  // Verify P2 viewing magic_expose sees disguised 'basic_slash' in Slot 2 and mystery=false (ZERO leak!)
  const p2ViewExpose = sanitizeMatchForViewer(m, 'p2');
  assert.equal(p2ViewExpose.placements.p1[2].card.cardId, 'basic_slash');
  assert.equal(p2ViewExpose.placements.p1[2].card.mystery, false);

  // P2 exposes Slots 0 & 3 -> both miss Slot 2!
  const expRes = submitMagicExpose(m, 'p2', [0, 3]);
  assert.equal(expRes.ok, true);
  assert.equal(expRes.caught, false);
  assert.equal(m.phase, 'magic_choice');

  // P1 picks Option 2 (Reveal Mystery Heal -> +2 normal heal +10 MaxHP +10 heal = 97 HP / 110 MaxHP, seals 'heal')
  assert.equal(submitMagicChoice(m, 'p1', 2, 2).ok, true);
  assert.equal(m.phase, 'resolving');
  assert.equal(m.players.p1.magic.sealedTypes.includes('heal'), true);

  resolveAllRemainingSlots(m);
  assert.equal(m.players.p1.maxHp, 110);
  assert.equal(m.players.p1.hp, 97); // 85 + 2 + 10 = 97
  // P2 takes 0 from slot 0 (blocked by Guard) + full 8 piercing dmg from 《成功演出》 ignoring 48.8% DR -> 100 - 8 = 92!
  assert.equal(m.players.p2.hp, 92);
});

test('Magic v1.0 Ex2: Fire Sword 6 dmg (Slash+Fire unlocked) & Lightning+2Water 7 Lightning dmg +2 Heal piercing Lightning Shield with 0 reflect', () => {
  // Part A: unlockedSlash + unlockedFire -> bare Basic Slash = 6 Fire penetrating Guard!
  const m1 = createMatchState({ p1Trait: 'magic', p2Trait: 'none' });
  m1.round = 4;
  m1.players.p1.magic.unlockedSlash = true;
  m1.players.p1.magic.unlockedFire = true;
  m1.placements.p1 = [makeOrder('basic_slash'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  m1.placements.p2 = [makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard'), makeOrder('guard')];
  resolveSlot(m1, 0);
  assert.equal(m1.players.p2.hp, 94); // 100 - 6 = 94

  // Part B: unlockedSlash + unlockedLightning + unlockedWater -> 1 Lightning + 2 Water -> 7 Lightning + 2 Heal ignoring Lightning Shield!
  const m2 = createMatchState({ p1Trait: 'magic', p2Trait: 'none' });
  m2.round = 5;
  m2.players.p1.hp = 80;
  m2.players.p1.magic.unlockedSlash = true;
  m2.players.p1.magic.unlockedLightning = true;
  m2.players.p1.magic.unlockedWater = true;
  m2.placements.p1 = [
    makeOrder('lightning_enchant'),
    makeOrder('water_enchant'),
    makeOrder('water_enchant'),
    makeOrder('basic_slash'),
    makeOrder('guard'),
  ];
  m2.placements.p2 = [
    makeOrder('guard'),
    makeOrder('guard'),
    makeOrder('guard'),
    makeOrder('element_shield', { shieldElement: 'lightning' }),
    makeOrder('guard'),
  ];
  for (let i = 0; i < 4; i++) resolveSlot(m2, i);
  assert.equal(m2.players.p2.hp, 93); // 100 - 7 = 93 (pierced Lightning Shield!)
  assert.equal(m2.players.p1.hp, 82); // 80 + 2 water heal (0 reflect!)
});

test('Magic v1.0 Ex3: Caught Mystery Dodge completely nullified (23.6 hits full, +1 Setback -> 4 -> 6-card hand) & Success Show reduces Setback 4 -> 3', () => {
  const m = createMatchState({ p1Trait: 'magic', p2Trait: 'moon' });
  m.round = 5;
  m.players.p1.magic.setback = 3;
  m.players.p1.magic.hasPerformance = true;
  m.players.p1.magic.unlockedDodge = true;
  m.players.p2.moon = { stacks: 10, isNight: true, phases: ['new', 'new', 'crescent', 'new', 'new'], nightfallCount: 0 };

  const mystDodge = makeCard('dodge', { mystery: true });
  const o1 = makeOrder('guard'); o1.magicPerform = true;
  const o2 = makeOrder('guard');
  const o3 = { card: mystDodge, disguiseCardId: 'element_shield' };
  const o4 = makeOrder('guard');
  const o5 = makeOrder('guard');
  const p2Slots = [makeOrder('guard'), makeOrder('guard'), makeOrder('eclipse_codex'), makeOrder('guard'), makeOrder('guard')];
  m.players.p1.hand = [o1.card, o2.card, o3.card, o4.card, o5.card];
  m.players.p2.hand = p2Slots.map((x) => x.card);

  submitPlacement(m, 'p1', [o1, o2, o3, o4, o5]);
  submitPlacement(m, 'p2', p2Slots);
  // P2 exposes Slot 2 -> catches Mystery Dodge!
  const expRes = submitMagicExpose(m, 'p2', [1, 2]);
  assert.equal(expRes.caught, true);
  assert.equal(m.players.p1.magic.setback, 4);
  assert.equal(m.phase, 'resolving');

  resolveAllRemainingSlots(m);
  // Dodge was COMPLETELY nullified (neither 50% nor 80% triggered!) -> ate full 23.6 Crescent Eclipse!
  assert.equal(m.players.p1.hp, 76.4);

  // Next round hand cap = 10 - 4 = 6 cards!
  startNewRound(m);
  assert.equal(m.players.p1.hand.length, 6);

  // Succeeding in Round 6 reduces Setback 4 -> 3!
  const p1Hand = m.players.p1.hand;
  const mystCard = p1Hand.find((c) => c.mystery);
  const others = p1Hand.filter((c) => !c.mystery).slice(0, 4);
  const r6p1 = [
    { card: mystCard, magicPerform: true },
    ...others.map((card) => ({ card, shieldElement: 'fire' })),
  ];
  const r6p2 = m.players.p2.hand.slice(0, 5).map((card) => ({ card, shieldElement: 'fire' }));
  assert.equal(submitPlacement(m, 'p1', r6p1).valid, true);
  assert.equal(submitPlacement(m, 'p2', r6p2).valid, true);
  // P2 misses Slot 0
  submitMagicExpose(m, 'p2', [3, 4]);
  submitMagicChoice(m, 'p1', 1, 0);
  resolveAllRemainingSlots(m);
  assert.equal(m.players.p1.magic.setback, 3);
});

test('Magic v1.0 Ex4: Element Shield Mystery full-round elem rewind (phys & Judgement Sanction excluded) & Otherworld 7/7 shrunk-hand pollution trigger', () => {
  // Part A: Element Shield Mystery full-round rewind (Physical excluded, Elemental rewound)
  const m = createMatchState({ p1Trait: 'magic', p2Trait: 'moon' });
  m.round = 6;
  m.players.p1.hp = 62;
  m.players.p1.baseMaxHp = 110;
  syncMaxHp(m.players.p1);
  m.players.p1.magic.hasPerformance = true;
  m.players.p2.moon = { stacks: 10, isNight: true, phases: ['crescent', 'new', 'full', 'new', 'new'], nightfallCount: 0 };

  const mystShield = makeCard('element_shield', { mystery: true });
  const p1Slots = [
    { card: makeCard('purify'), magicPerform: true },
    { card: mystShield, disguiseCardId: 'basic_slash' },
    makeOrder('purify'),
    makeOrder('purify'),
    makeOrder('purify'),
  ];
  const p2Slots = [
    makeOrder('basic_slash'),   // Slot 0: Crescent Phys = 3.6 Phys (excluded from elem rewind!)
    makeOrder('fire_enchant'),  // Slot 1: +1 Fire
    makeOrder('eclipse_codex'), // Slot 2: Full Moon with 10 stacks = 34.8 Dark (rewound!)
    makeOrder('basic_slash'),   // Slot 3: New Moon + 1 Fire = 5.0 Fire (rewound!)
    makeOrder('purify'),
  ];
  m.players.p1.hand = p1Slots.map((x) => x.card);
  m.players.p2.hand = p2Slots.map((x) => x.card);

  assert.equal(submitPlacement(m, 'p1', p1Slots).valid, true);
  assert.equal(submitPlacement(m, 'p2', p2Slots).valid, true);
  submitMagicExpose(m, 'p2', [3, 4]); // misses Slot 1!
  submitMagicChoice(m, 'p1', 2, 1); // Option 2: 《屬性盾．謎底》!
  resolveAllRemainingSlots(m);
  // Elem dmg = 34.8 + 5.0 = 39.8; Phys dmg = 3.6; HP before rewind = 62 - 3.6 - 39.8 = 18.6; Rewind heals +39.8 -> 58.4!
  assert.equal(m.players.p1.hp, 58.4);
  // P2 took 8 from 《成功演出》 -> 92
  assert.equal(m.players.p2.hp, 92);

  // Part B: Magic with 3 Setbacks (7-card cap) + 7/7 polluted cards triggers Otherworld Condition 1!
  const m2 = createMatchState({ p1Trait: 'otherworld', p2Trait: 'magic' });
  m2.players.p1.otherworld.mirror = 6;
  m2.players.p2.magic.setback = 3; // cap 7
  for (const c of m2.players.p2.deck) c.polluted = true;
  startNewRound(m2);
  assert.equal(m2.players.p2.hand.length, 7);
  assert.ok(m2.otherworldDomain !== null);
  assert.equal(m2.otherworldDomain.type, 'mirror');
});

console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
