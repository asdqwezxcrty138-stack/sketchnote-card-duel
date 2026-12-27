import assert from 'node:assert/strict';
import { createMatchState, genUid, syncMaxHp } from '../src/engine/state.js';
import { openDemonGate, resolveSlot } from '../src/engine/resolver.js';
import { finalizeRound, startNewRound, submitPlacement, resolveAllRemainingSlots } from '../src/engine/game.js';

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

console.log('=== 1. Base Rules v1.2 ===');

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

console.log('=== 5. 時序一 v1.0 ===');

test('Chronos Ex1: Time Flaw + Attack Fruit (Fire 16) + 2x 1-Fire Slash repay clears 16 debt cleanly', () => {
  const m = createMatchState({ p1Trait: 'chronos', p2Trait: 'none' });
  m.round = 1;
  m.placements.p1 = [
    makeOrder('time_flaw', { attackFruit: { element: 'fire', amount: 16 } }),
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
  assert.equal(m.players.p2.hp, 84);
  assert.equal(m.players.p2.chronos.soulBar, 16);
  assert.equal(m.players.p2.chronos.timeMarks[0].snapshot.timeFlaw, true);
  resolveSlot(m, 1);
  resolveSlot(m, 2);
  assert.equal(m.players.p1.chronos.debts[0].layers, 8);
  assert.equal(m.players.p2.chronos.soulBar, 8);
  assert.equal(m.players.p1.chronos.causeLoop, 1);
  resolveSlot(m, 3);
  resolveSlot(m, 4);
  assert.equal(m.players.p1.chronos.debts.length, 0);
  assert.equal(m.players.p2.chronos.soulBar, 0);
  assert.equal(m.players.p1.chronos.causeLoop, 2);
  assert.equal(m.players.p2.hp, 84);
});

test('Chronos Ex4: Negative HP (-6 + 16 SoulBar), 1-HP lock, repay clears SoulBar -> instant kill', () => {
  const m = createMatchState({ p1Trait: 'chronos', p2Trait: 'none' });
  m.round = 7;
  m.players.p2.hp = 10;
  m.placements.p1 = [
    makeOrder('time_flaw', { attackFruit: { element: 'fire', amount: 16 } }),
    makeOrder('basic_slash'), // non-repay while in debt -> 1 HP lock!
    makeOrder('fire_enchant'),
    makeOrder('basic_slash', { repayDebt: true, targetTimeMark: 1 }),
    makeOrder('fire_enchant'),
  ];
  m.placements.p2 = [
    makeOrder('guard'),
    makeOrder('heal'), // wait: use guard so no heal
    makeOrder('guard'),
    makeOrder('guard'),
    makeOrder('guard'),
  ];
  m.placements.p2[1] = makeOrder('guard');
  resolveSlot(m, 0);
  assert.equal(m.players.p2.hp, -6);
  assert.equal(m.players.p2.chronos.soulBar, 16);
  assert.equal(m.winner, null); // Negative HP immunity!
  resolveSlot(m, 1);
  assert.equal(m.players.p2.hp, -6); // unchanged because <= 1!
  resolveSlot(m, 2);
  resolveSlot(m, 3); // repaid 8 -> 8 left
  assert.equal(m.players.p2.chronos.soulBar, 8);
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

console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
