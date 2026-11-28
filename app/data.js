// Hearth — household budget data and storage.
// This file owns the numbers: the sample household, the category list, the
// monthly budgets, the savings goals, and saving/loading the household's own
// edits in localStorage. It touches no DOM, so it is easy to test on its own.

export const STORAGE_KEY = 'hearth-budget-v1';

export const EXPENSE_CATEGORIES = [
  'Housing',
  'Groceries',
  'Utilities',
  'Transport',
  'Dining',
  'Entertainment',
  'Health',
  'Shopping',
  'Household',
  'Other',
];

export const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Interest', 'Other income'];

// A bar colour per expense category, used by the charts in views.js.
export const CATEGORY_COLORS = {
  Housing: '#2f6fb2',
  Groceries: '#2e9e5b',
  Utilities: '#e8a13a',
  Transport: '#7c5cd6',
  Dining: '#d95d6e',
  Entertainment: '#3aa7a3',
  Health: '#c25e9e',
  Shopping: '#5b7fa6',
  Household: '#8a6d3b',
  Other: '#8a8f98',
};

// What the household plans to spend per category each month.
export const DEFAULT_BUDGETS = {
  Housing: 1500,
  Groceries: 550,
  Utilities: 230,
  Transport: 180,
  Dining: 170,
  Entertainment: 100,
  Health: 80,
  Shopping: 200,
  Household: 90,
  Other: 60,
};

// What the household is saving towards. `saved` grows with the "Add savings"
// control on the Dashboard; the targets are the household's own goals.
export const DEFAULT_GOALS = [
  { id: 'emergency', name: 'Emergency fund', target: 6000, saved: 4250, note: 'Six months of rent and bills, for a rainy day.' },
  { id: 'vacation', name: 'Family vacation', target: 2000, saved: 1200, note: 'A week at the coast next summer — train, hotel and ice cream.' },
];

// Bills that repeat every month, due in December 2026. Each one matches a
// bill the household already paid in November, so the amounts are real.
export const UPCOMING_BILLS = [
  { name: 'Rent', due: 'Dec 1', amount: 1450, note: 'Paid on the 1st every month' },
  { name: 'Metro pass', due: 'Dec 1', amount: 88, note: 'Monthly pass, renews on the 1st' },
  { name: 'Internet', due: 'Dec 3', amount: 65, note: 'Same as the November bill' },
  { name: 'Electricity', due: 'Dec 5', amount: 96.2, note: 'November bill was $96.20' },
];

