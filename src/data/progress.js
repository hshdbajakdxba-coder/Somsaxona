// Rivojlantirish (takomillashtirishlar) va missiyalar.
// Narxlar va ta'sirlar taxminiy — balansni shu yerda o'zgartiring.

const t = (uz, ru, en) => ({ uz, ru, en });

// effects (hammasi ixtiyoriy):
//   demandMult  — talab ko'paytiruvchisi
//   capMult     — ishlab chiqarish quvvati ko'paytiruvchisi
//   rentMonthly, wagesMonthly, utilitiesMonthly — qo'shimcha oylik xarajat (so'm)
//   repBonus    — obro' "maqsadi"ga qo'shiladi (obro' sekin shu tomonga siljiydi)
//   commission  — yetkazib berish orqali sotuvdan olinadigan ulush
//   tea         — { attach: mijozlarning qancha qismi choy oladi, price, cost }
export const UPGRADES = [
  {
    id: 'tea',
    icon: '🫖',
    cost: 4000000,
    unlock: { week: 1 },
    effects: { tea: { attach: 0.2, price: 2000, cost: 800 }, repBonus: 2 },
    name: t("Choy va ichimliklar", 'Чай и напитки', 'Tea and drinks'),
    desc: t(
      "Somsa olgan har beshinchi mijoz choy ham oladi. Kichik, lekin doimiy qo'shimcha daromad.",
      'Каждый пятый покупатель самсы берёт и чай. Небольшой, но стабильный доход.',
      'Every fifth somsa customer also buys tea. Small but steady extra income.',
    ),
  },
  {
    id: 'renovation',
    icon: '🪧',
    cost: 6000000,
    unlock: { week: 2 },
    effects: { demandMult: 1.05, repBonus: 8 },
    name: t("Ta'mir va yangi peshlavha", 'Ремонт и новая вывеска', 'Renovation and new sign'),
    desc: t(
      "Toza zal, yorqin peshlavha. Obro' asta-sekin ko'tariladi, yo'ldan o'tganlar ko'proq kiradi.",
      'Чистый зал, яркая вывеска. Репутация постепенно растёт, прохожие заходят чаще.',
      'A clean hall and a bright sign. Reputation climbs over time and more passers-by walk in.',
    ),
  },
  {
    id: 'delivery',
    icon: '🛵',
    cost: 3000000,
    unlock: { week: 3 },
    effects: { demandMult: 1.2, commission: 0.2, markup: 1.15 },
    name: t("Yetkazib berish (Yandex Eda)", 'Доставка (Яндекс Еда)', 'Delivery app'),
    desc: t(
      "Yangi mijozlar keladi, ilovadagi narx 15% yuqori. Lekin ilova har buyurtmadan 20% komissiya oladi — quvvat yetmasa foyda yo'q.",
      'Приходят новые клиенты, цена в приложении на 15% выше. Но приложение берёт 20% комиссии — без запаса мощности выгоды нет.',
      'New customers arrive and app prices are 15% higher, but the app takes a 20% commission — without spare capacity it does not pay.',
    ),
  },
  {
    id: 'tandir2',
    icon: '🔥',
    cost: 10000000,
    unlock: { week: 4 },
    effects: { capMult: 1.3, utilitiesMonthly: 500000 },
    name: t('Ikkinchi tandir', 'Второй тандыр', 'Second tandir'),
    desc: t(
      "Bir vaqtda ko'proq somsa pishadi, navbat qisqaradi. Gaz xarajati oshadi.",
      'Одновременно печётся больше самсы, очередь короче. Расход газа выше.',
      'More somsa bake at once and queues shrink. Gas costs go up.',
    ),
  },
  {
    id: 'branch',
    icon: '🏪',
    cost: 45000000,
    unlock: { week: 8, rep: 60, requires: 'tandir2' },
    effects: { demandMult: 1.65, capMult: 1.65, rentMonthly: 6500000, wagesMonthly: 15500000, utilitiesMonthly: 1800000 },
    name: t('Ikkinchi filial', 'Второй филиал', 'Second branch'),
    desc: t(
      "Boshqa mahallada yangi nuqta: o'z ijarasi va jamoasi bilan. Katta pul, katta xavf.",
      'Новая точка в другой махалле со своей арендой и командой. Большие деньги — большой риск.',
      'A new spot in another neighborhood with its own rent and team. Big money, big risk.',
    ),
  },
];

export const upgradeById = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));

// Sotib olingan takomillashtirishlarning umumiy ta'siri
export function upgradeEffects(owned = {}) {
  const out = { demandMult: 1, capMult: 1, rentMonthly: 0, wagesMonthly: 0, utilitiesMonthly: 0, repBonus: 0, commission: 0, deliveryMult: 1, markup: 1, tea: null };
  for (const id of Object.keys(owned || {})) {
    const e = upgradeById[id]?.effects;
    if (!e) continue;
    out.demandMult *= e.demandMult ?? 1;
    out.capMult *= e.capMult ?? 1;
    out.rentMonthly += e.rentMonthly ?? 0;
    out.wagesMonthly += e.wagesMonthly ?? 0;
    out.utilitiesMonthly += e.utilitiesMonthly ?? 0;
    out.repBonus += e.repBonus ?? 0;
    if (e.commission) { out.commission = e.commission; out.deliveryMult = e.demandMult ?? 1; out.markup = e.markup ?? 1; }
    if (e.tea) out.tea = e.tea;
  }
  return out;
}

// Nega sotib olib bo'lmaydi: null = mumkin
export function upgradeBlock(state, id) {
  const u = upgradeById[id];
  if (!u) return 'unknown';
  if (state.upgrades?.[id]) return 'owned';
  if (state.week < (u.unlock.week ?? 1)) return 'week';
  if (u.unlock.requires && !state.upgrades?.[u.unlock.requires]) return 'requires';
  if (u.unlock.rep && state.reputation < u.unlock.rep) return 'rep';
  if (state.cash < u.cost) return 'cash';
  return null;
}

