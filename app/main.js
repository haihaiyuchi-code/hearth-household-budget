// Hearth — wiring. Renders the page for the current hash route, then wires up
// that page's controls: the add-transaction form, delete buttons, the month
// picker, budget editing, savings, export and reset. All state lives in
// data.js and is saved to localStorage on every change.
//
//   #/                Dashboard
//   #/transactions    Transactions
//   #/budgets         Budgets
//   #/insights        Insights
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  filteredTransactions,
  loadState,
  money,
  monthKeys,
  monthLabel,
  sampleState,
  saveState,
  todayISO,
} from './data.js';
import { budgetsPage, dashboard, insightsPage, notFoundPage, transactionRow, transactionsPage } from './views.js';

const app = document.getElementById('app');
const state = loadState();
let currentType = 'exp';
let currentMonth = '2026-11';
let txnSearch = '';
let txnCat = 'All';

function currentRoute() {
  const hash = location.hash || '#/';
  if (hash === '#/' || hash === '#') return 'dashboard';
  if (hash.startsWith('#/transactions')) return 'transactions';
  if (hash.startsWith('#/budgets')) return 'budgets';
  if (hash.startsWith('#/insights')) return 'insights';
  return 'missing';
}

function fillCategorySelect() {
  const select = document.getElementById('category');
  if (!select) return;
  const list = currentType === 'exp' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  select.innerHTML = list.map((c) => `<option>${c}</option>`).join('');
}

function setType(type) {
  currentType = type;
  const expBtn = document.getElementById('type-exp');
  const incBtn = document.getElementById('type-inc');
  if (expBtn) expBtn.className = `type-btn${type === 'exp' ? ' on-exp' : ''}`;
  if (incBtn) incBtn.className = `type-btn${type === 'inc' ? ' on-inc' : ''}`;
  fillCategorySelect();
}

function wireAddForm() {
  const form = document.getElementById('add-form');
  if (!form) return;
  fillCategorySelect();
  const dateInput = document.getElementById('date');
  if (dateInput && !dateInput.value) dateInput.value = todayISO();
  document.getElementById('type-exp').addEventListener('click', () => setType('exp'));
  document.getElementById('type-inc').addEventListener('click', () => setType('inc'));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const amount = parseFloat(document.getElementById('amount').value);
    if (!amount || amount <= 0) {
      alert('Please enter an amount above $0.');
      return;
    }
    const date = document.getElementById('date').value;
    if (!date) {
      alert('Please pick a date.');
      return;
    }
    state.items.push({
      id: Date.now(),
      type: currentType,
      amount: Math.round(amount * 100) / 100,
      cat: document.getElementById('category').value,
      date,
      note: document.getElementById('note').value.trim(),
    });
    currentMonth = date.slice(0, 7);
    saveState(state);
    render();
  });
}

function wireDeletes() {
  app.querySelectorAll('[data-delete]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!confirm('Delete this entry?')) return;
      const id = Number(button.getAttribute('data-delete'));
      state.items = state.items.filter((t) => t.id !== id);
      saveState(state);
      render();
    });
  });
}

function wireMonthSelect() {
  const select = document.getElementById('month-select');
  if (!select) return;
  select.addEventListener('change', () => {
    currentMonth = select.value;
    render();
  });
}

function wireBudgets() {
  const saveButton = document.getElementById('save-budgets');
  if (!saveButton) return;
  saveButton.addEventListener('click', () => {
    let changed = false;
    app.querySelectorAll('[data-budget-cat]').forEach((input) => {
      const value = parseFloat(input.value);
      if (!Number.isNaN(value) && value >= 0) {
        state.budgets[input.getAttribute('data-budget-cat')] = Math.round(value);
        changed = true;
      }
    });
    if (changed) {
      saveState(state);
      render();
      alert('Budgets saved.');
    }
  });
}

function wireSavings() {
  app.querySelectorAll('.savings-form').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const amount = parseFloat(form.querySelector('.savings-amount').value);
      if (!amount || amount <= 0) {
        alert('Please enter an amount above $0.');
        return;
      }
      const goal = state.goals.find((g) => g.id === form.getAttribute('data-goal'));
      if (!goal) return;
      goal.saved = Math.round((goal.saved + amount) * 100) / 100;
      saveState(state);
      render();
    });
  });
}

// Transactions filters: search text and category dropdown. They update only
// the list and the count, so typing never loses focus to a full re-render.
function updateTxnList() {
  const list = document.getElementById('txn-list');
  const count = document.getElementById('txn-count');
  if (!list) return;
  const items = filteredTransactions(state, currentMonth, txnSearch, txnCat);
  list.innerHTML = items.map(transactionRow).join('') || '<li class="empty">Nothing matches this filter yet.</li>';
  if (count) {
    count.textContent = `${items.length} ${items.length === 1 ? 'entry' : 'entries'} in ${monthLabel(currentMonth)}${txnSearch || txnCat !== 'All' ? ' matching the filter' : ''}.`;
  }
  wireDeletes();
}

function wireTxnFilters() {
  const search = document.getElementById('txn-search');
  const cat = document.getElementById('txn-cat-filter');
  if (search) {
    search.addEventListener('input', () => {
      txnSearch = search.value;
      updateTxnList();
    });
  }
  if (cat) {
    cat.addEventListener('change', () => {
      txnCat = cat.value;
      updateTxnList();
    });
  }
}

function render() {
  window.__shotReady = false;
  const route = currentRoute();
  const months = monthKeys(state);
  if (!months.includes(currentMonth)) currentMonth = months[0] || '2026-11';

  if (route === 'dashboard') {
    document.title = 'Hearth — Household Budget';
    app.innerHTML = dashboard(state, currentMonth);
  } else if (route === 'transactions') {
    document.title = 'Transactions | Hearth — Household Budget';
    app.innerHTML = transactionsPage(state, currentMonth, months, txnSearch, txnCat);
  } else if (route === 'budgets') {
    document.title = 'Budgets | Hearth — Household Budget';
    app.innerHTML = budgetsPage(state, currentMonth);
  } else if (route === 'insights') {
    document.title = 'Insights | Hearth — Household Budget';
    app.innerHTML = insightsPage(state, currentMonth);
  } else {
    document.title = 'Not found | Hearth — Household Budget';
    app.innerHTML = notFoundPage();
  }

  // The nav highlight follows the route.
  document.querySelectorAll('nav a').forEach((link) => {
    const href = link.getAttribute('href');
    const isCurrent =
      (route === 'dashboard' && href === '#/') ||
      (route === 'transactions' && href === '#/transactions') ||
      (route === 'budgets' && href === '#/budgets') ||
      (route === 'insights' && href === '#/insights');
    if (isCurrent) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });

  wireAddForm();
  wireDeletes();
  wireMonthSelect();
  wireTxnFilters();
  wireBudgets();
  wireSavings();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

// Footer tools: export a JSON backup, and reset to the sample household.
document.getElementById('export-btn').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'hearth-budget-backup.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});

document.getElementById('reset-btn').addEventListener('click', () => {
  if (!confirm('Reset everything to the sample household data? Your edits will be lost.')) return;
  const fresh = sampleState();
  state.items = fresh.items;
  state.budgets = fresh.budgets;
  state.goals = fresh.goals;
  saveState(state);
  render();
});

window.addEventListener('hashchange', render);
render();
