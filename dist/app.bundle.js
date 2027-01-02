(() => {
// ===== src/data/cards.js =====
// Complete card, element, trait, constellation, combo, and preset deck definitions
// Strictly aligned with Base Rules v1.3 and all 9 Trait Rulebooks (月華/審判/星宿/時序/善惡/夢貘 v1.2, 異界/金融 v1.1, 魔術 v1.0)
const ELEMENTS = {
  physical: { id: 'physical', name: '物理', short: '物', color: '#4A4A52', bg: '#EBEBF0' },
  fire: { id: 'fire', name: '火屬性', short: '火', color: '#C84B31', bg: '#FCEAE6' },
  water: { id: 'water', name: '水屬性', short: '水', color: '#2F6F9F', bg: '#E6F1FA' },
  lightning: { id: 'lightning', name: '雷屬性', short: '雷', color: '#B8860B', bg: '#FFF6D6' },
  dark: { id: 'dark', name: '暗屬性', short: '暗', color: '#5A467A', bg: '#EFEBF7' },
  wood: { id: 'wood', name: '木屬性', short: '木', color: '#3B7A57', bg: '#E7F4EC' },
  wind: { id: 'wind', name: '風屬性', short: '風', color: '#2E8B78', bg: '#E5F6F2' },
  ice: { id: 'ice', name: '冰屬性', short: '冰', color: '#3A7CA5', bg: '#E6F4FA' },
  light: { id: 'light', name: '光屬性', short: '光', color: '#B07D00', bg: '#FFF8DC' },
  poison: { id: 'poison', name: '毒屬性', short: '毒', color: '#4E7A3B', bg: '#EBF5E6' },
  neutral: { id: 'neutral', name: '無屬性', short: '無', color: '#6E6E78', bg: '#F0F0F4' },
};
const SHIELD_ELEMENTS = ['fire', 'water', 'lightning', 'dark', 'wood', 'wind', 'ice', 'poison'];
const CHRONOS_ATTACK_ELEMENTS = ['physical', 'fire', 'water', 'lightning', 'dark', 'wood', 'wind', 'ice', 'poison'];
const TRAITS = {
  none: {
    id: 'none',
    name: '純基礎模式',
    short: '基礎',
    category: '標準規則 v1.3',
    startHp: 100,
    exclusiveCards: [],
    summary: '僅使用 11 張基礎卡牌，體驗最純粹的明牌心理博弈、附魔轉換（含雷劍抓閃避 +2）與攻防克制。',
    badgeIcon: 'cards',
    accent: '#FFCD28',
  },
  moon: {
    id: 'moon',
    name: '月華一',
    short: '月華',
    category: '攻擊強化 v1.2',
    startHp: 100,
    exclusiveCards: ['nightfall', 'moon_enhance', 'eclipse_codex'],
    summary: '圍繞【白晝／夜幕】與新月／弦月／滿月三種月相累積【月】，透過強化暗傷、升格無效化與滿月破盾終結對局。',
    badgeIcon: 'moon',
    accent: '#FFCD28',
  },
  judgement: {
    id: 'judgement',
    name: '審判一',
    short: '審判',
    category: '生存強化 v1.2',
    startHp: 100,
    exclusiveCards: ['discern', 'divine_smite'],
    summary: '提前一輪展開審判領域與隱藏主題（禁止攻擊／禁止治療），以「有罪／無罪／不予評價」累積【威望／權威】壓制對手。',
    badgeIcon: 'scales',
    accent: '#FFCD28',
  },
  constellation: {
    id: 'constellation',
    name: '星宿一',
    short: '星宿',
    category: '特殊強化 v1.2',
    startHp: 100,
    exclusiveCards: [],
    summary: '開局隨機為 56 張牌附加二十八星宿印記，動態切入青龍／玄武／白虎／朱雀四宮，升級《天靈》或發動跨宮合擊。',
    badgeIcon: 'star',
    accent: '#FFCD28',
  },
  chronos: {
    id: 'chronos',
    name: '時序一',
    short: '時序',
    category: '特殊強化 v1.2',
    startHp: 100,
    exclusiveCards: ['time_flaw'],
    summary: '零隨機精算借貸流！附掛《攻擊．果／防禦．果》透支未來，搭配《時隙破綻》+4 易傷與【因果閉環】每層 +4% 終傷精準還債。',
    badgeIcon: 'hourglass',
    accent: '#FFCD28',
  },
  virtue_sin: {
    id: 'virtue_sin',
    name: '善惡一',
    short: '善惡',
    category: '特殊強化 v1.2',
    startHp: 105,
    exclusiveCards: [],
    summary: '開局 105 血，全牌庫貼上【正義／殺戮】標記：走善線晉升【聖人→天界之主】轉化《無敵》，或走惡線【惡魔→魔界之主】召喚魔物軍團。',
    badgeIcon: 'halohands',
    accent: '#FFCD28',
  },
  dream: {
    id: 'dream',
    name: '夢貘一',
    short: '夢貘',
    category: '生存強化 v1.2',
    startHp: 100,
    exclusiveCards: [],
    summary: '無損蓄眠（8 睡意進睡眠、22 睡意進深度休眠），強化《屬性盾》與《治療》，隨機觸發【力大無窮／心想事成／邏輯崩壞】三大美夢！',
    badgeIcon: 'dream',
    accent: '#FFCD28',
  },
  otherworld: {
    id: 'otherworld',
    name: '異界一',
    short: '異界',
    category: '生存強化 v1.1',
    startHp: 100,
    exclusiveCards: ['pollution_spread', 'end_is_near'],
    summary: '未出牌貼【汙染】重洗濃縮牌庫，傳染卡手並透過三色標記進化【鏡影／規則／無盡】，展開唯一一次 10 行動【異界空間】以【苦痛】決一死戰！',
    badgeIcon: 'otherworld',
    accent: '#FFCD28',
  },
  finance: {
    id: 'finance',
    name: '金融一',
    short: '金融',
    category: '特殊強化 v1.1',
    startHp: 100,
    exclusiveCards: [],
    summary: '開局分帳（生活現金 $20 + 專用投資金 $20）與自訂休閒／工作標記，透過五大金融工具滾動被動收入，以雙時刻攻防增幅與【財富自由 FIRE】穿防穿盾收割！',
    badgeIcon: 'finance',
    accent: '#FFCD28',
  },
  magic: {
    id: 'magic',
    name: '魔術一',
    short: '魔術',
    category: '特殊強化 v1.0',
    startHp: 100,
    exclusiveCards: [],
    summary: '每輪 2 張不公開【謎底】暗牌，透過【現場演出】偽裝與敵方 2 張《揭露》進行心理博弈，躲過識破即可解鎖永久「．謎底」強化並於輪末發動 8 傷穿透《成功演出》！',
    badgeIcon: 'magic',
    accent: '#FFCD28',
  },
};
const FINANCE_CDS = [
  { id: 'cd_1', name: '1 輪定存', term: 1, returnRate: 1.12, netRate: 0.12 },
  { id: 'cd_2', name: '2 輪定存', term: 2, returnRate: 1.38, netRate: 0.38 },
  { id: 'cd_3', name: '3 輪定存', term: 3, returnRate: 1.72, netRate: 0.72 },
];
const FINANCE_BONDS = [
  { id: 'bond_ig', name: '投資級債券', term: 2, couponRate: 0.22, defaultRate: 0.03, maxPerRound: 30 },
  { id: 'bond_hy', name: '高收益債券', term: 2, couponRate: 0.38, defaultRate: 0.1, maxPerRound: 30 },
  { id: 'bond_junk', name: '垃圾債券', term: 3, couponRate: 0.55, defaultRate: 0.15, maxPerRound: 30 },
];
const CARDS = {
  // === 11 Base Cards (max 15 per deck) ===
  basic_slash: {
    id: 'basic_slash',
    name: '基礎劍招',
    category: 'attack',
    isBase: true,
    maxCopies: 15,
    icon: 'sword',
    shortDesc: '3 物理傷；消耗全部附魔轉屬性並疊加傷害',
    detail: '對敵方造成 3 點物理傷害。若自身帶有附魔，則消耗全部層數，將整次攻擊轉為對應屬性並結算疊加傷害與治療。',
  },
  fire_enchant: {
    id: 'fire_enchant',
    name: '火焰附魔',
    category: 'enchant',
    enchantElement: 'fire',
    isBase: true,
    maxCopies: 15,
    icon: 'fire',
    shortDesc: '下次劍招轉火傷，每層 +2 火傷',
    detail: '使下一次《基礎劍招》轉為火屬性，每層額外 +2 火傷（同屬性可無限疊加；異屬性則取代並重置為 1 層）。',
  },
  water_enchant: {
    id: 'water_enchant',
    name: '流水附魔',
    category: 'enchant',
    enchantElement: 'water',
    isBase: true,
    maxCopies: 15,
    icon: 'water',
    shortDesc: '下次劍招轉水傷，每層 +1 水傷並回 1 血',
    detail: '使下一次《基礎劍招》轉為水屬性，每層額外 +1 水傷並於攻擊時治療自身 1 點生命。',
  },
  lightning_enchant: {
    id: 'lightning_enchant',
    name: '雷電附魔',
    category: 'enchant',
    enchantElement: 'lightning',
    isBase: true,
    maxCopies: 15,
    icon: 'lightning',
    shortDesc: '下次劍招轉雷傷，每層 +1 雷傷（敵閃避失敗額外 +2）',
    detail: '使下一次《基礎劍招》轉為雷屬性，每層額外 +1 雷傷；若敵方當格打出《閃避》並判定失敗，本次攻擊額外造成固定 +2 點雷傷（不隨層數疊加，不吃月相倍率）。',
  },
  guard: {
    id: 'guard',
    name: '防禦',
    category: 'defense',
    isBase: true,
    maxCopies: 15,
    icon: 'shield',
    shortDesc: '100% 抵免物理傷害（怕破甲與元素傷）',
    detail: '本次行動受到的物理傷害減免 100%。無法抵擋元素傷害，且會被前一格的《破甲》無效化。',
  },
  dodge: {
    id: 'dodge',
    name: '閃避',
    category: 'defense',
    isBase: true,
    maxCopies: 15,
    icon: 'dodge',
    shortDesc: '50% 機率全免所有傷害（怕禁錮）',
    detail: '50% 獨立機率使本次行動不受所有傷害（物理＋元素）。會被前一格的《禁錮》無效化。',
  },
  element_shield: {
    id: 'element_shield',
    name: '屬性盾',
    category: 'defense',
    isBase: true,
    maxCopies: 15,
    icon: 'element_shield',
    shortDesc: '鎖定屬性全免該元素傷並反彈 10%',
    detail: '秘密鎖定一種元素屬性，100% 減免同屬性傷害並反彈被擋傷害的 10%（允許小數）。無法抵擋物理或其他屬性。',
  },
  heal: {
    id: 'heal',
    name: '治療',
    category: 'heal',
    isBase: true,
    maxCopies: 15,
    icon: 'heal',
    shortDesc: '回復 2 血（本格受 ≥1 傷則只回 1 血）',
    detail: '治療自身 2 點生命；若本次行動實際承受總傷害 ≥ 1 點，則改為只回復 1 點。不可超過生命上限。',
  },
  armor_break: {
    id: 'armor_break',
    name: '破甲',
    category: 'control',
    isBase: true,
    maxCopies: 15,
    icon: 'armor_break',
    shortDesc: '使敵方下一格《防禦》失效',
    detail: '使敵方下一個行動格的《防禦》失效（第 5 格打出延續至下一輪第 1 格）。可被同格《淨化》抵抗。',
  },
  shackle: {
    id: 'shackle',
    name: '禁錮',
    category: 'control',
    isBase: true,
    maxCopies: 15,
    icon: 'shackle',
    shortDesc: '使敵方下一格《閃避》失效',
    detail: '使敵方下一個行動格的《閃避》失效（第 5 格打出延續至下一輪第 1 格）。可被同格《淨化》抵抗。',
  },
  purify: {
    id: 'purify',
    name: '淨化',
    category: 'utility',
    isBase: true,
    maxCopies: 15,
    icon: 'purify',
    shortDesc: '抵抗敵方同格施加的負面狀態',
    detail: '抵抗敵方同格打出的《破甲》、《禁錮》或《時隙破綻》等負面效果；不減免傷害。',
  },

  // === 月華一 Trait Cards (max 6) ===
  nightfall: {
    id: 'nightfall',
    name: '夜幕降臨',
    category: 'utility',
    trait: 'moon',
    isBase: false,
    maxCopies: 6,
    icon: 'nightfall',
    shortDesc: '耗 1【月】：白晝轉夜幕抽月相，並本輪閃避 ×1.3',
    detail: '消耗 1 層【月】（不足則空轉）。白晝時將後續格轉為夜幕並即時抽月相；同時使本輪閃避基礎率 ×1.3（可疊乘）。',
  },
  moon_enhance: {
    id: 'moon_enhance',
    name: '月相強化',
    category: 'utility',
    trait: 'moon',
    isBase: false,
    maxCopies: 6,
    icon: 'moon_enhance',
    shortDesc: '夜幕耗 2【月】升格下格月相；原滿月再耗 2 使敵下格無效',
    detail: '僅夜幕可施放（第 5 格無效）。耗 2【月】將下格新月→弦月、弦月→滿月；若下格原為滿月則再耗 2【月】（共 4）無效化敵方下格行動。',
  },
  eclipse_codex: {
    id: 'eclipse_codex',
    name: '蝕月禁典',
    category: 'attack',
    trait: 'moon',
    isBase: false,
    maxCopies: 6,
    icon: 'eclipse_codex',
    shortDesc: '夜幕耗盡【月】造成暗傷（新+1降閃／弦+2削上限／滿+3破盾）',
    detail: '僅夜幕可施放，消耗全部 n 層【月】（n=0 基礎 2，n≥1 基礎 3，僅基礎吃月相倍率）。新月+n降閃；弦月+2n削實傷10%上限；滿月+3n無視暗盾且 n≥31 無法閃避。',
  },

  // === 審判一 Trait Cards (max 6) & Derived ===
  discern: {
    id: 'discern',
    name: '明辨',
    category: 'heal',
    trait: 'judgement',
    isBase: false,
    maxCopies: 6,
    icon: 'discern',
    shortDesc: '穩定回 2 血（不被打減半），5% 獲 1【威望】',
    detail: '固定回復自身 2 點生命（不受承傷減半懲罰），並有 5% 機率獲得 1 層【威望】（滿血施放亦可觸發 5% 判定）。',
  },
  divine_smite: {
    id: 'divine_smite',
    name: '天罰',
    category: 'attack',
    trait: 'judgement',
    isBase: false,
    maxCopies: 6,
    icon: 'divine_smite',
    shortDesc: '2 雷傷，無法閃避（可被雷盾擋、不吃附魔）',
    detail: '對敵方造成 2 點無法閃避的雷屬性傷害。屬牌庫卡牌，可被雷屬性盾阻擋反彈，不吃附魔加成。',
  },
  judge_guilty: {
    id: 'judge_guilty',
    name: '有罪',
    category: 'judgement',
    trait: 'judgement',
    isDerived: true,
    icon: 'guilty',
    shortDesc: '審判牌：指控敵方違反本輪隱藏主題',
    detail: '僅可配置於審判格。猜中敵方違反「禁止攻擊」獲【威望】並無效攻擊＋《神罰．制裁》；抓中「禁止治療」回 5 血、無效回血並施放《神罰．詛咒》。',
  },
  judge_innocent: {
    id: 'judge_innocent',
    name: '無罪',
    category: 'judgement',
    trait: 'judgement',
    isDerived: true,
    icon: 'innocent',
    shortDesc: '審判牌：認定敵方未違反本輪隱藏主題',
    detail: '僅可配置於審判格。猜中敵方未違規可獲【威望】＋《神罰．制裁》（禁攻）或回復 4 血（禁療）。',
  },
  judge_abstain: {
    id: 'judge_abstain',
    name: '不予評價',
    category: 'judgement',
    trait: 'judgement',
    isDerived: true,
    icon: 'abstain',
    shortDesc: '審判牌：放棄判定，直接施放 3 雷傷《神罰》',
    detail: '僅可配置於審判格。不執行審判判定、不增減威望/不公、不受輿論干擾，直接造成 3 點無法閃避與無法盾擋的雷傷。',
  },

  // === 時序一 Trait Card (max 6) ===
  time_flaw: {
    id: 'time_flaw',
    name: '時隙破綻',
    category: 'control',
    trait: 'chronos',
    isBase: false,
    maxCopies: 6,
    icon: 'time_flaw',
    shortDesc: '敵方受攻擊固定 +4 傷（持續至下格果牌結束）',
    detail: '對敵方附加不可疊加【時隙破綻】（可被同格淨化抵抗），持續至下格果牌結束；受攻擊傷害（含還債快照）固定 +4（計於【因果閉環】與敵方百分比之前）。',
  },

  // === 善惡一 Derived Card ===
  invincible: {
    id: 'invincible',
    name: '無敵',
    category: 'defense',
    trait: 'virtue_sin',
    isDerived: true,
    icon: 'invincible',
    shortDesc: '功德≤10免物傷；≥11耗10功德全免敵手牌傷害（抗破甲/無效化）',
    detail: '由【天界之主】轉化《防禦》而成。功德≤10 免 100% 物傷；功德≥11 強制耗 10 功德全免敵方手牌與審判衍生傷害，免疫破甲與滿月無效化。',
  },

  // === 夢貘一 《夢裡什麼都有商店》 Derived Cards ===
  dream_hide: {
    id: 'dream_hide',
    name: '你猜我在哪',
    category: 'utility',
    trait: 'dream',
    isDerived: true,
    icon: 'dream_hide',
    shortDesc: '8 睡意／0 行動：秘密選 1 格躲藏（未選格本體傷歸 0、選定格 ×2.5）',
    detail: '【商店限購 1 次／購後即時生效】秘密選定本輪第 1～5 格之一躲藏：未選定格受敵方本體傷歸 0；選定格受敵方本體傷 ×2.5（不受該行動效果影響之攻擊維持 1 倍）。持續至輪末。',
  },
  dream_wake: {
    id: 'dream_wake',
    name: '夢，該醒了',
    category: 'attack',
    trait: 'dream',
    isDerived: true,
    icon: 'dream_wake',
    shortDesc: '限第 5 格：10+2×擾夢+1.5×睡意 暗傷（無視防閃盾），安全退眠',
    detail: '【商店限購 1 次／限配置第 5 格】造成 10 ＋ 2×敵【擾夢】 ＋ 1.5×我方剩餘【睡意】暗屬性傷害（不受敵方該行動效果影響），清空擾夢與睡意並退出【深度休眠】（不陷入【睡意朦朧】）。',
  },
  dream_big_heal: {
    id: 'dream_big_heal',
    name: '大回血之術',
    category: 'heal',
    trait: 'dream',
    isDerived: true,
    icon: 'dream_big_heal',
    shortDesc: '穩定回復 15 點血量（不受被打減半限制）',
    detail: '【商店可重複購／1 行動】為自身穩定回復 15 點生命（不超過最大血量上限，不受基礎《治療》被打減半規則限制）。',
  },
  dream_nuke: {
    id: 'dream_nuke',
    name: '送你一顆核彈',
    category: 'attack',
    trait: 'dream',
    isDerived: true,
    icon: 'dream_nuke',
    shortDesc: '10 火傷＋附加 5 行動【輻射】（每格跳 3 不可淨化不吃盾毒傷）',
    detail: '【商店可重複購／1 行動】對敵造成 10 點火傷，並附加 1 層獨立計時 5 行動的【輻射】：敵每行動開始受 3 點毒傷（非本體傷、不可淨化、毒屬性盾無法阻擋）。',
  },
  dream_sleep: {
    id: 'dream_sleep',
    name: '你，去睡覺',
    category: 'control',
    trait: 'dream',
    isDerived: true,
    icon: 'dream_sleep',
    shortDesc: '附加 4 行動【迷離】（敵一般手牌 45% 無效化；同格淨化可擋）',
    detail: '【商店可重複購／1 行動】為敵附加持續 4 行動的【迷離】（敵同格《淨化》可免疫）：期間敵方打出非特性衍生之一般手牌有 45% 固定機率無效化。',
  },

  // === 異界一 Trait Cards (max 6) ===
  pollution_spread: {
    id: 'pollution_spread',
    name: '汙染蔓延',
    category: 'attack',
    trait: 'otherworld',
    isBase: false,
    maxCopies: 6,
    icon: 'pollution_spread',
    shortDesc: '3 毒傷（不吃附魔）；空間外被毒盾或閃避擋下則汙染該牌',
    detail: '對敵方造成 3 點毒屬性傷害（不吃基礎附魔，物理《防禦》無法阻擋，毒《屬性盾》可 100% 抵免並反彈 10%）。非異界空間期間，若被敵方毒《屬性盾》或《閃避》擋下，立即為敵方該張防禦牌附加【汙染】標記。',
  },
  end_is_near: {
    id: 'end_is_near',
    name: '終焉將至',
    category: 'attack',
    trait: 'otherworld',
    isBase: false,
    maxCopies: 6,
    icon: 'end_is_near',
    shortDesc: '1 物理傷（可吃附魔）；最終實傷 ≥5 疊敵 1【怨念】（空間內疊 1【苦痛】）',
    detail: '對敵方造成 1 點物理傷害，可消耗身上全部基礎附魔轉換屬性並疊加傷害（如 2 層火附魔 = 5 火傷）。若扣除敵方防禦、閃避與各項減傷後最終實際扣血達 5 點以上（≥5），為敵方附加 1 層【怨念】（處於任一【異界空間】期間觸發時，改為直接附加 1 層【苦痛】）。',
  },
};
const DREAM_SHOP_ITEMS = [
  { cardId: 'dream_hide', price: 8, maxPerRound: 1, refund50: 0, slot5Only: false, instant: true },
  { cardId: 'dream_nuke', price: 6, maxPerRound: 99, refund50: 3, slot5Only: false, instant: false },
  { cardId: 'dream_sleep', price: 5, maxPerRound: 99, refund50: 3, slot5Only: false, instant: false },
  { cardId: 'dream_big_heal', price: 4, maxPerRound: 99, refund50: 2, slot5Only: false, instant: false },
  { cardId: 'dream_wake', price: 2, maxPerRound: 1, refund50: 1, slot5Only: true, instant: false },
];
const PALACES = {
  qinglong: {
    id: 'qinglong',
    name: '東宮．青龍',
    short: '青龍',
    element: 'wood',
    mutatedElement: 'wind',
    spiritName: '青龍',
    heavenSpiritName: '天靈．青龍',
    color: '#3B7A57',
    mansions: [
      { id: 'ql_jiao', name: '青龍．角', short: '角', desc: '木屬性傷害 +1' },
      { id: 'ql_kang', name: '青龍．亢', short: '亢', desc: '受物傷時 5% 回復 50% 實傷' },
      { id: 'ql_di', name: '青龍．氐', short: '氐', desc: '最終減傷 2%' },
      { id: 'ql_fang', name: '青龍．房', short: '房', desc: '最終增傷 1.5%' },
      { id: 'ql_xin', name: '青龍．心', short: '心', desc: '最大血量上限 +5' },
      { id: 'ql_wei', name: '青龍．尾', short: '尾', desc: '閃避最終機率 +5%' },
      { id: 'ql_ji', name: '青龍．箕', short: '箕', desc: '獲得時立即造成 3 木傷' },
    ],
  },
  xuanwu: {
    id: 'xuanwu',
    name: '北宮．玄武',
    short: '玄武',
    element: 'water',
    mutatedElement: 'ice',
    spiritName: '玄武',
    heavenSpiritName: '天靈．玄武',
    color: '#2F6F9F',
    mansions: [
      { id: 'xw_dou', name: '玄武．斗', short: '斗', desc: '獲得時立即 +2 四象水' },
      { id: 'xw_niu', name: '玄武．牛', short: '牛', desc: '物理傷害減傷 20%' },
      { id: 'xw_nu', name: '玄武．女', short: '女', desc: '最終減傷 5%' },
      { id: 'xw_xu', name: '玄武．虛', short: '虛', desc: '最大血量上限 +3' },
      { id: 'xw_wei', name: '玄武．危', short: '危', desc: '閃避最終機率 +5%' },
      { id: 'xw_shi', name: '玄武．室', short: '室', desc: '獲得時立即回復 2 血' },
      { id: 'xw_bi', name: '玄武．壁', short: '壁', desc: '非物理傷害減傷 5%' },
    ],
  },
  baihu: {
    id: 'baihu',
    name: '西宮．白虎',
    short: '白虎',
    element: 'physical',
    mutatedElement: null,
    spiritName: '白虎',
    heavenSpiritName: '天靈．白虎',
    color: '#7A6A4F',
    mansions: [
      { id: 'bh_kui', name: '白虎．奎', short: '奎', desc: '物理攻擊傷害 +1' },
      { id: 'bh_lou', name: '白虎．婁', short: '婁', desc: '穿透敵方《防禦》10% 物傷' },
      { id: 'bh_wei', name: '白虎．胃', short: '胃', desc: '物理最終增傷 +10%' },
      { id: 'bh_mao', name: '白虎．昴', short: '昴', desc: '閃避最終機率 +5%' },
      { id: 'bh_bi', name: '白虎．畢', short: '畢', desc: '最大血量上限 +6' },
      { id: 'bh_zi', name: '白虎．觜', short: '觜', desc: '物理暴擊率 +5%' },
      { id: 'bh_shen', name: '白虎．參', short: '參', desc: '物理暴擊傷害 +10%' },
    ],
  },
  zhuque: {
    id: 'zhuque',
    name: '南宮．朱雀',
    short: '朱雀',
    element: 'fire',
    mutatedElement: null,
    spiritName: '朱雀',
    heavenSpiritName: '天靈．朱雀',
    color: '#C84B31',
    mansions: [
      { id: 'zq_jing', name: '朱雀．井', short: '井', desc: '火屬性傷害 +1' },
      { id: 'zq_gui', name: '朱雀．鬼', short: '鬼', desc: '閃避最終機率 +5%' },
      { id: 'zq_liu', name: '朱雀．柳', short: '柳', desc: '最大血量上限 +5' },
      { id: 'zq_xing', name: '朱雀．星', short: '星', desc: '火屬性最終增傷 +5%' },
      { id: 'zq_zhang', name: '朱雀．張', short: '張', desc: '受到火傷固定降低 3 點' },
      { id: 'zq_yi', name: '朱雀．翼', short: '翼', desc: '獲得後下次物理傷害轉為火傷' },
      { id: 'zq_zhen', name: '朱雀．軫', short: '軫', desc: '獲得時立即 +2 四象火' },
    ],
  },
};
const ALL_MANSIONS = Object.values(PALACES).flatMap((p) =>
  p.mansions.map((m) => ({ ...m, palace: p.id }))
);
const MANSION_BY_ID = Object.fromEntries(ALL_MANSIONS.map((m) => [m.id, m]));

// 12 Cross-Palace Combos (Table 4.2 of 星宿一 v1.1)
const CROSS_PALACE_COMBOS = {
  'qinglong->xuanwu': {
    baseName: '蒼玄鎮獄',
    enhName: '玄龍裂界',
    baseHits: [
      { amount: 15, element: 'wood' },
      { amount: 5, element: 'water' },
    ],
    enhHits: [
      { amount: 25, element: 'wood' },
      { amount: 15, element: 'water' },
    ],
  },
  'qinglong->baihu': {
    baseName: '龍吟虎嘯',
    enhName: '龍虎弒神',
    baseHits: [
      { amount: 15, element: 'wood' },
      { amount: 7, element: 'physical' },
    ],
    enhHits: [
      { amount: 25, element: 'wood' },
      { amount: 20, element: 'physical' },
    ],
  },
  'qinglong->zhuque': {
    baseName: '龍凰燎原',
    enhName: '龍凰天劫',
    baseHits: [
      { amount: 15, element: 'wood' },
      { amount: 5, element: 'fire' },
    ],
    enhHits: [
      { amount: 25, element: 'wood' },
      { amount: 15, element: 'fire' },
    ],
  },
  'xuanwu->qinglong': {
    baseName: '青玄合鳴',
    enhName: '青冥玄劫',
    baseHits: [
      { amount: 10, element: 'wood' },
      { amount: 10, element: 'water' },
    ],
    enhHits: [
      { amount: 20, element: 'wood' },
      { amount: 20, element: 'water' },
    ],
  },
  'xuanwu->baihu': {
    baseName: '玄水白刃',
    enhName: '虎踏玄海',
    baseHits: [
      { amount: 15, element: 'water' },
      { amount: 7, element: 'physical' },
    ],
    enhHits: [
      { amount: 25, element: 'water' },
      { amount: 20, element: 'physical' },
    ],
  },
  'xuanwu->zhuque': {
    baseName: '玄水浴火',
    enhName: '玄凰雙生',
    baseHits: [
      { amount: 15, element: 'water' },
      { amount: 5, element: 'fire' },
    ],
    enhHits: [
      { amount: 25, element: 'water' },
      { amount: 15, element: 'fire' },
    ],
  },
  'baihu->qinglong': {
    baseName: '金木交征',
    enhName: '青鋒白煞',
    baseHits: [
      { amount: 10, element: 'wood' },
      { amount: 15, element: 'physical' },
    ],
    enhHits: [
      { amount: 20, element: 'wood' },
      { amount: 30, element: 'physical' },
    ],
  },
  'baihu->xuanwu': {
    baseName: '玄冥虎嘯',
    enhName: '四極鎮殺',
    baseHits: [
      { amount: 20, element: 'physical' },
      { amount: 5, element: 'water' },
    ],
    enhHits: [
      { amount: 35, element: 'physical' },
      { amount: 10, element: 'water' },
    ],
  },
  'baihu->zhuque': {
    baseName: '金烏虎嘯',
    enhName: '赤金天罰',
    baseHits: [
      { amount: 20, element: 'physical' },
      { amount: 5, element: 'fire' },
    ],
    enhHits: [
      { amount: 35, element: 'physical' },
      { amount: 15, element: 'fire' },
    ],
  },
  'zhuque->qinglong': {
    baseName: '九霄劫火',
    enhName: '九霄劫火（強化）',
    baseHits: [
      { amount: 20, element: 'fire' },
      { amount: 10, element: 'wood' },
    ],
    enhHits: [
      { amount: 40, element: 'fire' },
      { amount: 20, element: 'wood' },
    ],
  },
  'zhuque->xuanwu': {
    baseName: '冰炎滅世',
    enhName: '冰炎滅世（強化）',
    baseHits: [
      { amount: 20, element: 'fire' },
      { amount: 10, element: 'water' },
    ],
    enhHits: [
      { amount: 40, element: 'fire' },
      { amount: 20, element: 'water' },
    ],
  },
  'zhuque->baihu': {
    baseName: '朱雀焚空',
    enhName: '朱雀焚空（強化）',
    baseHits: [
      { amount: 20, element: 'fire' },
      { amount: 15, element: 'physical' },
    ],
    enhHits: [
      { amount: 40, element: 'fire' },
      { amount: 30, element: 'physical' },
    ],
  },
};
const DEMONS = [
  { id: 'soul_hound', name: '噬魂犬', weight: 40, element: 'dark', dmg: 1, heal: 1, desc: '連協 1 暗傷並回 1 血' },
  { id: 'skeleton', name: '骷髏', weight: 40, element: 'dark', dmg: 2, heal: 0, desc: '連協 2 暗傷' },
  { id: 'demon_general', name: '魔將', weight: 10, element: 'neutral', dmg: 5, heal: 0, charge: true, desc: '蓄力→5 無屬性重擊循環' },
  { id: 'faceless_shadow', name: '無相影魔', weight: 5, element: 'dark', dmg: 2, heal: 0, tauntChance: 0.1, maxTaunts: 3, desc: '連協 2 暗傷，10% 嘲諷敵方下次攻擊（限3次）' },
  { id: 'bone_dragon', name: '焚世骨龍', weight: 5, element: 'dark', dmg: 2, heal: 0, selfDestructDmg: 20, desc: '連協 2 暗傷；致死時自爆反炸 20 並鎖 1 血至輪末' },
];
const MOON_PHASES = {
  day: { id: 'day', name: '白晝', short: '晝', mult: 1.0, antiDodge: 0, charge: 0, pierceDark: false },
  new: { id: 'new', name: '新月', short: '新', mult: 1.1, antiDodge: 0.1, charge: 0, pierceDark: false },
  crescent: { id: 'crescent', name: '弦月', short: '弦', mult: 1.2, antiDodge: 0.2, charge: 1, pierceDark: false },
  full: { id: 'full', name: '滿月', short: '滿', mult: 1.6, antiDodge: 0.4, charge: 3, pierceDark: true },
};

// Well-balanced 60-card Preset Decks for each Trait
const PRESET_DECKS = {
  none: {
    basic_slash: 14,
    fire_enchant: 10,
    water_enchant: 8,
    lightning_enchant: 4,
    guard: 6,
    dodge: 6,
    element_shield: 4,
    heal: 4,
    armor_break: 2,
    shackle: 1,
    purify: 1,
  },
  moon: {
    basic_slash: 10,
    fire_enchant: 6,
    water_enchant: 4,
    lightning_enchant: 0,
    guard: 4,
    dodge: 9,
    element_shield: 4,
    heal: 3,
    armor_break: 1,
    shackle: 1,
    purify: 0,
    nightfall: 6,
    moon_enhance: 6,
    eclipse_codex: 6,
  },
  judgement: {
    basic_slash: 10,
    fire_enchant: 6,
    water_enchant: 6,
    lightning_enchant: 2,
    guard: 6,
    dodge: 6,
    element_shield: 4,
    heal: 4,
    armor_break: 2,
    shackle: 1,
    purify: 1,
    discern: 6,
    divine_smite: 6,
  },
  constellation: {
    basic_slash: 15,
    fire_enchant: 8,
    water_enchant: 8,
    lightning_enchant: 2,
    guard: 8,
    dodge: 6,
    element_shield: 4,
    heal: 4,
    armor_break: 2,
    shackle: 2,
    purify: 1,
  },
  chronos: {
    basic_slash: 14,
    fire_enchant: 11,
    water_enchant: 6,
    lightning_enchant: 2,
    guard: 7,
    dodge: 4,
    element_shield: 5,
    heal: 2,
    armor_break: 1,
    shackle: 1,
    purify: 1,
    time_flaw: 6,
  },
  virtue_sin: {
    basic_slash: 15,
    fire_enchant: 8,
    water_enchant: 6,
    lightning_enchant: 2,
    guard: 12,
    dodge: 5,
    element_shield: 6,
    heal: 3,
    armor_break: 1,
    shackle: 1,
    purify: 1,
  },
  dream: {
    basic_slash: 15,
    fire_enchant: 0,
    water_enchant: 0,
    lightning_enchant: 0,
    guard: 10,
    dodge: 8,
    element_shield: 12,
    heal: 15,
    armor_break: 0,
    shackle: 0,
    purify: 0,
  },
  otherworld: {
    basic_slash: 15,
    fire_enchant: 9,
    water_enchant: 0,
    lightning_enchant: 0,
    guard: 0,
    dodge: 8,
    element_shield: 10,
    heal: 12,
    armor_break: 0,
    shackle: 0,
    purify: 0,
    pollution_spread: 6,
    end_is_near: 0,
  },
  finance: {
    basic_slash: 15,
    fire_enchant: 10,
    water_enchant: 4,
    lightning_enchant: 2,
    guard: 8,
    dodge: 7,
    element_shield: 6,
    heal: 5,
    armor_break: 1,
    shackle: 1,
    purify: 1,
  },
  magic: {
    basic_slash: 15,
    fire_enchant: 10,
    water_enchant: 0,
    lightning_enchant: 0,
    guard: 0,
    dodge: 14,
    element_shield: 12,
    heal: 6,
    armor_break: 0,
    shackle: 0,
    purify: 3,
  },
};
function validateDeckCounts(traitId, counts) {
  const trait = TRAITS[traitId] || TRAITS.none;
  let total = 0;
  const errors = [];
  for (const [cardId, rawCount] of Object.entries(counts)) {
    const count = Math.max(0, Math.floor(Number(rawCount) || 0));
    if (count === 0) continue;
    const def = CARDS[cardId];
    if (!def || def.isDerived) {
      errors.push(`無效卡牌：${cardId}`);
      continue;
    }
    if (!def.isBase && def.trait !== trait.id) {
      errors.push(`《${def.name}》不屬於【${trait.name}】特性`);
      continue;
    }
    if (count > def.maxCopies) {
      errors.push(`《${def.name}》超過單卡上限（${def.maxCopies} 張）`);
    }
    total += count;
  }
  if (total !== 60) {
    errors.push(`牌庫總張數需為 60 張（目前 ${total} 張）`);
  }
  return { valid: errors.length === 0, total, errors };
}


// ===== src/engine/state.js =====
function cleanNum(n) {
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 1e6) / 1e6;
}
function fmtNum(n) {
  const c = cleanNum(n);
  if (Number.isInteger(c)) return String(c);
  return String(Number(c.toFixed(3)));
}
function shuffleInPlace(arr, rng = Math.random) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

let nextUid = 1;
function genUid(prefix = 'c') {
  return `${prefix}_${nextUid++}`;
}
function buildDeckFromCounts(traitId, counts, rng = Math.random, extraOpts = {}) {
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
function createPlayerState(id, name, traitId, deckCounts = null, isAI = false, rng = Math.random, extraOpts = {}) {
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
function getShieldMaxChoices(player) {
  if (!player || player.trait !== 'otherworld') return 1;
  return 1 + Math.min(2, player.otherworld?.endless || 0);
}
function getOrderShieldElements(order) {
  if (!order) return [];
  if (Array.isArray(order.shieldElements) && order.shieldElements.length > 0) {
    return Array.from(new Set(order.shieldElements.filter(Boolean)));
  }
  if (order.shieldElement) return [order.shieldElement];
  return [];
}
function clearAllPollutionOnPlayer(player) {
  for (const list of [player.deck, player.hand, player.discard, player.dream?.shopHand || []]) {
    for (const c of list) {
      c.polluted = false;
    }
  }
}
function clearAllOwColorsOnPlayer(player) {
  for (const list of [player.deck, player.hand, player.discard]) {
    for (const c of list) {
      c.owColor = null;
    }
  }
}
function setDreamWalkOnAllAttackCards(player, enabled) {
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
function getDynamicMaxHpBonus(player) {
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
function syncMaxHp(player, enemyForOffering = null) {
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
function reducePermanentMaxHp(player, amount, enemyForOffering = null) {
  if (amount <= 0) return 0;
  const before = player.maxHp;
  player.baseMaxHp = cleanNum(player.baseMaxHp - amount);
  syncMaxHp(player, enemyForOffering);
  return cleanNum(Math.max(0, before - player.maxHp));
}
function drawCards(player, count, rng = Math.random) {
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
function rollMoonPhase(rng = Math.random) {
  const r = rng();
  if (r < 0.6) return 'new';
  if (r < 0.9) return 'crescent';
  return 'full';
}
function rollMoonRound(player, rng = Math.random) {
  player.moon.nightfallCount = 0;
  const isNight = rng() < 0.8;
  player.moon.isNight = isNight;
  if (isNight) {
    player.moon.phases = [0, 1, 2, 3, 4].map(() => rollMoonPhase(rng));
  } else {
    player.moon.phases = ['day', 'day', 'day', 'day', 'day'];
  }
}
function reshuffleVirtueSinMarks(player, justiceRatio, rng = Math.random) {
  // Re-tag deck & discard immediately upon state transition
  for (const c of player.deck) {
    c.vsMark = rng() < justiceRatio ? 'justice' : 'slaughter';
  }
  for (const c of player.discard) {
    c.vsMark = rng() < justiceRatio ? 'justice' : 'slaughter';
  }
}
function convertGuardsToInvincible(player) {
  // When ascending to 天界之主, convert all basic 《防禦》 in deck & discard to 《無敵》
  for (const c of player.deck) {
    if (c.cardId === 'guard') c.cardId = 'invincible';
  }
  for (const c of player.discard) {
    if (c.cardId === 'guard') c.cardId = 'invincible';
  }
}
function rollDemon(rng = Math.random) {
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
function createMatchState(config = {}) {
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


// ===== src/engine/finance.js =====
// 《特性：金融一》v1.1 (v2.6 定案基準) Financial Market, Pre-R1, & Round-End Steps A-G Engine
function getFinanceTotalLoanPrincipal(player) {
  if (!player?.finance?.loans) return 0;
  return cleanNum(player.finance.loans.reduce((s, l) => s + l.principal, 0));
}
function getFinanceWorkDR(player) {
  if (!player || player.trait !== 'finance' || !player.finance) return 0;
  return cleanNum(Math.min(0.45, 0.016 * (player.finance.utility || 0)));
}
function getFinanceLeisureAtkBonus(player) {
  if (!player || player.trait !== 'finance' || !player.finance) return 0;
  return cleanNum(Math.min(1.7, 0.045 * (player.finance.utility || 0)));
}
function getFinanceFireTrueDmg(player) {
  if (!player || player.trait !== 'finance' || !player.finance?.fireActive) return 0;
  return cleanNum(Math.min(10, 0.18 * (player.finance.utility || 0)));
}
function computeFinanceUtilityPreview(player, consumptionC) {
  const f = player.finance;
  const Lt = f.leisurePlayedRound || 0;
  const D = getFinanceTotalLoanPrincipal(player);
  const ct = Math.max(0, cleanNum(Number(consumptionC) || 0));
  const lowDefault = ct < 20;
  const consTerm = lowDefault ? 0 : 0.75 * Math.pow(Math.max(0, ct - 20), 0.85) * (1 + 0.25 * Lt);
  const uRaw = cleanNum(consTerm + 2.2 * Lt);
  const debtPressure = cleanNum(0.08 * D);
  let utility = Math.max(0, cleanNum(uRaw - debtPressure));
  if (lowDefault) {
    utility = cleanNum(utility * 0.5);
  }
  const qolHeal = ct > 20 ? cleanNum(Math.min(3, 0.08 * (ct - 20))) : 0;
  const gap = lowDefault ? cleanNum(20 - ct) : 0;
  const lowHpPenalty = lowDefault ? Math.ceil(gap * 1.2) : 0;
  const lowMaxHpPenalty = lowDefault ? Math.ceil(gap * 0.5) : 0;
  const willFire = D <= 0 && !f.loanDefaultedRound && cleanNum(f.passiveIncomeRound) >= 8;

  return {
    ct,
    Lt,
    D,
    uRaw,
    debtPressure,
    utility,
    lowDefault,
    gap,
    lowHpPenalty,
    lowMaxHpPenalty,
    qolHeal,
    willFire,
    nextLeisurePct: Math.min(170, utility * 4.5),
    nextWorkPct: Math.min(45, utility * 1.6),
    nextFireTrueDmg: Math.min(10, utility * 0.18),
  };
}

function spendInvestmentFunds(f, amount) {
  const cost = cleanNum(amount);
  const totalAvail = cleanNum(f.investCash + f.cash);
  if (cost <= 0 || totalAvail + 1e-6 < cost) return false;
  // Prioritize investCash first, then cover remainder from living cash
  const fromInvest = Math.min(f.investCash, cost);
  f.investCash = cleanNum(f.investCash - fromInvest);
  const rem = cleanNum(cost - fromInvest);
  if (rem > 0) {
    f.cash = cleanNum(Math.max(0, f.cash - rem));
  }
  return true;
}

// Steps A, B, C: Automatic round-end wage, asset maturity/coupons/dividends/defaults, and mandatory loan servicing
function runFinanceAutoStepsABC(match, pid, logs = []) {
  const p = match.players[pid];
  const opp = match.players[pid === 'p1' ? 'p2' : 'p1'];
  if (!p || p.trait !== 'finance') return;
  const f = p.finance;
  if (f.stepAutoSettled) return;
  f.stepAutoSettled = true;
  const rng = match.rng || Math.random;

  const stepLogs = [];
  const pushLog = (kind, text) => {
    const entry = { kind, text };
    logs.push(entry);
    stepLogs.push(entry);
  };

  // Step A: Wage ($10 per valid Work card)
  const wage = cleanNum(10 * f.workPlayedRound);
  if (wage > 0) {
    f.cash = cleanNum(f.cash + wage);
    pushLog(
      'finance',
      `${p.name} 輪末工資入帳：${f.workPlayedRound} 張【工作】牌發放 $${fmtNum(wage)}（生活現金 $${fmtNum(f.cash)}）`
    );
  }

  // Step B: Existing assets auto-settlement & passive income accumulation
  // 1) Savings (+10% interest, then principal + interest roll into liquid cash)
  if (f.savings > 0) {
    const savPrincipal = f.savings;
    const savInt = cleanNum(savPrincipal * 0.1);
    f.savings = 0;
    f.cash = cleanNum(f.cash + savPrincipal + savInt);
    f.passiveIncomeRound = cleanNum(f.passiveIncomeRound + savInt);
    pushLog(
      'finance',
      `${p.name} 活存 $${fmtNum(savPrincipal)} 隔輪派息 +$${fmtNum(savInt)}（連本帶利歸入現金 $${fmtNum(f.cash)}）`
    );
  }

  // 2) CDs (decrement remainingRounds; matured CDs return principal + net profit; only NET PROFIT counts toward FIRE)
  for (let i = f.cds.length - 1; i >= 0; i--) {
    const cd = f.cds[i];
    cd.remainingRounds -= 1;
    if (cd.remainingRounds <= 0) {
      const payout = cleanNum(cd.principal * cd.returnRate);
      const netProfit = cleanNum(cd.principal * cd.netRate);
      f.cash = cleanNum(f.cash + payout);
      f.passiveIncomeRound = cleanNum(f.passiveIncomeRound + netProfit);
      f.cds.splice(i, 1);
      pushLog(
        'finance',
        `${p.name}【${cd.name}】（本金 $${fmtNum(cd.principal)}）到期返還 $${fmtNum(payout)}（淨收益 +$${fmtNum(netProfit)} 計入被動收入）`
      );
    }
  }

  // 3) Bonds (roll default FIRST per bond; non-default pays coupon + returns principal if matured)
  for (let i = f.bonds.length - 1; i >= 0; i--) {
    const b = f.bonds[i];
    if (rng() < b.defaultRate) {
      f.bonds.splice(i, 1);
      pushLog(
        'damage',
        `${p.name}【${b.name}】（本金 $${fmtNum(b.principal)}）發生違約！立即停息且本金歸零！`
      );
      continue;
    }
    const coupon = cleanNum(b.principal * b.couponRate);
    f.cash = cleanNum(f.cash + coupon);
    f.passiveIncomeRound = cleanNum(f.passiveIncomeRound + coupon);
    b.remainingRounds -= 1;
    if (b.remainingRounds <= 0) {
      f.cash = cleanNum(f.cash + b.principal);
      f.bonds.splice(i, 1);
      pushLog(
        'finance',
        `${p.name}【${b.name}】配息 +$${fmtNum(coupon)} 並到期還本 $${fmtNum(b.principal)}（票息計入被動收入）`
      );
    } else {
      pushLog(
        'finance',
        `${p.name}【${b.name}】配息 +$${fmtNum(coupon)}（剩餘 ${b.remainingRounds} 輪，計入被動收入）`
      );
    }
  }

  // 4) Stock (independent market [-20%, +40%], floor $2.0, 1 decimal; then 5% guaranteed dividend on end-of-round market value)
  const oldPrice = f.stockPrice;
  const delta = -0.2 + rng() * 0.6;
  const newPrice = Math.max(2.0, Math.round(oldPrice * (1 + delta) * 10) / 10);
  f.stockPrice = newPrice;
  if (f.shares > 0) {
    const mktVal = cleanNum(f.shares * f.stockPrice);
    const div = cleanNum(mktVal * 0.05);
    f.cash = cleanNum(f.cash + div);
    f.passiveIncomeRound = cleanNum(f.passiveIncomeRound + div);
    pushLog(
      'finance',
      `${p.name} 股價 $${oldPrice.toFixed(1)} → $${f.stockPrice.toFixed(1)}（${f.shares} 股市值 $${fmtNum(mktVal)}），配發 5% 股息 +$${fmtNum(div)}`
    );
  } else {
    pushLog('finance', `${p.name} 獨立股市報價更新：$${oldPrice.toFixed(1)} → $${f.stockPrice.toFixed(1)}`);
  }

  // Step C: Mandatory loan interest (15%) & maturing 2-round loan principal
  if (f.loans.length > 0) {
    let interestDue = 0;
    let maturedPrincipal = 0;
    for (const loan of f.loans) {
      interestDue = cleanNum(interestDue + loan.principal * 0.15);
      loan.remainingRounds -= 1;
      if (loan.remainingRounds <= 0) {
        maturedPrincipal = cleanNum(maturedPrincipal + loan.principal);
      }
    }
    let due = cleanNum(interestDue + maturedPrincipal);
    const origDue = due;

    // 1. Living cash
    const payCash = Math.min(f.cash, due);
    f.cash = cleanNum(f.cash - payCash);
    due = cleanNum(due - payCash);

    // 2. Savings (if any)
    if (due > 0 && f.savings > 0) {
      const paySav = Math.min(f.savings, due);
      f.savings = cleanNum(f.savings - paySav);
      due = cleanNum(due - paySav);
    }

    // 3. Forced whole-share stock liquidation at current market price
    let forcedSoldShares = 0;
    if (due > 0 && f.shares > 0) {
      const needShares = Math.min(f.shares, Math.ceil(due / f.stockPrice));
      const proceeds = cleanNum(needShares * f.stockPrice);
      f.shares -= needShares;
      forcedSoldShares = needShares;
      const payFromStock = Math.min(proceeds, due);
      due = cleanNum(due - payFromStock);
      const leftover = cleanNum(proceeds - payFromStock);
      if (leftover > 0) {
        f.cash = cleanNum(f.cash + leftover);
      }
    }

    if (due <= 1e-6) {
      // Paid cleanly! Remove matured loans
      f.loans = f.loans.filter((l) => l.remainingRounds > 0);
      pushLog(
        'finance',
        `${p.name} 支付貸款本息 $${fmtNum(origDue)}（含利息 $${fmtNum(interestDue)}${maturedPrincipal > 0 ? `＋到期本金 $${fmtNum(maturedPrincipal)}` : ''}${forcedSoldShares > 0 ? `，強制賣股 ${forcedSoldShares} 股` : ''}）`
      );
    } else {
      // Loan default -> shortfall penalty + Credit Bankruptcy!
      const shortfall = cleanNum(due);
      f.loanDefaultedRound = true;
      f.bankrupt = true;
      const hpLoss = Math.ceil(shortfall * 0.8);
      const maxHpLoss = Math.ceil(shortfall * 1.0);
      p.hp = cleanNum(p.hp - hpLoss);
      reducePermanentMaxHp(p, maxHpLoss, opp);
      // Clear overdue loans (and if interest couldn't be paid on remaining loans, clear matured/defaulted ones)
      f.loans = f.loans.filter((l) => l.remainingRounds > 0);
      pushLog(
        'damage',
        `${p.name} 貸款違約！${forcedSoldShares > 0 ? `強制賣股 ${forcedSoldShares} 股後` : ''}仍缺口 $${fmtNum(shortfall)} → 扣實血 ${hpLoss} 點、永久降上限 ${maxHpLoss} 點（現 ${fmtNum(p.hp)}/${fmtNum(p.maxHp)}），並永久陷入【信用破產】！`
      );
    }
  }

  f.lastRoundLogs = stepLogs;
}

// Player active operations during Pre-R1 or Step D
function applyFinanceOperation(match, pid, op) {
  const p = match.players[pid];
  if (!p || p.trait !== 'finance') return { ok: false, error: '非《金融一》特性玩家' };
  const f = p.finance;
  if (f.pendingPhase !== 'pre_r1' && f.pendingPhase !== 'round_end') {
    return { ok: false, error: '目前不在理財操作階段' };
  }

  const kind = op?.kind;
  const rawAmt = cleanNum(Number(op?.amount) || 0);

  if (kind === 'buy_cd') {
    const cdDef = FINANCE_CDS.find((c) => c.term === Number(op.term));
    if (!cdDef) return { ok: false, error: '無效的定存期限' };
    if (rawAmt < 1) return { ok: false, error: '定存投入金額需至少 $1' };
    if (!spendInvestmentFunds(f, rawAmt)) {
      return { ok: false, error: '可用投資資金不足' };
    }
    f.cds.push({
      id: genUid('cd'),
      name: cdDef.name,
      term: cdDef.term,
      remainingRounds: cdDef.term,
      principal: rawAmt,
      returnRate: cdDef.returnRate,
      netRate: cdDef.netRate,
    });
    return { ok: true, message: `已投入 $${fmtNum(rawAmt)} 至【${cdDef.name}】（到期返還 $${fmtNum(rawAmt * cdDef.returnRate)}）` };
  }

  if (kind === 'buy_bond') {
    if (f.bankrupt) return { ok: false, error: '【信用破產】期間禁止認購新債券' };
    const bDef = FINANCE_BONDS.find((b) => b.id === op.tierId);
    if (!bDef) return { ok: false, error: '無效的債券檔次' };
    if (rawAmt < 1) return { ok: false, error: '債券認購金額需至少 $1' };
    const bought = f.bondBoughtRound[bDef.id] || 0;
    if (cleanNum(bought + rawAmt) > bDef.maxPerRound) {
      return { ok: false, error: `【${bDef.name}】每輪認購上限為 $${bDef.maxPerRound}（本輪剩餘額度 $${fmtNum(bDef.maxPerRound - bought)}）` };
    }
    if (!spendInvestmentFunds(f, rawAmt)) {
      return { ok: false, error: '可用投資資金不足' };
    }
    f.bondBoughtRound[bDef.id] = cleanNum(bought + rawAmt);
    f.bonds.push({
      id: genUid('bond'),
      tierId: bDef.id,
      name: bDef.name,
      term: bDef.term,
      remainingRounds: bDef.term,
      principal: rawAmt,
      couponRate: bDef.couponRate,
      defaultRate: bDef.defaultRate,
    });
    return { ok: true, message: `已認購 $${fmtNum(rawAmt)}【${bDef.name}】（每輪息 ${Math.round(bDef.couponRate * 100)}%、違約 ${Math.round(bDef.defaultRate * 100)}%）` };
  }

  if (kind === 'buy_stock') {
    const shares = Math.floor(Number(op.shares) || 0);
    if (shares < 1) return { ok: false, error: '買入股數需為 ≥ 1 的整數' };
    const cost = cleanNum(shares * f.stockPrice);
    if (!spendInvestmentFunds(f, cost)) {
      return { ok: false, error: `買入 ${shares} 股需 $${fmtNum(cost)}，可用資金不足` };
    }
    f.shares += shares;
    return { ok: true, message: `已以 $${f.stockPrice.toFixed(1)} 買入 ${shares} 股（花費 $${fmtNum(cost)}，共持 ${f.shares} 股）` };
  }

  if (kind === 'sell_stock') {
    const shares = Math.floor(Number(op.shares) || 0);
    if (shares < 1 || shares > f.shares) return { ok: false, error: '賣出股數無效' };
    const proceeds = cleanNum(shares * f.stockPrice);
    f.shares -= shares;
    f.cash = cleanNum(f.cash + proceeds);
    return { ok: true, message: `已以 $${f.stockPrice.toFixed(1)} 賣出 ${shares} 股，入帳 $${fmtNum(proceeds)} 生活現金` };
  }

  if (kind === 'take_loan') {
    if (f.bankrupt) return { ok: false, error: '【信用破產】期間無法再申請新貸款' };
    if (rawAmt < 1) return { ok: false, error: '貸款金額需至少 $1' };
    const curLoan = getFinanceTotalLoanPrincipal(p);
    if (cleanNum(curLoan + rawAmt) > 60) {
      return { ok: false, error: `總未清償貸款上限為 $60（目前尚可借 $${fmtNum(60 - curLoan)}）` };
    }
    f.cash = cleanNum(f.cash + rawAmt);
    f.loans.push({
      id: genUid('loan'),
      remainingRounds: 2,
      principal: rawAmt,
    });
    return { ok: true, message: `已借入 $${fmtNum(rawAmt)}（固定 2 輪、每輪息 15%，背債期間禁開 FIRE）` };
  }

  if (kind === 'repay_loan') {
    const curLoan = getFinanceTotalLoanPrincipal(p);
    if (curLoan <= 0) return { ok: false, error: '目前無未清償貸款' };
    const repay = cleanNum(Math.min(rawAmt, curLoan, f.cash));
    if (repay <= 0) return { ok: false, error: '生活現金不足以還款（專用投資金不可用於還貸）' };
    f.cash = cleanNum(f.cash - repay);
    let left = repay;
    for (let i = 0; i < f.loans.length && left > 0; ) {
      const l = f.loans[i];
      const pay = Math.min(l.principal, left);
      l.principal = cleanNum(l.principal - pay);
      left = cleanNum(left - pay);
      if (l.principal <= 1e-6) f.loans.splice(i, 1);
      else i++;
    }
    return { ok: true, message: `已提前償還貸款本金 $${fmtNum(repay)}（剩餘負債 $${fmtNum(getFinanceTotalLoanPrincipal(p))}）` };
  }

  return { ok: false, error: '未知的金融操作' };
}

// Steps D finalize, E (Low Consumption / QoL), F (U_{t+1} & FIRE), G (Death check)
function settleFinanceRoundCommit(match, pid, consumptionAmount, logs = []) {
  const p = match.players[pid];
  const opp = match.players[pid === 'p1' ? 'p2' : 'p1'];
  if (!p || p.trait !== 'finance') return { ok: false, error: '非《金融一》特性玩家' };
  const f = p.finance;

  if (f.pendingPhase === 'pre_r1') {
    f.pendingPhase = null;
    f.bondBoughtRound = {};
    logs.push({
      kind: 'finance',
      text: `${p.name} 完成開局前初始理財（生活現金 $${fmtNum(f.cash)}｜專用投資金 $${fmtNum(f.investCash)}｜持股 ${f.shares} 股｜定存 ${f.cds.length} 筆｜債券 ${f.bonds.length} 筆）`,
    });
    return { ok: true, phase: 'pre_r1' };
  }

  if (f.pendingPhase !== 'round_end') {
    return { ok: false, error: '目前不在輪末理財結算階段' };
  }

  const ct = Math.max(0, Math.min(f.cash, cleanNum(Number(consumptionAmount) || 0)));
  f.cash = cleanNum(f.cash - ct);

  // Remaining living cash automatically rolls into Savings (earns 10% next round!)
  const rolledToSav = f.cash;
  if (rolledToSav > 0) {
    f.savings = cleanNum(f.savings + rolledToSav);
    f.cash = 0;
  }

  // Compute Step E & F preview BEFORE mutating
  const prev = computeFinanceUtilityPreview(p, ct);

  // Step E: Low-consumption penalty or QoL heal
  if (prev.lowDefault) {
    p.hp = cleanNum(p.hp - prev.lowHpPenalty);
    reducePermanentMaxHp(p, prev.lowMaxHpPenalty, opp);
    logs.push({
      kind: 'damage',
      text: `${p.name} 低消違約（消費 $${fmtNum(ct)}，缺額 $${fmtNum(prev.gap)}）！扣實血 ${prev.lowHpPenalty}、永扣上限 ${prev.lowMaxHpPenalty}（現 ${fmtNum(p.hp)}/${fmtNum(p.maxHp)}），下輪效用折半！`,
    });
  } else if (prev.qolHeal > 0) {
    const before = p.hp;
    p.hp = cleanNum(Math.min(p.maxHp, p.hp + prev.qolHeal));
    const actualH = cleanNum(p.hp - before);
    logs.push({
      kind: 'heal',
      text: `${p.name} 生活品質（QoL）回血：超額消費 $${fmtNum(ct - 20)} 回復 +${fmtNum(actualH)} 血（上限 ${fmtNum(prev.qolHeal)}）`,
    });
  }

  // Step F: Next-round Utility & FIRE
  f.utility = prev.utility;
  f.fireActive = prev.willFire;
  f.pendingPhase = null;
  f.bondBoughtRound = {};

  logs.push({
    kind: 'finance',
    text: `${p.name} 輪末消費 $${fmtNum(ct)}（剩餘 $${fmtNum(rolledToSav)} 轉入活存）→ 下輪效用 U=${fmtNum(f.utility)}（休閒攻 +${prev.nextLeisurePct.toFixed(1)}%／工作減 -${prev.nextWorkPct.toFixed(1)}%）${
      f.fireActive ? `｜★ 啟動【財富自由 FIRE】（被動收入 $${fmtNum(f.passiveIncomeRound)} ≥ $8，穿防穿盾 40%＋固傷 ${fmtNum(prev.nextFireTrueDmg)}）！` : `（被動收入 $${fmtNum(f.passiveIncomeRound)}${prev.D > 0 ? `，負債 $${fmtNum(prev.D)}` : ''}）`
    }`,
  });

  // Step G: Round-end death check (skipped while inside 【異界空間】)
  if (!match.otherworldDomain) {
    const p1 = match.players.p1;
    const p2 = match.players.p2;
    const p1Dead = p1.maxHp <= 0 || (p1.hp <= 0 && p1.chronos.soulBar <= 0);
    const p2Dead = p2.maxHp <= 0 || (p2.hp <= 0 && p2.chronos.soulBar <= 0);
    if (p1Dead && p2Dead) {
      match.phase = 'finished';
      match.winner = 'draw';
      match.winReason = '雙方於輪末經濟結算同時陣亡，判定平手！';
      logs.push({ kind: 'system', text: match.winReason });
    } else if (p1Dead) {
      match.phase = 'finished';
      match.winner = 'p2';
      match.winReason =
        p1.id === p.id && prev.lowDefault
          ? `${p1.name} 於輪末違約生命值歸零，${p2.name} 獲得勝利！`
          : `${p1.name} 生命值歸零，${p2.name} 獲得勝利！`;
      logs.push({ kind: 'system', text: match.winReason });
    } else if (p2Dead) {
      match.phase = 'finished';
      match.winner = 'p1';
      match.winReason =
        p2.id === p.id && prev.lowDefault
          ? `${p2.name} 於輪末違約生命值歸零，${p1.name} 獲得勝利！`
          : `${p2.name} 生命值歸零，${p1.name} 獲得勝利！`;
      logs.push({ kind: 'system', text: match.winReason });
    }
  }

  return { ok: true, phase: 'round_end', preview: prev };
}


// ===== src/engine/resolver.js =====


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
function hasActiveMansion(player, mansionId) {
  if (player.trait !== 'constellation') return false;
  const info = MANSION_BY_ID[mansionId];
  if (!info) return false;
  return (
    player.constellation.palace === info.palace &&
    player.constellation.marks.includes(mansionId)
  );
}
function getSpirit(player, palaceId) {
  return player.constellation.spirits.find((s) => s.palace === palaceId) || null;
}
function getJudgementTakenMult(target) {
  if (target.trait !== 'judgement') return 1;
  const j = target.judgement;
  const rP = j.authority ? 0.8 : 0.9;
  const rI = j.unrighteous ? 1.15 : 1.1;
  return Math.pow(rP, j.prestige) * Math.pow(rI, j.injustice);
}
function getPassiveDefensePercentMult(target, element, isIndependent = false) {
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
function captureTimeMarkSnapshot(enemy) {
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
function computeDamageAgainstSnapshot(baseDmg, element, snapshot, attacker) {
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
function hasUnpaidAttackDebt(player) {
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
function addPrestige(player, delta, logs) {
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
function addInjustice(player, enemy, delta, logs) {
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
function openDemonGate(player, rng = Math.random, logs = []) {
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
function computeEffectiveDodgeRate(defender, attacker, opts = {}) {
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
function castDreamWakeUpAnger(player, enemy, match, logs) {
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
function castDreamEndFinisher(player, enemy, match, logs) {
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
function triggerChaosTimeDesyncIfNeeded(match) {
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
const OTHERWORLD_DOMAIN_NAMES = {
  mirror: '異界空間．鏡影',
  folklore: '異界空間．怪談',
  maze: '異界空間．迷域',
};
function getOtherworldDomainCandidates(player) {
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
function activateOtherworldDomain(match, ownerPid, domainType, trigger = 'full_hand') {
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
function resolveSlot(match, slotIdx) {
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
function resolveMagicRoundEndEffects(match, logs = []) {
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


// ===== src/engine/game.js =====
function startNewRound(match) {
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
function chooseOtherworldDomain(match, pid, domainType) {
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
function declareNextJudgement(match, pid, slotIndex, theme) {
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
function validatePlacement(match, pid, slotOrders) {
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
function buyDreamShopCard(match, pid, cardId, hideSlot = null) {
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
function submitPlacement(match, pid, slotOrders) {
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
function submitMagicExpose(match, exposerPid, targetSlotIndices) {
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
function submitMagicChoice(match, magicPid, option, preferredSlotIdx = null) {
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
function stepResolveNextSlot(match) {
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
function resolveAllRemainingSlots(match) {
  const reports = [];
  while (match.phase === 'resolving' && match.currentSlotIndex < 5) {
    const r = stepResolveNextSlot(match);
    if (r) reports.push(r);
  }
  return reports;
}
function finalizeRound(match) {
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
function performFinanceOp(match, pid, op) {
  return applyFinanceOperation(match, pid, op);
}
function commitFinanceStep(match, pid, consumptionAmount = 20) {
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
function triggerDemonGateAction(match, pid) {
  const p = match.players[pid];
  const logs = [];
  const ok = openDemonGate(p, match.rng, logs);
  return { ok, logs };
}


// ===== src/ai/bot.js =====
function aiRunMagicExpose(match, exposerPid) {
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
function aiRunMagicChoice(match, magicPid) {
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
function aiRunFinancePhase(match, pid) {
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
function aiChooseOtherworldDomain(match, pid) {
  const pending = match.pendingOtherworldChoice;
  if (!pending || pending.ownerPid !== pid) return null;
  const cands = pending.candidates || [];
  if (cands.includes('mirror')) return 'mirror';
  if (cands.includes('maze')) return 'maze';
  return cands[0] || 'mirror';
}
function aiDeclareNextJudgement(match, pid) {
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
function aiBuildPlacement(match, pid) {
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


// ===== src/audio/foley.js =====
// Web Audio API procedural sketchnote foley SFX
// Echoes the warm wooden marimba/kalimba + crisp fineliner/paper sound palette of the intro video!

class SketchnoteAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  // Soft wooden kalimba/marimba pluck
  playNote(freq = 523.25, dur = 0.16, gainVal = 0.08, type = 'sine') {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gainVal, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  // Crisp paper slide / pen scratch
  playPaper(dur = 0.07, pitch = 1800, gainVal = 0.035) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(pitch, now);
    filter.Q.setValueAtTime(1.8, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start(now);
  }

  cardPlace() {
    this.playPaper(0.06, 2200, 0.04);
    this.playNote(587.33, 0.11, 0.06, 'triangle');
  }

  cardRemove() {
    this.playPaper(0.05, 1400, 0.03);
    this.playNote(440, 0.09, 0.05, 'sine');
  }

  reveal() {
    this.playPaper(0.09, 2400, 0.05);
    this.playNote(523.25, 0.14, 0.07, 'triangle');
    setTimeout(() => this.playNote(659.25, 0.16, 0.07, 'triangle'), 70);
  }

  clashHit() {
    this.playPaper(0.08, 700, 0.07);
    this.playNote(180, 0.14, 0.1, 'sawtooth');
  }

  block() {
    this.playNote(783.99, 0.14, 0.07, 'triangle');
    setTimeout(() => this.playNote(1046.5, 0.15, 0.05, 'sine'), 45);
  }

  heal() {
    this.playNote(587.33, 0.18, 0.06, 'sine');
    setTimeout(() => this.playNote(880, 0.22, 0.06, 'sine'), 80);
  }

  victory() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      setTimeout(() => this.playNote(f, 0.3, 0.08, 'triangle'), idx * 95);
    });
  }
}
const sfx = new SketchnoteAudio();


// ===== src/net/sanitize.js =====
// Shared per-player view sanitizer & slot validator used by both Node WS server and Firebase Host
function sanitizePlayerForViewer(player, isSelf, viewerMatch) {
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
function sanitizeMatchForViewer(match, viewerPid) {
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
function sanitizeClientSlotOrders(match, pid, rawSlots) {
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


// ===== src/net/firebase-config.js =====
// Firebase Realtime Database configuration for GitHub Pages zero-server multiplayer!
// Paste your Firebase Web App config below and push to GitHub main so ALL players connect automatically.
// You can also paste your databaseURL / config directly inside the in-game Remote Multiplayer panel to test immediately!
const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyCANx3mZ4H50VRmlvdlRYcpvpKMgKwVXsY',
  authDomain: 'sketchnote-card-duel.firebaseapp.com',
  databaseURL: 'https://sketchnote-card-duel-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'sketchnote-card-duel',
  storageBucket: 'sketchnote-card-duel.firebasestorage.app',
  messagingSenderId: '730073827326',
  appId: '1:730073827326:web:9deb65c94265a6eb7e62af',
};

const STORAGE_KEY = 'sketchnote_firebase_config';
function parseFirebaseConfigInput(rawText) {
  const txt = String(rawText || '').trim();
  if (!txt) return null;
  // Direct databaseURL string (e.g. https://my-app-default-rtdb.asia-southeast1.firebasedatabase.app)
  if (/^https:\/\/[^\s]+$/i.test(txt)) {
    return { databaseURL: txt.replace(/\/+$/, '') };
  }
  // Try JSON or JS object snippet copied straight from Firebase Console
  try {
    return JSON.parse(txt);
  } catch {
    const out = {};
    const keys = ['apiKey', 'authDomain', 'databaseURL', 'projectId', 'storageBucket', 'messagingSenderId', 'appId'];
    for (const k of keys) {
      const m = txt.match(new RegExp(`${k}\\s*:\\s*['"\`]([^'"\`]+)['"\`]`));
      if (m) out[k] = m[1].trim();
    }
    return out.databaseURL ? out : null;
  }
}
function getActiveFirebaseConfig() {
  if (FIREBASE_CONFIG && FIREBASE_CONFIG.databaseURL && FIREBASE_CONFIG.databaseURL.startsWith('https://')) {
    return FIREBASE_CONFIG;
  }
  if (typeof window !== 'undefined') {
    // Allow invite links (?fb=https://...firebasedatabase.app) to auto-configure guest browsers
    try {
      const params = new URLSearchParams(window.location.search);
      const fbParam = (params.get('fb') || '').trim();
      if (fbParam && fbParam.startsWith('https://')) {
        const parsed = { databaseURL: fbParam.replace(/\/+$/, '') };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        return parsed;
      }
    } catch {}
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.databaseURL && parsed.databaseURL.startsWith('https://')) {
          return parsed;
        }
      }
    } catch {}
  }
  return null;
}
function isHardcodedFirebase() {
  return Boolean(FIREBASE_CONFIG && FIREBASE_CONFIG.databaseURL && FIREBASE_CONFIG.databaseURL.startsWith('https://'));
}
function saveLocalFirebaseConfig(cfg) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
  } catch {}
}
function clearLocalFirebaseConfig() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
}
function isFirebaseConfigured() {
  return Boolean(getActiveFirebaseConfig());
}


// ===== src/net/firebase-room.js =====
// Firebase Realtime Database Host-Authoritative Multiplayer Engine
// Runs 100% in the browser on GitHub Pages with <100ms real-time sync, zero cold start, and strict secret-placement isolation!





const FB_VERSION = '10.14.1';
let fbSdkPromise = null;
let fbApp = null;
let fbDb = null;
let fbLoadedUrl = null;

async function ensureFirebase() {
  const cfg = getActiveFirebaseConfig();
  if (!cfg || !cfg.databaseURL) {
    throw new Error('尚未設定 Firebase Realtime Database 網址');
  }
  if (!fbSdkPromise) {
    fbSdkPromise = Promise.all([
      import(`https://www.gstatic.com/firebasejs/${FB_VERSION}/firebase-app.js`),
      import(`https://www.gstatic.com/firebasejs/${FB_VERSION}/firebase-database.js`),
    ]).then(([appMod, dbMod]) => ({ appMod, dbMod }));
  }
  const { appMod, dbMod } = await fbSdkPromise;
  if (!fbApp || fbLoadedUrl !== cfg.databaseURL) {
    const appName = `sketchnote_${Date.now()}`;
    fbApp = appMod.initializeApp(cfg, appName);
    fbDb = dbMod.getDatabase(fbApp);
    fbLoadedUrl = cfg.databaseURL;
  }
  return { db: fbDb, dbMod };
}

function genRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function genToken() {
  const arr = new Uint8Array(12);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
}
class FirebaseRoomClient {
  constructor(handlers = {}) {
    this.handlers = handlers;
    this.role = null; // 'p1' (host) | 'p2' (guest)
    this.roomCode = null;
    this.token = null;
    this.unsubs = [];
    this.db = null;
    this.dbMod = null;

    // Host authoritative state (only used when role === 'p1')
    this.hostRoom = null; // { code, status, seats: { p1, p2 }, match }
    this.processedInboxIds = new Set();
    this.sfxSeq = 0;
    this.lastPlayedSfxSeq = 0;
  }

  cleanupListeners() {
    for (const fn of this.unsubs) {
      try {
        fn();
      } catch {}
    }
    this.unsubs = [];
  }

  async send(msg) {
    try {
      const { db, dbMod } = await ensureFirebase();
      this.db = db;
      this.dbMod = dbMod;
    } catch (err) {
      this.handlers.onStatus?.('error');
      this.handlers.onMessage?.({ type: 'error', message: err.message });
      return;
    }

    const type = msg.type;
    if (type === 'create_room') {
      await this.hostCreateRoom(msg);
    } else if (type === 'join_room') {
      await this.joinOrReconnectRoom(msg);
    } else if (type === 'leave_room') {
      await this.leaveRoom();
    } else if (this.role === 'p1') {
      await this.hostHandleAction('p1', msg);
    } else if (this.role === 'p2') {
      await this.guestPushAction(msg);
    }
  }

  async attachPresence(code, pid) {
    const { ref, set, onDisconnect, onValue } = this.dbMod;
    const presRef = ref(this.db, `rooms/${code}/presence/${pid}`);
    const connRef = ref(this.db, '.info/connected');
    const unsubConn = onValue(connRef, (snap) => {
      if (snap.val() === true) {
        this.handlers.onStatus?.('connected');
        onDisconnect(presRef).set(false).catch(() => {});
        set(presRef, true).catch(() => {});
      } else {
        this.handlers.onStatus?.('reconnecting');
      }
    });
    this.unsubs.push(unsubConn);
  }

  buildPublicRoomSummary(room, presenceMap = {}) {
    const seatInfo = (pid) => {
      const s = room.seats[pid];
      if (!s) return null;
      return {
        name: s.name,
        trait: s.trait,
        financeN: s.financeN ?? 28,
        ready: Boolean(s.ready),
        connected: presenceMap[pid] !== false,
        deckValid: validateDeckCounts(s.trait, s.deck).valid,
      };
    };
    return {
      code: room.code,
      status: room.status,
      seats: {
        p1: seatInfo('p1'),
        p2: seatInfo('p2'),
      },
    };
  }

  async hostCreateRoom(msg) {
    const { ref, get, set } = this.dbMod;
    this.cleanupListeners();

    let code = genRoomCode();
    for (let i = 0; i < 8; i++) {
      const exists = await get(ref(this.db, `rooms/${code}/meta`));
      if (!exists.exists()) break;
      code = genRoomCode();
    }

    const trait = TRAITS[msg.trait] ? msg.trait : 'moon';
    const deck =
      msg.deck && validateDeckCounts(trait, msg.deck).valid
        ? msg.deck
        : { ...PRESET_DECKS[trait] };
    const token = genToken();

    this.role = 'p1';
    this.roomCode = code;
    this.token = token;
    this.processedInboxIds = new Set();
    this.presenceMap = { p1: true, p2: false };
    this.hostRoom = {
      code,
      status: 'lobby',
      match: null,
      seats: {
        p1: {
          token,
          name: String(msg.name || '玩家 A').slice(0, 16),
          trait,
          financeN: Math.max(20, Math.min(40, Math.floor(Number(msg.financeN ?? 28)))),
          deck,
          ready: false,
        },
        p2: null,
      },
    };

    await set(ref(this.db, `rooms/${code}`), {
      meta: { code, status: 'lobby', createdAt: Date.now() },
      presence: { p1: true, p2: false },
      tokens: { p1: token },
    });

    await this.hostSyncToFirebase();
    await this.attachPresence(code, 'p1');
    this.hostStartListeners(code);
  }

  hostStartListeners(code) {
    const { ref, onValue, onChildAdded, remove } = this.dbMod;

    // Watch presence changes
    const unsubPres = onValue(ref(this.db, `rooms/${code}/presence`), (snap) => {
      this.presenceMap = snap.val() || { p1: true, p2: false };
      if (this.hostRoom) {
        this.hostEmitLocalAndSyncSummary();
      }
    });
    this.unsubs.push(unsubPres);

    // Watch guest join / inbox actions
    const inboxRef = ref(this.db, `rooms/${code}/inbox/p2`);
    const unsubInbox = onChildAdded(inboxRef, async (snap) => {
      const id = snap.key;
      if (this.processedInboxIds.has(id)) return;
      this.processedInboxIds.add(id);
      const item = snap.val();
      // Remove processed command cleanly
      remove(ref(this.db, `rooms/${code}/inbox/p2/${id}`)).catch(() => {});
      if (!item || !item.payloadJson) return;
      let action;
      try {
        action = JSON.parse(item.payloadJson);
      } catch {
        return;
      }
      await this.hostHandleAction('p2', action, item.token);
    });
    this.unsubs.push(unsubInbox);
  }

  async hostEmitLocalAndSyncSummary(extraNotice = null) {
    const { ref, update } = this.dbMod;
    const room = this.hostRoom;
    if (!room) return;
    const summary = this.buildPublicRoomSummary(room, this.presenceMap);
    const p1Match = sanitizeMatchForViewer(room.match, 'p1');
    const p2Match = sanitizeMatchForViewer(room.match, 'p2');

    // Emit locally to host UI right away
    this.handlers.onMessage?.({
      type: 'room_state',
      room: summary,
      yourPid: 'p1',
      token: this.token,
      yourDeck: room.seats.p1.deck,
      match: p1Match,
      serverNotice: extraNotice || undefined,
    });

    // Write views to Firebase
    const payload = {
      'meta/status': room.status,
      'views/roomJson': JSON.stringify(summary),
      'views/p1MatchJson': JSON.stringify(p1Match),
      'views/p2MatchJson': JSON.stringify(p2Match),
      'views/p2DeckJson': JSON.stringify(room.seats.p2?.deck || null),
      [`private/${this.token}`]: JSON.stringify({
        room: {
          code: room.code,
          status: room.status,
          seats: room.seats,
        },
        match: room.match,
      }),
    };
    if (extraNotice) {
      payload['views/noticeJson'] = JSON.stringify({ seq: Date.now(), text: extraNotice });
    }
    await update(ref(this.db, `rooms/${room.code}`), payload);
  }

  async hostSyncToFirebase(extraNotice = null) {
    await this.hostEmitLocalAndSyncSummary(extraNotice);
  }

  async hostBroadcastSfx(sound) {
    const { ref, set } = this.dbMod;
    this.sfxSeq += 1;
    this.handlers.onMessage?.({ type: 'sfx', sound });
    if (this.roomCode) {
      await set(ref(this.db, `rooms/${this.roomCode}/sfx`), {
        seq: this.sfxSeq,
        sound,
      }).catch(() => {});
    }
  }

  async hostSendToastTo(pid, message) {
    if (pid === 'p1') {
      this.handlers.onMessage?.({ type: 'toast', message });
    } else if (this.roomCode) {
      const { ref, set } = this.dbMod;
      await set(ref(this.db, `rooms/${this.roomCode}/p2Toast`), {
        seq: Date.now(),
        message,
      }).catch(() => {});
    }
  }

  async hostHandleAction(pid, msg, senderToken = null) {
    const room = this.hostRoom;
    if (!room) return;
    const type = msg.type;

    // Guest initial join request via inbox
    if (pid === 'p2' && type === 'guest_join') {
      if (room.seats.p2 && room.seats.p2.token !== senderToken && this.presenceMap.p2) {
        await this.hostSendToastTo('p2', `房間「${room.code}」已滿`);
        return;
      }
      if (room.status !== 'lobby' && (!room.seats.p2 || room.seats.p2.token !== senderToken)) {
        await this.hostSendToastTo('p2', '對局已開始，無法以新身份加入');
        return;
      }
      if (!room.seats.p2 || room.seats.p2.token !== senderToken) {
        const trait = TRAITS[msg.trait] ? msg.trait : 'judgement';
        const deck =
          msg.deck && validateDeckCounts(trait, msg.deck).valid
            ? msg.deck
            : { ...PRESET_DECKS[trait] };
        room.seats.p2 = {
          token: senderToken,
          name: String(msg.name || '玩家 B').slice(0, 16),
          trait,
          financeN: Math.max(20, Math.min(40, Math.floor(Number(msg.financeN ?? 28)))),
          deck,
          ready: false,
        };
        const { ref, set } = this.dbMod;
        await set(ref(this.db, `rooms/${room.code}/tokens/p2`), senderToken);
        await this.hostSyncToFirebase();
        await this.hostBroadcastSfx('reveal');
      } else {
        await this.hostSyncToFirebase();
      }
      return;
    }

    // Validate guest token for all other p2 actions
    if (pid === 'p2' && (!room.seats.p2 || room.seats.p2.token !== senderToken)) {
      return;
    }

    const seat = room.seats[pid];
    if (!seat) return;

    if (type === 'guest_leave' && pid === 'p2') {
      if (room.status === 'lobby') {
        room.seats.p2 = null;
        await this.hostSyncToFirebase();
      }
      return;
    }

    if (type === 'update_setup') {
      if (room.status !== 'lobby') return;
      if (typeof msg.name === 'string' && msg.name.trim()) {
        seat.name = msg.name.trim().slice(0, 16);
      }
      if (msg.trait && TRAITS[msg.trait]) {
        if (seat.trait !== msg.trait) {
          seat.trait = msg.trait;
          seat.deck = { ...PRESET_DECKS[msg.trait] };
          seat.ready = false;
        }
      }
      if (msg.deck && validateDeckCounts(seat.trait, msg.deck).valid) {
        seat.deck = msg.deck;
      }
      if (msg.financeN !== undefined) {
        seat.financeN = Math.max(20, Math.min(40, Math.floor(Number(msg.financeN) || 28)));
      }
      if (typeof msg.ready === 'boolean') {
        seat.ready = msg.ready;
      }
      await this.hostSyncToFirebase();
      return;
    }

    if (type === 'start_remote_match') {
      if (pid !== 'p1') return;
      if (!room.seats.p1 || !room.seats.p2) {
        await this.hostSendToastTo('p1', '請等待對手加入房間後再開始');
        return;
      }
      if (!room.seats.p2.ready) {
        await this.hostSendToastTo('p1', '請等待對手點擊「準備完成」');
        return;
      }
      room.status = 'playing';
      room.match = createMatchState({
        mode: 'remote',
        p1Name: room.seats.p1.name,
        p2Name: room.seats.p2.name,
        p1Trait: room.seats.p1.trait,
        p2Trait: room.seats.p2.trait,
        p1Deck: room.seats.p1.deck,
        p2Deck: room.seats.p2.deck,
        p1FinanceN: room.seats.p1.financeN ?? 28,
        p2FinanceN: room.seats.p2.financeN ?? 28,
        p1IsAI: false,
        p2IsAI: false,
      });
      startNewRound(room.match);
      await this.hostSyncToFirebase();
      await this.hostBroadcastSfx('reveal');
      return;
    }

    if (type === 'back_to_room_lobby') {
      room.status = 'lobby';
      room.match = null;
      if (room.seats.p1) room.seats.p1.ready = false;
      if (room.seats.p2) room.seats.p2.ready = false;
      await this.hostSyncToFirebase();
      return;
    }

    const match = room.match;
    if (!match) return;

    if (type === 'declare_judgement') {
      const ok = declareNextJudgement(match, pid, Number(msg.slotIndex), msg.theme);
      if (!ok) {
        await this.hostSendToastTo(pid, '審判宣告無效');
        return;
      }
      await this.hostSyncToFirebase();
      return;
    }

    if (type === 'choose_otherworld_domain') {
      const ok = chooseOtherworldDomain(match, pid, msg.domainType);
      if (!ok) {
        await this.hostSendToastTo(pid, '異界空間選擇無效');
        return;
      }
      await this.hostBroadcastSfx('victory');
      await this.hostSyncToFirebase();
      return;
    }

    if (type === 'finance_op') {
      const res = performFinanceOp(match, pid, msg.op);
      if (!res.ok) {
        await this.hostSendToastTo(pid, res.error || '理財操作失敗');
        return;
      }
      await this.hostBroadcastSfx('cardPlace');
      await this.hostSyncToFirebase(res.message);
      return;
    }

    if (type === 'finance_commit') {
      const res = commitFinanceStep(match, pid, msg.consumption);
      if (!res.ok) {
        await this.hostSendToastTo(pid, res.error || '理財結算失敗');
        return;
      }
      await this.hostBroadcastSfx(match.phase === 'finished' ? 'victory' : 'reveal');
      await this.hostSyncToFirebase();
      return;
    }

    if (type === 'magic_expose') {
      const res = submitMagicExpose(match, pid, msg.slotIndices);
      if (!res.ok) {
        await this.hostSendToastTo(pid, res.error || '《揭露》無效');
        return;
      }
      await this.hostBroadcastSfx(res.caught ? 'clashHit' : 'reveal');
      await this.hostSyncToFirebase();
      return;
    }

    if (type === 'magic_choose') {
      const res = submitMagicChoice(match, pid, msg.option, msg.slotIdx ?? null);
      if (!res.ok) {
        await this.hostSendToastTo(pid, res.error || '選項宣告無效');
        return;
      }
      await this.hostBroadcastSfx('reveal');
      await this.hostSyncToFirebase();
      return;
    }

    if (type === 'open_demon_gate') {
      const res = triggerDemonGateAction(match, pid);
      if (res.ok) {
        await this.hostBroadcastSfx('victory');
        await this.hostSyncToFirebase(res.logs[0]?.text || '魔界之門已展開！');
      }
      return;
    }

    if (type === 'dream_buy_card') {
      const res = buyDreamShopCard(match, pid, msg.cardId, msg.hideSlot);
      if (!res.ok) {
        await this.hostSendToastTo(pid, res.error || '商店購買失敗');
        return;
      }
      await this.hostBroadcastSfx('cardPlace');
      await this.hostSyncToFirebase(res.message);
      return;
    }

    if (type === 'submit_placement') {
      if (match.phase !== 'placement') return;
      if (match.placements[pid]) {
        await this.hostSendToastTo(pid, '你已鎖定本輪排陣，等待對手中…');
        return;
      }
      const cleanSlots = sanitizeClientSlotOrders(match, pid, msg.slots);
      if (!cleanSlots) {
        await this.hostSendToastTo(pid, '排陣資料有誤，請重新確認 5 格卡牌');
        return;
      }
      const res = submitPlacement(match, pid, cleanSlots);
      if (!res.valid) {
        await this.hostSendToastTo(pid, res.error);
        return;
      }
      await this.hostSyncToFirebase();
      if (match.phase === 'resolving') {
        await this.hostBroadcastSfx('reveal');
      }
      return;
    }

    if (type === 'step_resolve') {
      if (match.phase !== 'resolving') return;
      const rep = stepResolveNextSlot(match);
      if (rep) {
        const hasDmg = rep.logs.some((l) => l.kind === 'damage');
        const hasDef = rep.logs.some((l) => l.kind === 'defense');
        const hasHeal = rep.logs.some((l) => l.kind === 'heal');
        if (match.phase === 'finished') await this.hostBroadcastSfx('victory');
        else if (hasDmg) await this.hostBroadcastSfx('clashHit');
        else if (hasDef) await this.hostBroadcastSfx('block');
        else if (hasHeal) await this.hostBroadcastSfx('heal');
        else await this.hostBroadcastSfx('cardPlace');
      }
      await this.hostSyncToFirebase();
      return;
    }

    if (type === 'resolve_all') {
      if (match.phase !== 'resolving') return;
      resolveAllRemainingSlots(match);
      await this.hostBroadcastSfx(match.phase === 'finished' ? 'victory' : 'clashHit');
      await this.hostSyncToFirebase();
      return;
    }

    if (type === 'next_round') {
      if (match.phase !== 'round_end') return;
      if (!match.nextRoundReady) match.nextRoundReady = { p1: false, p2: false };
      match.nextRoundReady[pid] = true;
      if (match.nextRoundReady.p1 && match.nextRoundReady.p2) {
        match.nextRoundReady = { p1: false, p2: false };
        startNewRound(match);
        await this.hostSyncToFirebase();
        await this.hostBroadcastSfx('reveal');
      } else {
        await this.hostSyncToFirebase();
      }
      return;
    }

    if (type === 'rematch') {
      room.match = createMatchState({
        mode: 'remote',
        p1Name: room.seats.p1.name,
        p2Name: room.seats.p2.name,
        p1Trait: room.seats.p1.trait,
        p2Trait: room.seats.p2.trait,
        p1Deck: room.seats.p1.deck,
        p2Deck: room.seats.p2.deck,
        p1FinanceN: room.seats.p1.financeN ?? 28,
        p2FinanceN: room.seats.p2.financeN ?? 28,
        p1IsAI: false,
        p2IsAI: false,
      });
      startNewRound(room.match);
      await this.hostSyncToFirebase();
      await this.hostBroadcastSfx('reveal');
    }
  }

  // =======================================================================
  // GUEST JOIN / HOST RECONNECT
  // =======================================================================

  async joinOrReconnectRoom(msg) {
    const { ref, get } = this.dbMod;
    const code = String(msg.code || '').trim().toUpperCase();
    const metaSnap = await get(ref(this.db, `rooms/${code}/meta`));
    if (!metaSnap.exists()) {
      this.handlers.onMessage?.({
        type: 'error',
        message: `找不到房間「${code}」，請確認房號是否正確`,
      });
      return;
    }

    const tokensSnap = await get(ref(this.db, `rooms/${code}/tokens`));
    const tokens = tokensSnap.val() || {};

    // Reconnect as Host (p1) if matching p1 token!
    if (msg.token && tokens.p1 === msg.token) {
      const backupSnap = await get(ref(this.db, `rooms/${code}/private/${msg.token}`));
      if (backupSnap.exists()) {
        this.cleanupListeners();
        const saved = JSON.parse(backupSnap.val());
        this.role = 'p1';
        this.roomCode = code;
        this.token = msg.token;
        this.processedInboxIds = new Set();
        this.presenceMap = { p1: true, p2: true };
        this.hostRoom = {
          code,
          status: saved.room.status,
          seats: saved.room.seats,
          match: saved.match ? { ...saved.match, rng: Math.random } : null,
        };
        await this.attachPresence(code, 'p1');
        this.hostStartListeners(code);
        await this.hostSyncToFirebase();
        return;
      }
    }

    // Join or reconnect as Guest (p2)
    this.cleanupListeners();
    this.role = 'p2';
    this.roomCode = code;
    this.token = msg.token && tokens.p2 === msg.token ? msg.token : genToken();
    this.lastPlayedSfxSeq = 0;

    await this.attachPresence(code, 'p2');
    this.guestStartListeners(code);

    // Send join request into host inbox
    await this.guestPushAction({
      type: 'guest_join',
      name: msg.name || '玩家 B',
      trait: msg.trait || 'judgement',
      deck: msg.deck || null,
    });
  }

  guestStartListeners(code) {
    const { ref, onValue } = this.dbMod;

    const unsubViews = onValue(ref(this.db, `rooms/${code}/views`), (snap) => {
      const v = snap.val();
      if (!v || !v.roomJson) return;
      try {
        const room = JSON.parse(v.roomJson);
        const match = v.p2MatchJson ? JSON.parse(v.p2MatchJson) : null;
        const yourDeck = v.p2DeckJson ? JSON.parse(v.p2DeckJson) : null;
        this.handlers.onMessage?.({
          type: 'room_state',
          room,
          yourPid: 'p2',
          token: this.token,
          yourDeck,
          match,
        });
      } catch {}
    });
    this.unsubs.push(unsubViews);

    const unsubSfx = onValue(ref(this.db, `rooms/${code}/sfx`), (snap) => {
      const s = snap.val();
      if (s && s.seq && s.seq > this.lastPlayedSfxSeq) {
        this.lastPlayedSfxSeq = s.seq;
        this.handlers.onMessage?.({ type: 'sfx', sound: s.sound });
      }
    });
    this.unsubs.push(unsubSfx);

    let lastToastSeq = 0;
    const unsubToast = onValue(ref(this.db, `rooms/${code}/p2Toast`), (snap) => {
      const t = snap.val();
      if (t && t.seq && t.seq > lastToastSeq) {
        lastToastSeq = t.seq;
        this.handlers.onMessage?.({ type: 'toast', message: t.message });
      }
    });
    this.unsubs.push(unsubToast);
  }

  async guestPushAction(action) {
    if (!this.roomCode || !this.db) return;
    const { ref, push, set } = this.dbMod;
    const itemRef = push(ref(this.db, `rooms/${this.roomCode}/inbox/p2`));
    await set(itemRef, {
      token: this.token,
      ts: Date.now(),
      payloadJson: JSON.stringify(action),
    });
  }

  async leaveRoom() {
    if (this.role === 'p2' && this.roomCode && this.db) {
      await this.guestPushAction({ type: 'guest_leave' }).catch(() => {});
      const { ref, set } = this.dbMod;
      await set(ref(this.db, `rooms/${this.roomCode}/presence/p2`), false).catch(() => {});
    } else if (this.role === 'p1' && this.roomCode && this.db) {
      const { ref, set } = this.dbMod;
      await set(ref(this.db, `rooms/${this.roomCode}/presence/p1`), false).catch(() => {});
    }
    this.cleanupListeners();
    this.role = null;
    this.roomCode = null;
    this.token = null;
    this.hostRoom = null;
  }

  disconnect() {
    this.cleanupListeners();
  }
}


// ===== src/net/client.js =====
// Auto-reconnecting, keepalive-enabled WebSocket client for Cloud Remote Multiplayer
class RemoteClient {
  constructor(handlers = {}) {
    this.handlers = handlers;
    this.ws = null;
    this.connected = false;
    this.pendingQueue = [];
    this.serverUrl = null;
    this.shouldReconnect = false;
    this.reconnectAttempts = 0;
    this.reconnectTimer = null;
    this.keepaliveTimer = null;
    this.reconnectCredentials = null; // { code, token }
  }

  setSession(code, token) {
    if (code && token) {
      this.reconnectCredentials = { code, token };
      this.shouldReconnect = true;
    } else {
      this.reconnectCredentials = null;
    }
  }

  getWsUrl(customHttpOrigin = null) {
    if (customHttpOrigin) {
      const clean = customHttpOrigin.trim().replace(/\/+$/, '');
      if (clean.startsWith('ws://') || clean.startsWith('wss://')) {
        return clean.endsWith('/ws') ? clean : `${clean}/ws`;
      }
      if (clean.startsWith('https://')) return `${clean.replace('https://', 'wss://')}/ws`;
      if (clean.startsWith('http://')) return `${clean.replace('http://', 'ws://')}/ws`;
      return `wss://${clean}/ws`;
    }
    if (typeof window !== 'undefined' && window.location.protocol.startsWith('http')) {
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      return `${proto}//${window.location.host}/ws`;
    }
    return 'ws://127.0.0.1:4173/ws';
  }

  startKeepalive() {
    this.stopKeepalive();
    this.keepaliveTimer = setInterval(() => {
      if (this.ws && this.ws.readyState === 1) {
        this.ws.send(JSON.stringify({ type: 'ping' }));
      }
    }, 25000);
  }

  stopKeepalive() {
    if (this.keepaliveTimer) {
      clearInterval(this.keepaliveTimer);
      this.keepaliveTimer = null;
    }
  }

  scheduleReconnect() {
    if (!this.shouldReconnect || !this.reconnectCredentials) return;
    if (this.reconnectTimer) return;
    const delay = Math.min(8000, 1000 * Math.pow(2, this.reconnectAttempts));
    this.reconnectAttempts += 1;
    this.handlers.onStatus?.('reconnecting');
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect(this.serverUrl, true);
    }, delay);
  }

  connect(customOrigin = null, isAutoReconnect = false) {
    const url = this.getWsUrl(customOrigin);
    if (this.ws && (this.ws.readyState === 0 || this.ws.readyState === 1) && this.serverUrl === url) {
      return;
    }
    this.cleanupSocketOnly();
    this.serverUrl = url;
    try {
      const ws = new WebSocket(url);
      this.ws = ws;
      ws.onopen = () => {
        this.connected = true;
        this.reconnectAttempts = 0;
        this.startKeepalive();
        this.handlers.onStatus?.('connected');
        // If auto-reconnecting into an active room, re-authenticate immediately!
        if (isAutoReconnect && this.reconnectCredentials) {
          ws.send(
            JSON.stringify({
              type: 'join_room',
              code: this.reconnectCredentials.code,
              token: this.reconnectCredentials.token,
            })
          );
        }
        while (this.pendingQueue.length > 0) {
          const item = this.pendingQueue.shift();
          ws.send(JSON.stringify(item));
        }
      };
      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          if (msg.type === 'ping') {
            if (ws.readyState === 1) ws.send(JSON.stringify({ type: 'pong' }));
            return;
          }
          if (msg.type === 'pong') return;
          this.handlers.onMessage?.(msg);
        } catch {
          // ignore malformed frame
        }
      };
      ws.onclose = () => {
        this.connected = false;
        this.stopKeepalive();
        this.handlers.onStatus?.('disconnected');
        this.scheduleReconnect();
      };
      ws.onerror = () => {
        this.connected = false;
        this.handlers.onStatus?.('error');
      };
    } catch {
      this.handlers.onStatus?.('error');
      this.scheduleReconnect();
    }
  }

  send(payload, customOrigin = null) {
    if (!this.ws || this.ws.readyState > 1) {
      this.pendingQueue.push(payload);
      this.connect(customOrigin);
      return;
    }
    if (this.ws.readyState === 0) {
      this.pendingQueue.push(payload);
      return;
    }
    this.ws.send(JSON.stringify(payload));
  }

  cleanupSocketOnly() {
    this.stopKeepalive();
    if (this.ws) {
      try {
        this.ws.onclose = null;
        this.ws.onerror = null;
        this.ws.close();
      } catch {}
      this.ws = null;
    }
    this.connected = false;
  }

  disconnect() {
    this.shouldReconnect = false;
    this.reconnectCredentials = null;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.cleanupSocketOnly();
    this.pendingQueue = [];
  }
}


// ===== src/ui/icons.js =====
// Bespoke hand-drawn sketchnote SVG icons matching the introductory video aesthetic:
// #1E1E22 fineliner ink outlines, #D6D6DC cool-grey alcohol marker shadows, #FFCD28 golden-yellow highlights!
function getIconSvg(name, size = 28) {
  const s = `width="${size}" height="${size}" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" class="sketch-icon"`;
  const icons = {
    sword: `<svg ${s}>
      <path d="M11 29 L29 11" stroke="#FFCD28" stroke-width="6.5" stroke-linecap="round" opacity="0.65"/>
      <path d="M29.5 8.5 L31.5 10.5 L18 24.5 L15.5 22 L29.5 8.5 Z" fill="#FBFAF6" stroke="#1E1E22" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M13 19.5 L20.5 27" stroke="#1E1E22" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M14.5 25.5 L9.5 30.5" stroke="#1E1E22" stroke-width="3" stroke-linecap="round"/>
      <circle cx="8.8" cy="31.2" r="2" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.6"/>
    </svg>`,
    fire: `<svg ${s}>
      <path d="M20 7 C25 13 30 18 28.5 26 C27.5 31 23.5 33.5 20 33.5 C15.5 33.5 11.5 30 11.5 25 C11.5 19.5 15.5 16 17 12.5 C17.8 14.8 19.5 15.5 20 7 Z" fill="#FCEAE6" stroke="#1E1E22" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M20 18 C22.5 21 24 23.5 23.2 27 C22.6 29.3 21.2 30.5 20 30.5 C18 30.5 16.6 28.8 16.8 26.2 C17 23.5 18.8 21.2 20 18 Z" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.6" stroke-linejoin="round"/>
    </svg>`,
    water: `<svg ${s}>
      <path d="M20 7 C20 7 29.5 18.5 29.5 24.8 C29.5 30 25.3 33.5 20 33.5 C14.7 33.5 10.5 30 10.5 24.8 C10.5 18.5 20 7 20 7 Z" fill="#E6F1FA" stroke="#1E1E22" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M15.5 25.5 C15.8 28.2 17.8 29.8 20.4 29.8" stroke="#1E1E22" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M23.5 21 C25 23.5 25 26.8 23.2 28.5" stroke="#FFCD28" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/>
    </svg>`,
    lightning: `<svg ${s}>
      <path d="M23 6 L12 21.5 H20 L17 34 L29 18 H21 L23 6 Z" fill="#FFCD28" stroke="#1E1E22" stroke-width="2.1" stroke-linejoin="round"/>
    </svg>`,
    shield: `<svg ${s}>
      <path d="M20 7 L31 11.5 V20.5 C31 27.5 26 31.8 20 34 C14 31.8 9 27.5 9 20.5 V11.5 L20 7 Z" fill="#D6D6DC" stroke="#1E1E22" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M20 10.5 L28 13.8 V20 C28 25.2 24.4 28.6 20 30.4 V10.5 Z" fill="#FBFAF6" opacity="0.7"/>
      <path d="M20 8 V33" stroke="#1E1E22" stroke-width="1.5" stroke-dasharray="3 2.5"/>
    </svg>`,
    dodge: `<svg ${s}>
      <path d="M7 15 H25 C28 15 29.5 13.2 29.5 11.5 C29.5 9.8 28 8.5 26 8.5 C24.3 8.5 23.2 9.6 23 11" stroke="#1E1E22" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M9 21.5 H31 C33.5 21.5 34.5 23 34.5 24.5 C34.5 26.2 33 27.5 31 27.5 C29.5 27.5 28.5 26.5 28.2 25.3" stroke="#FFCD28" stroke-width="4" stroke-linecap="round" opacity="0.75"/>
      <path d="M9 21.5 H31 C33.5 21.5 34.5 23 34.5 24.5 C34.5 26.2 33 27.5 31 27.5" stroke="#1E1E22" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M12 28 H22" stroke="#1E1E22" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
    element_shield: `<svg ${s}>
      <polygon points="20,6 31,13 29,27 20,34 11,27 9,13" fill="#FFCD28" fill-opacity="0.35" stroke="#1E1E22" stroke-width="2.1" stroke-linejoin="round"/>
      <polygon points="20,11 26.5,15.5 25,24.5 20,28.8 15,24.5 13.5,15.5" fill="#FBFAF6" stroke="#1E1E22" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="20" cy="20" r="3" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.5"/>
    </svg>`,
    heal: `<svg ${s}>
      <path d="M20 32.5 C12 26.5 8.5 22 8.5 16.5 C8.5 12.2 11.8 9.2 15.5 9.2 C17.8 9.2 19.3 10.6 20 12.2 C20.7 10.6 22.2 9.2 24.5 9.2 C28.2 9.2 31.5 12.2 31.5 16.5 C31.5 22 28 26.5 20 32.5 Z" fill="#E7F4EC" stroke="#1E1E22" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M20 15.5 V24.5 M15.5 20 H24.5" stroke="#1E1E22" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`,
    armor_break: `<svg ${s}>
      <path d="M20 7 L30.5 11.5 V20.5 C30.5 27 25.8 31.5 20 33.8 C14.2 31.5 9.5 27 9.5 20.5 V11.5 L20 7 Z" fill="#D6D6DC" stroke="#1E1E22" stroke-width="2" stroke-linejoin="round"/>
      <path d="M22.5 9.5 L17.5 18 L22.5 21.5 L16.5 31" stroke="#FFCD28" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M22.5 9.5 L17.5 18 L22.5 21.5 L16.5 31" stroke="#1E1E22" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    shackle: `<svg ${s}>
      <rect x="11" y="18" width="18" height="14" rx="3" fill="#D6D6DC" stroke="#1E1E22" stroke-width="2.1"/>
      <path d="M14.5 18 V13.5 C14.5 10.2 17 8 20 8 C23 8 25.5 10.2 25.5 13.5 V18" stroke="#1E1E22" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="20" cy="24" r="2.2" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.5"/>
      <path d="M20 26.2 V28.8" stroke="#1E1E22" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,
    purify: `<svg ${s}>
      <path d="M20 6 L23 16.5 L33.5 20 L23 23.5 L20 34 L17 23.5 L6.5 20 L17 16.5 Z" fill="#FFCD28" fill-opacity="0.6" stroke="#1E1E22" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="30" cy="10" r="2" fill="#1E1E22"/>
      <circle cx="10" cy="30" r="1.6" fill="#1E1E22"/>
    </svg>`,
    moon: `<svg ${s}>
      <path d="M25.5 9.5 C18.5 10 13.5 15.5 14 22.5 C14.5 29 20 33 27 31.8 C22.8 34.5 16.2 34 12 29.8 C7.5 25.2 7.5 17.5 12 12.5 C15.8 8.4 21.2 7.5 25.5 9.5 Z" fill="#FFCD28" stroke="#1E1E22" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M28 13 L29.2 16 L32 17 L29.2 18 L28 21 L26.8 18 L24 17 L26.8 16 Z" fill="#1E1E22"/>
    </svg>`,
    nightfall: `<svg ${s}>
      <circle cx="20" cy="20" r="12.5" fill="#D6D6DC" stroke="#1E1E22" stroke-width="2"/>
      <path d="M24 11 C18.5 12 15 16.8 15.5 22 C16 26.8 20.2 29.8 25.2 29 C21.8 31.2 16.5 30.8 13.2 27.5 C9.8 24 9.8 17.8 13.2 14 C16 10.8 20.5 10 24 11 Z" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.8"/>
    </svg>`,
    moon_enhance: `<svg ${s}>
      <circle cx="20" cy="20" r="9.5" fill="#FFCD28" stroke="#1E1E22" stroke-width="2"/>
      <path d="M20 5 V9 M20 31 V35 M5 20 H9 M31 20 H35 M10 10 L13 13 M27 27 L30 30 M30 10 L27 13 M13 27 L10 30" stroke="#1E1E22" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
    eclipse_codex: `<svg ${s}>
      <circle cx="20" cy="20" r="12" fill="#FFCD28" stroke="#1E1E22" stroke-width="2"/>
      <circle cx="22.5" cy="19.5" r="9.2" fill="#1E1E22"/>
      <path d="M8 31 L14 25 M32 9 L26 15" stroke="#FFCD28" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`,
    scales: `<svg ${s}>
      <path d="M20 8 V32 M13 32 H27" stroke="#1E1E22" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M10 14 H30" stroke="#FFCD28" stroke-width="5" stroke-linecap="round" opacity="0.7"/>
      <path d="M10 14 H30" stroke="#1E1E22" stroke-width="2" stroke-linecap="round"/>
      <path d="M10 14 L7 23 H13 Z M30 14 L27 23 H33 Z" fill="#D6D6DC" stroke="#1E1E22" stroke-width="1.8" stroke-linejoin="round"/>
    </svg>`,
    discern: `<svg ${s}>
      <path d="M6 20 C10 12.5 15 10.5 20 10.5 C25 10.5 30 12.5 34 20 C30 27.5 25 29.5 20 29.5 C15 29.5 10 27.5 6 20 Z" fill="#FBFAF6" stroke="#1E1E22" stroke-width="2.1" stroke-linejoin="round"/>
      <circle cx="20" cy="20" r="5.2" fill="#FFCD28" stroke="#1E1E22" stroke-width="2"/>
      <circle cx="20" cy="20" r="2" fill="#1E1E22"/>
    </svg>`,
    divine_smite: `<svg ${s}>
      <path d="M14 6 L26 6 L20 17 H28 L14 34 L18 21 H11 Z" fill="#FFCD28" stroke="#1E1E22" stroke-width="2" stroke-linejoin="round"/>
    </svg>`,
    guilty: `<svg ${s}>
      <circle cx="20" cy="20" r="13" fill="#FCEAE6" stroke="#1E1E22" stroke-width="2.1"/>
      <path d="M14 14 L26 26 M26 14 L14 26" stroke="#C84B31" stroke-width="3.2" stroke-linecap="round"/>
    </svg>`,
    innocent: `<svg ${s}>
      <circle cx="20" cy="20" r="13" fill="#E7F4EC" stroke="#1E1E22" stroke-width="2.1"/>
      <path d="M13 20.5 L18 25.5 L27.5 15" stroke="#3B7A57" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    abstain: `<svg ${s}>
      <circle cx="20" cy="20" r="13" fill="#FFCD28" fill-opacity="0.45" stroke="#1E1E22" stroke-width="2.1"/>
      <path d="M13 20 H27" stroke="#1E1E22" stroke-width="3" stroke-linecap="round"/>
    </svg>`,
    star: `<svg ${s}>
      <path d="M10 28 L17 15 L25 21 L31 10" stroke="#1E1E22" stroke-width="1.8" stroke-dasharray="3 2.5"/>
      <circle cx="10" cy="28" r="3" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.8"/>
      <circle cx="17" cy="15" r="3.5" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.8"/>
      <circle cx="25" cy="21" r="2.8" fill="#FBFAF6" stroke="#1E1E22" stroke-width="1.8"/>
      <circle cx="31" cy="10" r="3.8" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.8"/>
    </svg>`,
    hourglass: `<svg ${s}>
      <path d="M11 8 H29 M11 32 H29" stroke="#1E1E22" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M13 8 C13 15 20 18.5 20 20 C20 21.5 13 25 13 32 H27 C27 25 20 21.5 20 20 C20 18.5 27 15 27 8 Z" fill="#FBFAF6" stroke="#1E1E22" stroke-width="2" stroke-linejoin="round"/>
      <path d="M16 12 H24 L20 17 Z M15 30 H25 L20 24 Z" fill="#FFCD28"/>
    </svg>`,
    time_flaw: `<svg ${s}>
      <circle cx="20" cy="20" r="12.5" fill="#E6F1FA" stroke="#1E1E22" stroke-width="2"/>
      <path d="M20 12 V20 L26 23" stroke="#1E1E22" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M9 11 L31 29" stroke="#FFCD28" stroke-width="4" stroke-linecap="round" opacity="0.75"/>
      <path d="M9 11 L31 29" stroke="#C84B31" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,
    halohands: `<svg ${s}>
      <ellipse cx="20" cy="11" rx="9" ry="3.2" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.9"/>
      <path d="M11 22 C11 28 15 32 20 32 C25 32 29 28 29 22" fill="#D6D6DC" stroke="#1E1E22" stroke-width="2.1"/>
      <path d="M11 22 L8 15 L14 19 M29 22 L32 15 L26 19" fill="#FCEAE6" stroke="#1E1E22" stroke-width="1.9" stroke-linejoin="round"/>
    </svg>`,
    invincible: `<svg ${s}>
      <path d="M20 6 L32 11 V21 C32 28.5 26.5 32.5 20 35 C13.5 32.5 8 28.5 8 21 V11 L20 6 Z" fill="#FFCD28" stroke="#1E1E22" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M20 12 L22.2 17.8 L28 20 L22.2 22.2 L20 28 L17.8 22.2 L12 20 L17.8 17.8 Z" fill="#FBFAF6" stroke="#1E1E22" stroke-width="1.7" stroke-linejoin="round"/>
    </svg>`,
    dream: `<svg ${s}>
      <path d="M10 26 C7 26 6 22 8.5 20 C8 15.5 12 12 16.8 13 C19.2 9.5 25.5 9.8 27.5 14 C31.5 14.5 33.5 18 32 21.8 C33.5 24.8 31 27.5 27.5 27.5 H11.5 C10.8 27.5 10.3 26.8 10 26 Z" fill="#EFEBF7" stroke="#1E1E22" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M14 21 C15.2 22.5 17 22.5 18.2 21 M22 21 C23.2 22.5 25 22.5 26.2 21" stroke="#1E1E22" stroke-width="1.9" stroke-linecap="round"/>
      <path d="M26 7 H31 L26 12 H31" stroke="#FFCD28" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M26 7 H31 L26 12 H31" stroke="#1E1E22" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    dream_hide: `<svg ${s}>
      <rect x="8" y="13" width="24" height="19" rx="4" fill="#EFEBF7" stroke="#1E1E22" stroke-width="2.1"/>
      <path d="M8 20 H32" stroke="#1E1E22" stroke-width="1.8" stroke-dasharray="3 2"/>
      <circle cx="15.5" cy="17" r="2.2" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.5"/>
      <circle cx="24.5" cy="17" r="2.2" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.5"/>
      <text x="17" y="30" font-size="11" font-weight="700" fill="#1E1E22">?</text>
    </svg>`,
    dream_wake: `<svg ${s}>
      <circle cx="20" cy="21" r="10.5" fill="#FFCD28" stroke="#1E1E22" stroke-width="2.1"/>
      <path d="M20 6 V9 M9 10 L11.5 12.5 M31 10 L28.5 12.5" stroke="#1E1E22" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M13 21 C15.5 17 24.5 17 27 21 C24.5 25 15.5 25 13 21 Z" fill="#FBFAF6" stroke="#1E1E22" stroke-width="1.8"/>
      <circle cx="20" cy="21" r="2.4" fill="#C84B31"/>
    </svg>`,
    dream_big_heal: `<svg ${s}>
      <path d="M20 33.5 C11.5 27 7.5 22 7.5 16 C7.5 11.5 11 8.5 15 8.5 C17.5 8.5 19.2 10 20 11.8 C20.8 10 22.5 8.5 25 8.5 C29 8.5 32.5 11.5 32.5 16 C32.5 22 28.5 27 20 33.5 Z" fill="#FFCD28" fill-opacity="0.65" stroke="#1E1E22" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M20 14 V25 M14.5 19.5 H25.5" stroke="#3B7A57" stroke-width="3.2" stroke-linecap="round"/>
    </svg>`,
    dream_nuke: `<svg ${s}>
      <path d="M10 18 C10 11 14.5 7 20 7 C25.5 7 30 11 30 18 C30 21 26.5 22 23.5 22 H16.5 C13.5 22 10 21 10 18 Z" fill="#FCEAE6" stroke="#1E1E22" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M16.5 22 L15 32 H25 L23.5 22" fill="#EBF5E6" stroke="#1E1E22" stroke-width="2" stroke-linejoin="round"/>
      <path d="M10 32 H30" stroke="#1E1E22" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="20" cy="14" r="3" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.5"/>
    </svg>`,
    dream_sleep: `<svg ${s}>
      <circle cx="20" cy="20" r="12" fill="#EFEBF7" stroke="#1E1E22" stroke-width="2.1"/>
      <path d="M20 20 C20 16.5 24 16.5 24 20 C24 24.5 16 25 15 20 C14 14 23 12 26.5 16" stroke="#5A467A" stroke-width="2.2" stroke-linecap="round" fill="none"/>
      <path d="M27 7 H33 L27 13 H33" stroke="#1E1E22" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    otherworld: `<svg ${s}>
      <path d="M20 6 L33 20 L20 34 L7 20 Z" fill="#EFEBF7" stroke="#1E1E22" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M12 20 C15 15 25 15 28 20 C25 25 15 25 12 20 Z" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.9" stroke-linejoin="round"/>
      <ellipse cx="20" cy="20" rx="2.2" ry="4.2" fill="#1E1E22"/>
      <path d="M8 9 L12 13 M32 9 L28 13 M8 31 L12 27 M32 31 L28 27" stroke="#5A467A" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
    pollution_spread: `<svg ${s}>
      <circle cx="20" cy="21" r="11" fill="#EBF5E6" stroke="#1E1E22" stroke-width="2.1"/>
      <circle cx="15" cy="18" r="2.8" fill="#5A467A" stroke="#1E1E22" stroke-width="1.5"/>
      <circle cx="25" cy="18" r="2.4" fill="#4E7A3B" stroke="#1E1E22" stroke-width="1.5"/>
      <circle cx="20" cy="25" r="3" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.5"/>
      <path d="M20 6 V10 M11 9 L14 12 M29 9 L26 12" stroke="#4E7A3B" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`,
    end_is_near: `<svg ${s}>
      <circle cx="20" cy="20" r="12.5" fill="#FCEAE6" stroke="#1E1E22" stroke-width="2.1"/>
      <path d="M20 9 L17 20 L23 20 L19 31" stroke="#FFCD28" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M20 9 L17 20 L23 20 L19 31" stroke="#C84B31" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M10 13 L14 16 M30 27 L26 24" stroke="#1E1E22" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
    finance: `<svg ${s}>
      <circle cx="20" cy="20" r="13" fill="#FFCD28" fill-opacity="0.78" stroke="#1E1E22" stroke-width="2.1"/>
      <circle cx="20" cy="20" r="9.5" fill="#FFFDF4" stroke="#1E1E22" stroke-width="1.5" stroke-dasharray="3 2"/>
      <path d="M20 11 V29 M23.5 14.5 C23.5 13 21.8 12.2 20 12.2 C18 12.2 16.6 13.2 16.6 14.8 C16.6 16.5 18 17.2 20 17.8 C22 18.4 23.6 19.2 23.6 21.2 C23.6 23 22 24.2 19.8 24.2 C17.8 24.2 16.4 23.2 16.2 21.6" stroke="#1E1E22" stroke-width="2.1" stroke-linecap="round"/>
    </svg>`,
    magic: `<svg ${s}>
      <path d="M12 24 L14.5 10 H25.5 L28 24 Z" fill="#2D2B36" stroke="#1E1E22" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M13 20 H27" stroke="#FFCD28" stroke-width="3.6"/>
      <ellipse cx="20" cy="25" rx="13.5" ry="3.5" fill="#D6D6DC" stroke="#1E1E22" stroke-width="2"/>
      <path d="M9 12 L10.5 14.5 L13 15.5 L10.5 16.5 L9 19 L7.5 16.5 L5 15.5 L7.5 14.5 Z" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.1"/>
      <circle cx="31.5" cy="12" r="2.2" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.3"/>
    </svg>`,
    cards: `<svg ${s}>
      <rect x="8" y="10" width="15" height="21" rx="2.5" transform="rotate(-8 8 10)" fill="#D6D6DC" stroke="#1E1E22" stroke-width="2"/>
      <rect x="16" y="9" width="15" height="21" rx="2.5" transform="rotate(6 16 9)" fill="#FFCD28" stroke="#1E1E22" stroke-width="2"/>
      <text x="20" y="24" font-size="11" font-weight="700" fill="#1E1E22">?</text>
    </svg>`,
    eye: `<svg ${s}>
      <path d="M5 20 C9.5 12 14.5 10 20 10 C25.5 10 30.5 12 35 20 C30.5 28 25.5 30 20 30 C14.5 30 9.5 28 5 20 Z" fill="#FBFAF6" stroke="#1E1E22" stroke-width="2.1"/>
      <circle cx="20" cy="20" r="5" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.9"/>
      <circle cx="20" cy="20" r="1.9" fill="#1E1E22"/>
    </svg>`,
    playerLeft: `<svg width="${size}" height="${size}" viewBox="0 0 64 56" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="22" cy="18" r="11" fill="#E5E5EA" stroke="#1E1E22" stroke-width="2.3"/>
      <circle cx="25" cy="17" r="1.5" fill="#1E1E22"/><circle cx="29" cy="17" r="1.5" fill="#1E1E22"/>
      <path d="M8 48 C10 35 16 32 23 32 C30 32 35 36 37 47" stroke="#1E1E22" stroke-width="2.3" stroke-linecap="round"/>
      <rect x="36" y="25" width="13" height="19" rx="3" fill="#FBFAF6" stroke="#1E1E22" stroke-width="2"/>
      <rect x="42" y="27" width="13" height="19" rx="3" fill="#FFCD28" stroke="#1E1E22" stroke-width="2"/>
    </svg>`,
    playerRight: `<svg width="${size}" height="${size}" viewBox="0 0 64 56" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="42" cy="18" r="11" fill="#E5E5EA" stroke="#1E1E22" stroke-width="2.3"/>
      <circle cx="35" cy="17" r="1.5" fill="#1E1E22"/><circle cx="39" cy="17" r="1.5" fill="#1E1E22"/>
      <path d="M56 48 C54 35 48 32 41 32 C34 32 29 36 27 47" stroke="#1E1E22" stroke-width="2.3" stroke-linecap="round"/>
      <rect x="15" y="25" width="13" height="19" rx="3" fill="#FBFAF6" stroke="#1E1E22" stroke-width="2"/>
      <rect x="9" y="27" width="13" height="19" rx="3" fill="#FFCD28" stroke="#1E1E22" stroke-width="2"/>
    </svg>`,
  };
  return icons[name] || icons.cards;
}


// ===== src/ui/app.js =====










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

})();