export function buyUpgrade(state, id) {
  if (upgradeBlock(state, id)) return state;
  const u = upgradeById[id];
  return {
    ...state,
    cash: state.cash - u.cost,
    upgrades: { ...(state.upgrades || {}), [id]: state.week },
    purchases: [...(state.purchases || []), { id, week: state.week, cost: u.cost }],
  };
}

// ---------- Missiyalar ----------
// progress(state) -> [hozirgi, maqsad]; hozirgi >= maqsad bo'lsa bajarilgan.

const owned = (s) => Object.keys(s.upgrades || {}).length;
function profitStreak(s) {
  let n = 0;
  for (let i = s.history.length - 1; i >= 0 && s.history[i].profit > 0; i--) n++;
  return n;
}
const M = 1000000;
const worth = (s) => s.cash - (s.loan?.balance ?? 0);

export const MISSIONS = [
  { id: 'first_profit', title: t('Birinchi foyda', 'Первая прибыль', 'First profit'),
    hint: t("Bir haftani foyda bilan yoping", 'Закройте неделю с прибылью', 'Close a week in profit'),
    progress: (s) => [s.history.some((h) => h.profit > 0) ? 1 : 0, 1] },
  { id: 'no_queue', title: t('Navbatsiz hafta', 'Неделя без очередей', 'No-queue week'),
    hint: t("Kamida 97% mijozga somsa yetkazing", 'Обслужите не меньше 97% клиентов', 'Serve at least 97% of customers'),
    progress: (s) => [s.history.some((h) => h.demand > 0 && h.sold / h.demand >= 0.97) ? 1 : 0, 1] },
  { id: 'first_upgrade', title: t('Birinchi sarmoya', 'Первая инвестиция', 'First investment'),
    hint: t("Biror takomillashtirish sotib oling", 'Купите любое улучшение', 'Buy any upgrade'),
    progress: (s) => [Math.min(owned(s), 1), 1] },
  { id: 'streak3', title: t('Barqaror', 'Стабильность', 'Steady'),
    hint: t("3 hafta ketma-ket foyda", '3 недели подряд с прибылью', '3 profitable weeks in a row'),
    progress: (s) => [Math.min(profitStreak(s), 3), 3] },
  { id: 'rep65', title: t('Mahallada tanilgan', 'Известны в махалле', 'Known in the mahalla'),
    hint: t("Obro'ni 65 ga chiqaring", 'Поднимите репутацию до 65', 'Reach 65 reputation'),
    progress: (s) => [Math.round(s.reputation), 65] },
  { id: 'profit5', title: t('Katta hafta', 'Большая неделя', 'Big week'),
    hint: t("Bir haftada 5 mln foyda", '5 млн прибыли за неделю', '5M profit in one week'),
    progress: (s) => [Math.max(0, Math.max(0, ...s.history.map((h) => h.profit)) / M), 5] },
  { id: 'morale75', title: t('Baxtli jamoa', 'Довольная команда', 'Happy team'),
    hint: t("Ishchilar kayfiyati 75", 'Настрой команды 75', 'Staff morale at 75'),
    progress: (s) => [Math.round(s.morale), 75] },
  { id: 'cash60', title: t('Yostiq', 'Подушка', 'Safety cushion'),
    hint: t("Sof aktiv 60 mln (kassa minus qarz)", 'Чистые активы 60 млн (касса минус долг)', '60M net worth (cash minus debt)'),
    progress: (s) => [Math.max(0, worth(s) / M), 60] },
  { id: 'loan_paid', title: t('Qarzsiz', 'Без долгов', 'Debt-free'),
    hint: t("Kredit olib, uni to'liq yoping", 'Возьмите кредит и полностью погасите его', 'Take a loan and pay it off in full'),
    progress: (s) => [Math.min(s.loansRepaid || 0, 1), 1] },
  { id: 'three_upgrades', title: t('Rivojlanish', 'Развитие', 'Growing'),
    hint: t("3 ta takomillashtirish", '3 улучшения', 'Own 3 upgrades'),
    progress: (s) => [Math.min(owned(s), 3), 3] },
  { id: 'rep80', title: t('Eng mashhur somsaxona', 'Самая известная самсовая', 'Most famous somsa shop'),
    hint: t("Obro' 80", 'Репутация 80', 'Reach 80 reputation'),
    progress: (s) => [Math.round(s.reputation), 80] },
  { id: 'branch', title: t('Tarmoq', 'Сеть', 'Chain'),
    hint: t("Ikkinchi filialni oching", 'Откройте второй филиал', 'Open a second branch'),
    progress: (s) => [s.upgrades?.branch ? 1 : 0, 1] },
  { id: 'cash150', title: t('Somsa magnati', 'Самса-магнат', 'Somsa tycoon'),
    hint: t("Sof aktiv 150 mln", 'Чистые активы 150 млн', '150M net worth'),
    progress: (s) => [Math.max(0, worth(s) / M), 150] },
];

// Yangi bajarilgan missiyalarni belgilaydi
export function checkMissions(state) {
  const done = { ...(state.missionsDone || {}) };
  const newly = [];
  for (const m of MISSIONS) {
    if (done[m.id]) continue;
    const [cur, target] = m.progress(state);
    if (cur >= target) { done[m.id] = state.history.at(-1)?.week ?? state.week; newly.push(m.id); }
  }
  return { state: newly.length ? { ...state, missionsDone: done } : state, newly };
}

export const missionById = Object.fromEntries(MISSIONS.map((m) => [m.id, m]));