// Realistic sample data for the Alvarez household (two adults, one child, a
// cat): November 2026 in full, plus October 2026 so the Insights page can
// compare one month against the last. Amounts are in US dollars.
export const SAMPLE_TRANSACTIONS = [
  // --- October 2026 ---
  { id: 101, type: 'inc', amount: 4200, cat: 'Salary', date: '2026-10-01', note: 'October pay' },
  { id: 102, type: 'exp', amount: 1450, cat: 'Housing', date: '2026-10-01', note: 'Rent' },
  { id: 103, type: 'exp', amount: 61.4, cat: 'Groceries', date: '2026-10-03', note: 'Weekly shop at GreenMart' },
  { id: 104, type: 'exp', amount: 88, cat: 'Transport', date: '2026-10-01', note: 'Metro pass' },
  { id: 105, type: 'exp', amount: 64, cat: 'Utilities', date: '2026-10-04', note: 'Internet' },
  { id: 106, type: 'inc', amount: 320, cat: 'Freelance', date: '2026-10-09', note: 'Weekend design work' },
  { id: 107, type: 'exp', amount: 154.8, cat: 'Groceries', date: '2026-10-10', note: 'Weekly shop, stocked the pantry' },
  { id: 108, type: 'exp', amount: 92.3, cat: 'Utilities', date: '2026-10-12', note: 'Electricity' },
  { id: 109, type: 'exp', amount: 48.6, cat: 'Dining', date: '2026-10-14', note: 'Dinner out for Mia’s birthday' },
  { id: 110, type: 'exp', amount: 41, cat: 'Health', date: '2026-10-16', note: 'Pharmacy' },
  { id: 111, type: 'exp', amount: 96.4, cat: 'Shopping', date: '2026-10-18', note: 'School shoes for Mia' },
  { id: 112, type: 'exp', amount: 245.1, cat: 'Groceries', date: '2026-10-24', note: 'Big shop before the school holiday' },
  { id: 113, type: 'exp', amount: 44.5, cat: 'Transport', date: '2026-10-21', note: 'Fuel' },
  { id: 114, type: 'exp', amount: 115.6, cat: 'Dining', date: '2026-10-25', note: 'Takeaway and a family lunch' },
  { id: 115, type: 'exp', amount: 58, cat: 'Entertainment', date: '2026-10-26', note: 'Cinema tickets' },
  { id: 116, type: 'exp', amount: 52, cat: 'Household', date: '2026-10-27', note: 'Cleaning supplies and bulbs' },
  { id: 117, type: 'exp', amount: 42.1, cat: 'Utilities', date: '2026-10-29', note: 'Water' },
  // --- November 2026 ---
  { id: 201, type: 'inc', amount: 4200, cat: 'Salary', date: '2026-11-01', note: 'November pay' },
  { id: 202, type: 'exp', amount: 1450, cat: 'Housing', date: '2026-11-01', note: 'Rent' },
  { id: 203, type: 'exp', amount: 88, cat: 'Transport', date: '2026-11-01', note: 'Metro pass' },
  { id: 204, type: 'exp', amount: 86.4, cat: 'Groceries', date: '2026-11-02', note: 'Weekly shop at GreenMart' },
  { id: 205, type: 'exp', amount: 65, cat: 'Utilities', date: '2026-11-03', note: 'Internet' },
  { id: 206, type: 'exp', amount: 96.2, cat: 'Utilities', date: '2026-11-05', note: 'Electricity' },
  { id: 207, type: 'exp', amount: 15.99, cat: 'Entertainment', date: '2026-11-06', note: 'Streaming subscription' },
  { id: 208, type: 'exp', amount: 42.8, cat: 'Dining', date: '2026-11-07', note: 'Lunch with friends' },
  { id: 209, type: 'exp', amount: 112.75, cat: 'Groceries', date: '2026-11-09', note: 'Weekly shop' },
  { id: 210, type: 'exp', amount: 42.5, cat: 'Utilities', date: '2026-11-10', note: 'Water' },
  { id: 211, type: 'exp', amount: 28.4, cat: 'Health', date: '2026-11-11', note: 'Pharmacy' },
  { id: 212, type: 'inc', amount: 480, cat: 'Freelance', date: '2026-11-12', note: 'Weekend design work' },
  { id: 213, type: 'exp', amount: 45.6, cat: 'Transport', date: '2026-11-14', note: 'Fuel' },
  { id: 214, type: 'exp', amount: 58.3, cat: 'Dining', date: '2026-11-15', note: 'Family dinner out' },
  { id: 215, type: 'exp', amount: 94.2, cat: 'Groceries', date: '2026-11-16', note: 'Weekly shop' },
  { id: 216, type: 'exp', amount: 46.2, cat: 'Household', date: '2026-11-17', note: 'Cleaning supplies' },
  { id: 217, type: 'exp', amount: 189.99, cat: 'Shopping', date: '2026-11-18', note: 'Winter coats for the family' },
  { id: 218, type: 'exp', amount: 34.5, cat: 'Entertainment', date: '2026-11-20', note: 'Movie night' },
  { id: 219, type: 'exp', amount: 23.4, cat: 'Transport', date: '2026-11-21', note: 'Rideshare home late' },
  { id: 220, type: 'exp', amount: 36.9, cat: 'Dining', date: '2026-11-22', note: 'Takeaway pizza night' },
  { id: 221, type: 'exp', amount: 128.6, cat: 'Groceries', date: '2026-11-23', note: 'Weekly shop, Thanksgiving food' },
  { id: 222, type: 'exp', amount: 38.9, cat: 'Household', date: '2026-11-24', note: 'Cat food and litter' },
  { id: 223, type: 'exp', amount: 22, cat: 'Entertainment', date: '2026-11-25', note: 'A book for Mia' },
  { id: 224, type: 'exp', amount: 35, cat: 'Health', date: '2026-11-26', note: 'Gym membership' },
  { id: 225, type: 'exp', amount: 25, cat: 'Other', date: '2026-11-27', note: 'Birthday gift for Grandma' },
  { id: 226, type: 'inc', amount: 140, cat: 'Interest', date: '2026-11-28', note: 'Savings interest' },
  { id: 227, type: 'exp', amount: 71.3, cat: 'Groceries', date: '2026-11-28', note: 'Weekend top-up shop' },
];

