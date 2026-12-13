// "Nega shunday bo'ldi?" — haftalik foyda o'zgarishini sabablarga ajratadi,
// va o'yin oxirida baho hamda saboqlarni hisoblaydi. Hammasi deterministik (AI'siz).

import { SOMSA as B } from '../data/somsa.js';
import { MISSIONS } from '../data/progress.js';

const MIN_IMPACT = 150000;
const netUnit = (r) => r.decision.price * (1 - B.taxRate) - r.unitCost;

// [{ key, vars, impact? }]: birinchisi — sarlavha, keyin eng katta 3 sabab, keyin maslahatlar
export function explainWeek(r, p) {
  const out = [];
  if (p) {
    out.push({ key: r.profit >= p.profit ? 'whyUp' : 'whyDown', vars: { from: p.profit, to: r.profit } });
    const drivers = [
      { key: r.sold >= p.sold ? 'whyVolumeUp' : 'whyVolumeDown', vars: { n: Math.abs(r.sold - p.sold) }, impact: (r.sold - p.sold) * netUnit(p) },
      { key: 'whyPrice', vars: { from: p.decision.price, to: r.decision.price }, impact: (r.decision.price - p.decision.price) * (1 - B.taxRate) * r.sold },
      { key: r.unitCost >= p.unitCost ? 'whyCostUp' : 'whyCostDown', vars: { from: p.unitCost, to: r.unitCost }, impact: -(r.unitCost - p.unitCost) * r.sold },
      { key: 'whyWages', vars: {}, impact: -(r.wages - p.wages) },
      { key: 'whyMarketing', vars: {}, impact: -(r.marketing - p.marketing) },
      { key: 'whyEvent', vars: {}, impact: r.eventCash - p.eventCash },
      { key: 'whyStaff', vars: {}, impact: -(r.staffOneOff - p.staffOneOff) },
      { key: 'whyFixed', vars: {}, impact: -((r.rent + r.utilities) - (p.rent + p.utilities)) },
      { key: 'whyCommission', vars: {}, impact: -((r.commission || 0) - (p.commission || 0)) },
      { key: 'whyInterest', vars: {}, impact: -((r.interest || 0) - (p.interest || 0)) },
    ]
      .filter((d) => Math.abs(d.impact) >= MIN_IMPACT)
      .sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact))
      .slice(0, 3);
    out.push(...drivers);
  } else {
    out.push({ key: 'whyFirst', vars: { to: r.profit } });
  }

  // Maslahatlar (o'tgan haftaga bog'liq emas)
  const lost = r.demand - r.sold;
  if (r.demand > 0 && lost / r.demand > 0.05) out.push({ key: 'tipCapacity', vars: { n: lost, m: lost * netUnit(r) }, tip: true });
  else if (r.sold < 0.7 * r.capacity) out.push({ key: 'tipIdle', vars: { pct: Math.round((r.sold / r.capacity) * 100) }, tip: true });
  if (netUnit(r) < 1500) out.push({ key: 'tipMargin', vars: { m: Math.round(netUnit(r)) }, tip: true });
  if (r.principalPaid > 0) out.push({ key: 'tipCashFlow', vars: { profit: r.profit, cash: r.cashFlow, debt: r.principalPaid }, tip: true });
  return out;
}

// ---------- Yakuniy hisobot kartasi ----------
export function finalReport(game) {
  const h = game.history;
  const netWorth = game.cash - (game.loan?.balance ?? 0);
  const gain = netWorth - B.startCash;
  const stars = Object.keys(game.missionsDone || {}).length;
  const totalProfit = h.reduce((a, x) => a + x.profit, 0);

  let score = 0;
  let grade = 'F';
  if (game.status !== 'bankrupt') {
    score = Math.round(
      50 * Math.max(0, Math.min(1, gain / 100000000)) +
      20 * (game.reputation / 100) +
      30 * (stars / MISSIONS.length),
    );
    grade = score >= 75 ? 'A' : score >= 60 ? 'B' : score >= 45 ? 'C' : score >= 30 ? 'D' : 'F';
  }

  const sorted = [...h].sort((a, b) => b.profit - a.profit);
  const best = sorted[0] || null;
  const worst = sorted.at(-1) || null;

  // Saboqlar: avval kamchiliklar, keyin yaxshi tomonlar
  const lessons = [];
  const avg = (f) => (h.length ? h.reduce((a, x) => a + f(x), 0) / h.length : 0);
  const sellThrough = avg((x) => (x.demand ? x.sold / x.demand : 1));
  const margin = avg((x) => (x.price ?? B.ref.price) * (1 - B.taxRate) - (x.unitCost ?? 7000));
  const minMorale = Math.min(...h.map((x) => x.morale));
  if (game.status === 'bankrupt') lessons.push({ key: 'lessonBankrupt' });
  if (sellThrough < 0.92) lessons.push({ key: 'lessonCapacity', vars: { pct: Math.round((1 - sellThrough) * 100) } });
  if (game.reputation < 45) lessons.push({ key: 'lessonQuality' });
  if (margin < 2000) lessons.push({ key: 'lessonMargin', vars: { m: Math.round(margin) } });
  if (!Object.keys(game.upgrades || {}).length && netWorth > 50000000) lessons.push({ key: 'lessonInvest' });
  if (minMorale < 35) lessons.push({ key: 'lessonTeam' });
  if (game.loan) lessons.push({ key: 'lessonLoanOpen', vars: { m: Math.round(game.loan.balance) } });
  if (game.loansRepaid) lessons.push({ key: 'lessonLoanGood', good: true });
  if (sellThrough >= 0.95) lessons.push({ key: 'lessonServed', good: true });
  if (game.reputation >= 70) lessons.push({ key: 'lessonLoved', good: true });
  if (!lessons.some((l) => !l.good)) lessons.push({ key: 'lessonGreat', good: true });

  return {
    grade, score, netWorth, gain, totalProfit, stars, best, worst,
    lessons: [...lessons.filter((l) => !l.good).slice(0, 3), ...lessons.filter((l) => l.good).slice(0, 2)],
  };
}
