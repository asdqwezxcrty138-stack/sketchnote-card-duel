// 《特性：金融一》v1.1 (v2.6 定案基準) Financial Market, Pre-R1, & Round-End Steps A-G Engine

import { FINANCE_BONDS, FINANCE_CDS } from '../data/cards.js';
import { cleanNum, fmtNum, genUid, reducePermanentMaxHp } from './state.js';

export function getFinanceTotalLoanPrincipal(player) {
  if (!player?.finance?.loans) return 0;
  return cleanNum(player.finance.loans.reduce((s, l) => s + l.principal, 0));
}

export function getFinanceWorkDR(player) {
  if (!player || player.trait !== 'finance' || !player.finance) return 0;
  return cleanNum(Math.min(0.45, 0.016 * (player.finance.utility || 0)));
}

export function getFinanceLeisureAtkBonus(player) {
  if (!player || player.trait !== 'finance' || !player.finance) return 0;
  return cleanNum(Math.min(1.7, 0.045 * (player.finance.utility || 0)));
}

export function getFinanceFireTrueDmg(player) {
  if (!player || player.trait !== 'finance' || !player.finance?.fireActive) return 0;
  return cleanNum(Math.min(10, 0.18 * (player.finance.utility || 0)));
}

export function computeFinanceUtilityPreview(player, consumptionC) {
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
export function runFinanceAutoStepsABC(match, pid, logs = []) {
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
export function applyFinanceOperation(match, pid, op) {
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
export function settleFinanceRoundCommit(match, pid, consumptionAmount, logs = []) {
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