// A fresh copy of the sample household, so "Reset to sample data" can rebuild it.
export function sampleState() {
  return {
    items: SAMPLE_TRANSACTIONS.map((t) => ({ ...t })),
    budgets: { ...DEFAULT_BUDGETS },
    goals: DEFAULT_GOALS.map((g) => ({ ...g })),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return sampleState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.items)) return sampleState();
    return {
      items: parsed.items,
      budgets: { ...DEFAULT_BUDGETS, ...(parsed.budgets || {}) },
      goals: Array.isArray(parsed.goals) && parsed.goals.length ? parsed.goals : DEFAULT_GOALS.map((g) => ({ ...g })),
    };
  } catch {
    return sampleState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// --- Small pure helpers the views use -------------------------------------

export function monthKey(dateString) {
  return dateString.slice(0, 7);
}

export function monthLabel(key) {
  const [year, month] = key.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function money(amount) {
  return '$' + Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function moneyShort(amount) {
  return '$' + Math.round(Number(amount)).toLocaleString('en-US');
}

export function transactionsInMonth(state, key) {
  return state.items.filter((t) => monthKey(t.date) === key);
}

export function totalsForMonth(state, key) {
  let income = 0;
  let spending = 0;
  for (const t of transactionsInMonth(state, key)) {
    if (t.type === 'inc') income += t.amount;
    else spending += t.amount;
  }
  return { income, spending, balance: income - spending };
}

export function spendingByCategory(state, key) {
  const byCat = {};
  for (const t of transactionsInMonth(state, key)) {
    if (t.type !== 'exp') continue;
    byCat[t.cat] = (byCat[t.cat] || 0) + t.amount;
  }
  return Object.entries(byCat)
    .map(([cat, amount]) => ({ cat, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function monthKeys(state) {
  const keys = new Set(state.items.map((t) => monthKey(t.date)));
  return [...keys].sort().reverse();
}

// Spending per calendar week of a month: week 1 is days 1-7, week 2 days 8-14,
// week 3 days 15-21, week 4 the rest. Used by the Insights weekly chart.
export function weeklySpending(state, key) {
  const weeks = [
    { label: 'Week 1 · Nov 1–7', amount: 0 },
    { label: 'Week 2 · Nov 8–14', amount: 0 },
    { label: 'Week 3 · Nov 15–21', amount: 0 },
    { label: 'Week 4 · Nov 22–30', amount: 0 },
  ];
  for (const t of transactionsInMonth(state, key)) {
    if (t.type !== 'exp') continue;
    const day = Number(t.date.slice(8, 10));
    weeks[Math.min(3, Math.floor((day - 1) / 7))].amount += t.amount;
  }
  return weeks;
}

// The Transactions page filters: free-text search over the note and the
// category, plus a category dropdown. Both are case-insensitive.
export function filteredTransactions(state, key, search, cat) {
  const needle = (search || '').trim().toLowerCase();
  return transactionsInMonth(state, key)
    .filter((t) => (cat === 'All' || !cat ? true : t.cat === cat))
    .filter((t) => !needle || t.cat.toLowerCase().includes(needle) || (t.note || '').toLowerCase().includes(needle))
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
}

export function previousMonthKey(key) {
  const [year, month] = key.split('-').map(Number);
  const d = new Date(year, month - 2, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
