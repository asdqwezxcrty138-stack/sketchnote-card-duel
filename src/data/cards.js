// Complete card, element, trait, constellation, combo, and preset deck definitions
// Strictly aligned with Base Rules v1.3 and all 9 Trait Rulebooks (月華/審判/星宿/時序/善惡/夢貘 v1.2, 異界/金融 v1.1, 魔術 v1.0)

export const ELEMENTS = {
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

export const SHIELD_ELEMENTS = ['fire', 'water', 'lightning', 'dark', 'wood', 'wind', 'ice', 'poison'];
export const CHRONOS_ATTACK_ELEMENTS = ['physical', 'fire', 'water', 'lightning', 'dark', 'wood', 'wind', 'ice', 'poison'];

export const TRAITS = {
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

export const FINANCE_CDS = [
  { id: 'cd_1', name: '1 輪定存', term: 1, returnRate: 1.12, netRate: 0.12 },
  { id: 'cd_2', name: '2 輪定存', term: 2, returnRate: 1.38, netRate: 0.38 },
  { id: 'cd_3', name: '3 輪定存', term: 3, returnRate: 1.72, netRate: 0.72 },
];

export const FINANCE_BONDS = [
  { id: 'bond_ig', name: '投資級債券', term: 2, couponRate: 0.22, defaultRate: 0.03, maxPerRound: 30 },
  { id: 'bond_hy', name: '高收益債券', term: 2, couponRate: 0.38, defaultRate: 0.1, maxPerRound: 30 },
  { id: 'bond_junk', name: '垃圾債券', term: 3, couponRate: 0.55, defaultRate: 0.15, maxPerRound: 30 },
];

export const CARDS = {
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

export const DREAM_SHOP_ITEMS = [
  { cardId: 'dream_hide', price: 8, maxPerRound: 1, refund50: 0, slot5Only: false, instant: true },
  { cardId: 'dream_nuke', price: 6, maxPerRound: 99, refund50: 3, slot5Only: false, instant: false },
  { cardId: 'dream_sleep', price: 5, maxPerRound: 99, refund50: 3, slot5Only: false, instant: false },
  { cardId: 'dream_big_heal', price: 4, maxPerRound: 99, refund50: 2, slot5Only: false, instant: false },
  { cardId: 'dream_wake', price: 2, maxPerRound: 1, refund50: 1, slot5Only: true, instant: false },
];

export const PALACES = {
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

export const ALL_MANSIONS = Object.values(PALACES).flatMap((p) =>
  p.mansions.map((m) => ({ ...m, palace: p.id }))
);

export const MANSION_BY_ID = Object.fromEntries(ALL_MANSIONS.map((m) => [m.id, m]));

// 12 Cross-Palace Combos (Table 4.2 of 星宿一 v1.1)
export const CROSS_PALACE_COMBOS = {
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

export const DEMONS = [
  { id: 'soul_hound', name: '噬魂犬', weight: 40, element: 'dark', dmg: 1, heal: 1, desc: '連協 1 暗傷並回 1 血' },
  { id: 'skeleton', name: '骷髏', weight: 40, element: 'dark', dmg: 2, heal: 0, desc: '連協 2 暗傷' },
  { id: 'demon_general', name: '魔將', weight: 10, element: 'neutral', dmg: 5, heal: 0, charge: true, desc: '蓄力→5 無屬性重擊循環' },
  { id: 'faceless_shadow', name: '無相影魔', weight: 5, element: 'dark', dmg: 2, heal: 0, tauntChance: 0.1, maxTaunts: 3, desc: '連協 2 暗傷，10% 嘲諷敵方下次攻擊（限3次）' },
  { id: 'bone_dragon', name: '焚世骨龍', weight: 5, element: 'dark', dmg: 2, heal: 0, selfDestructDmg: 20, desc: '連協 2 暗傷；致死時自爆反炸 20 並鎖 1 血至輪末' },
];

export const MOON_PHASES = {
  day: { id: 'day', name: '白晝', short: '晝', mult: 1.0, antiDodge: 0, charge: 0, pierceDark: false },
  new: { id: 'new', name: '新月', short: '新', mult: 1.1, antiDodge: 0.1, charge: 0, pierceDark: false },
  crescent: { id: 'crescent', name: '弦月', short: '弦', mult: 1.2, antiDodge: 0.2, charge: 1, pierceDark: false },
  full: { id: 'full', name: '滿月', short: '滿', mult: 1.6, antiDodge: 0.4, charge: 3, pierceDark: true },
};

// Well-balanced 60-card Preset Decks for each Trait
export const PRESET_DECKS = {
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

export function validateDeckCounts(traitId, counts) {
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
