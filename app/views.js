// Hearth — the pages. Every view is a function of the state in data.js that
// returns HTML; main.js puts it on screen and wires up its controls. Every
// value from the household is escaped before it reaches the page.

import {
  CATEGORY_COLORS,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  UPCOMING_BILLS,
  filteredTransactions,
  money,
  moneyShort,
  monthKey,
  monthLabel,
  previousMonthKey,
  spendingByCategory,
  totalsForMonth,
  weeklySpending,
} from './data.js';

export const escape = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function navLink(href, label, current) {
  return `<a href="${href}"${current ? ' aria-current="page"' : ''}>${label}</a>`;
}

// One horizontal bar: label left, amount right, a filled track under it.
export function barRow(label, amount, maxAmount, color, extra = '') {
  const pct = maxAmount > 0 ? Math.min(100, Math.round((amount / maxAmount) * 100)) : 0;
  return `<div class="bar-row">
  <div class="bar-head"><span>${escape(label)}</span><span>${money(amount)}${extra}</span></div>
  <div class="bar"><div style="width:${pct}%;background:${color}"></div></div>
</div>`;
}

export function transactionRow(t) {
  const sign = t.type === 'inc' ? '+' : '−';
  return `<li class="txn">
  <div><div class="txn-name">${escape(t.cat)}${t.note ? ` · ${escape(t.note)}` : ''}</div>
  <div class="txn-date">${escape(t.date)}</div></div>
  <div class="txn-right"><span class="txn-amount ${t.type}">${sign}${money(t.amount)}</span>
  <button class="delete" data-delete="${t.id}" type="button" title="Delete this entry">×</button></div>
</li>`;
}

// The "Add a transaction" form, shared by the Dashboard and Transactions pages.
export function addForm(state, selectedMonth) {
  return `<form id="add-form" class="add-form">
  <div class="type-switch">
    <button type="button" id="type-exp" class="type-btn on-exp">Spending</button>
    <button type="button" id="type-inc" class="type-btn">Income</button>
  </div>
  <div><label for="amount">Amount ($)</label>
  <input id="amount" name="amount" type="number" min="0.01" step="0.01" placeholder="e.g. 58.50" required></div>
  <div><label for="category">Category</label><select id="category" name="category"></select></div>
  <div><label for="date">Date</label><input id="date" name="date" type="date" value="${selectedMonth}-15" required></div>
  <div><label for="note">Note</label><input id="note" name="note" type="text" placeholder="e.g. Weekly shop" maxlength="60"></div>
  <button class="primary" type="submit">Add to the budget</button>
</form>`;
}

// One savings goal: progress bar, pace, and its own add-savings form.
// One savings goal: progress bar, pace, and its own add-savings form.
export function goalPanel(goal, totals) {
  const pct = Math.min(100, Math.round((goal.saved / goal.target) * 100));
  const monthsToGo = Math.max(1, Math.ceil((goal.target - goal.saved) / Math.max(1, totals.balance)));
  return `<section class="panel">
  <h2>Savings goal: ${escape(goal.name)}</h2>
  <p class="goal-line"><strong>${money(goal.saved)}</strong> saved of ${money(goal.target)} — ${pct}% there</p>
  <div class="bar big"><div style="width:${pct}%;background:#2e9e5b"></div></div>
  <p class="muted">${escape(goal.note)} At this pace the goal is reached in about ${monthsToGo} month${monthsToGo === 1 ? '' : 's'} of saving the monthly leftover.</p>
  <form class="savings-form inline-form" data-goal="${escape(goal.id)}">
    <label>Add to savings ($)<input class="savings-amount" type="number" min="1" step="1" placeholder="e.g. 100" required></label>
    <button class="secondary" type="submit">Save it</button>
  </form>
</section>`;
}

export function dashboard(state, month) {
  const totals = totalsForMonth(state, month);
  const prev = previousMonthKey(month);
  const prevTotals = totalsForMonth(state, prev);
  const byCat = spendingByCategory(state, month);
  const maxCat = byCat.length ? byCat[0].amount : 0;
  const totalBudget = Object.values(state.budgets).reduce((a, b) => a + b, 0);
  const budgetPct = totalBudget > 0 ? Math.min(100, Math.round((totals.spending / totalBudget) * 100)) : 0;
  const recent = [...state.items]
    .filter((t) => monthKey(t.date) === month)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
    .slice(0, 6);
  const trendMax = Math.max(totals.income, totals.spending, totals.balance, prevTotals.income, prevTotals.spending, prevTotals.balance, 1);
  const billsTotal = UPCOMING_BILLS.reduce((a, b) => a + b.amount, 0);

  return `<h1>November at a glance</h1>
<p class="lede">Income, spending and what is left — for ${escape(monthLabel(month))}. Everything below is live: add a transaction and the totals move.</p>

<section class="cards" aria-label="Monthly totals">
  <div class="card income"><div class="card-label">Income in ${escape(monthLabel(month))}</div><div class="card-number">${money(totals.income)}</div><div class="card-note">Salary, freelance and interest</div></div>
  <div class="card spending"><div class="card-label">Spending in ${escape(monthLabel(month))}</div><div class="card-number">${money(totals.spending)}</div><div class="card-note">${budgetPct}% of the $${totalBudget.toLocaleString('en-US')} monthly plan</div></div>
  <div class="card balance"><div class="card-label">Left over</div><div class="card-number">${money(totals.balance)}</div><div class="card-note">Goes to savings unless you spend it</div></div>
</section>

<div class="two-col">
<section class="panel">
  <h2>This month vs last month</h2>
  ${barRow(`Income · ${monthLabel(prev)}`, prevTotals.income, trendMax, '#8a8f98')}
  ${barRow(`Income · ${monthLabel(month)}`, totals.income, trendMax, '#2e9e5b')}
  ${barRow(`Spending · ${monthLabel(prev)}`, prevTotals.spending, trendMax, '#8a8f98')}
  ${barRow(`Spending · ${monthLabel(month)}`, totals.spending, trendMax, '#d95d6e')}
  ${barRow(`Left over · ${monthLabel(prev)}`, prevTotals.balance, trendMax, '#8a8f98')}
  ${barRow(`Left over · ${monthLabel(month)}`, totals.balance, trendMax, '#e8a13a')}
  <p class="muted">Spending is up ${prevTotals.spending > 0 ? Math.round(((totals.spending - prevTotals.spending) / prevTotals.spending) * 100) : 0}% on last month, but income grew too, so ${money(totals.balance)} is still left over.</p>
</section>

<section class="panel">
  <h2>Upcoming bills</h2>
  <ul class="bills">
    ${UPCOMING_BILLS.map((b) => `<li><div><div class="bill-name">${escape(b.name)}</div><div class="bill-note">${escape(b.note)}</div></div><div class="bill-right"><div class="bill-amount">${money(b.amount)}</div><div class="bill-due">Due ${escape(b.due)}</div></div></li>`).join('')}
  </ul>
  <p class="muted"><strong>${money(billsTotal)}</strong> due in the first week of December — the leftover this month covers it with ${money(totals.balance - billsTotal)} to spare.</p>
  <p class="more-link"><a href="#/budgets">Check the monthly budgets →</a></p>
</section>
</div>

<div class="two-col">
<section class="panel">
  <h2>Add a transaction</h2>
  ${addForm(state, month)}
</section>

<section class="panel">
  <h2>Where the money went</h2>
  ${byCat.map((c) => barRow(c.cat, c.amount, maxCat, CATEGORY_COLORS[c.cat] || '#8a8f98')).join('') || '<p class="empty">No spending recorded this month yet.</p>'}
  <p class="more-link"><a href="#/insights">See the full breakdown →</a></p>
</section>
</div>

<div class="two-col">
<section class="panel">
  <h2>Recent transactions</h2>
  <ul class="txn-list">${recent.map(transactionRow).join('')}</ul>
  <p class="more-link"><a href="#/transactions">All transactions →</a></p>
</section>

${state.goals.map((g) => goalPanel(g, totals)).join('')}
</div>`;
}

export function transactionsPage(state, month, months, search = '', cat = 'All') {
  const items = filteredTransactions(state, month, search, cat);
  const totals = totalsForMonth(state, month);
  const options = months
    .map((m) => `<option value="${m}"${m === month ? ' selected' : ''}>${escape(monthLabel(m))}</option>`)
    .join('');
  const catOptions = ['All', ...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES]
    .map((c) => `<option value="${escape(c)}"${c === cat ? ' selected' : ''}>${escape(c === 'All' ? 'All categories' : c)}</option>`)
    .join('');

  return `<h1>Transactions</h1>
<p class="lede">Every dollar in and out, month by month. Add one below, or delete a mistake with the × beside it.</p>

<section class="cards" aria-label="Monthly totals">
  <div class="card income"><div class="card-label">Income</div><div class="card-number">${money(totals.income)}</div></div>
  <div class="card spending"><div class="card-label">Spending</div><div class="card-number">${money(totals.spending)}</div></div>
  <div class="card balance"><div class="card-label">Left over</div><div class="card-number">${money(totals.balance)}</div></div>
</section>

<div class="two-col">
<section class="panel">
  <h2>Add a transaction</h2>
  ${addForm(state, month)}
</section>

<section class="panel">
  <h2>All transactions
    <span class="month-pick"><label for="month-select">Month</label>
    <select id="month-select">${options}</select></span></h2>
  <div class="filter-row">
    <label>Search<input id="txn-search" type="search" placeholder="e.g. GreenMart or groceries" value="${escape(search)}"></label>
    <label>Category<select id="txn-cat-filter">${catOptions}</select></label>
  </div>
  <p class="muted" id="txn-count">${items.length} ${items.length === 1 ? 'entry' : 'entries'} in ${escape(monthLabel(month))}${search || cat !== 'All' ? ' matching the filter' : ''}.</p>
  <ul class="txn-list" id="txn-list">${items.map(transactionRow).join('') || '<li class="empty">Nothing matches this filter yet.</li>'}</ul>
</section>
</div>`;
}

export function budgetsPage(state, month) {
  const byCat = Object.fromEntries(spendingByCategory(state, month).map((c) => [c.cat, c.amount]));
  const totalBudget = Object.values(state.budgets).reduce((a, b) => a + b, 0);
  const totals = totalsForMonth(state, month);
  const overallPct = totalBudget > 0 ? Math.min(100, Math.round((totals.spending / totalBudget) * 100)) : 0;

  const rows = EXPENSE_CATEGORIES.map((cat) => {
    const budget = state.budgets[cat] || 0;
    const spent = byCat[cat] || 0;
    const pct = budget > 0 ? Math.round((spent / budget) * 100) : 0;
    const left = budget - spent;
    const color = pct > 100 ? '#d95d6e' : pct > 80 ? '#e8a13a' : '#2e9e5b';
    return `<div class="budget-row">
    <div class="bar-head"><span>${escape(cat)}</span><span>${money(spent)} of ${money(budget)} · ${pct}%</span></div>
    <div class="bar"><div style="width:${Math.min(100, pct)}%;background:${color}"></div></div>
    <div class="budget-edit"><span class="${left < 0 ? 'over' : 'under'}">${left < 0 ? `${money(-left)} over budget` : `${money(left)} left`}</span>
    <label>Monthly budget $<input type="number" min="0" step="1" value="${budget}" data-budget-cat="${escape(cat)}"></label></div>
  </div>`;
  }).join('');

  // Donut of where the money actually went: a pure-CSS conic-gradient built
  // from the real category shares, with a legend beside it.
  const spentCats = spendingByCategory(state, month);
  let donutStops = '';
  let running = 0;
  for (const c of spentCats) {
    const share = totals.spending > 0 ? (c.amount / totals.spending) * 100 : 0;
    const color = CATEGORY_COLORS[c.cat] || '#8a8f98';
    donutStops += `${color} ${running.toFixed(1)}% ${(running + share).toFixed(1)}%, `;
    running += share;
  }
  const donut = `<div class="donut-wrap">
    <div class="donut" style="background: conic-gradient(${donutStops.slice(0, -2)})"><div class="donut-center"><strong>${money(totals.spending)}</strong><span>spent in ${escape(monthLabel(month))}</span></div></div>
    <ul class="legend">${spentCats.map((c) => `<li><span class="swatch" style="background:${CATEGORY_COLORS[c.cat] || '#8a8f98'}"></span>${escape(c.cat)} — ${money(c.amount)} (${Math.round((c.amount / totals.spending) * 100)}%)</li>`).join('')}</ul>
  </div>`;

  return `<h1>Monthly budgets</h1>
<p class="lede">A plan for each category, set once and checked all month. Change any amount and press Save budgets — the bars update at once.</p>

<section class="panel">
  <h2>Where the money went — ${escape(monthLabel(month))}</h2>
  ${donut}
</section>

<section class="panel">
  <h2>Overall: ${money(totals.spending)} of ${money(totalBudget)} planned (${overallPct}%)</h2>
  <div class="bar big"><div style="width:${overallPct}%;background:${overallPct > 100 ? '#d95d6e' : '#2f6fb2'}"></div></div>
  <p class="muted">Plan: ${money(totalBudget)} a month across ${EXPENSE_CATEGORIES.length} categories. So far in ${escape(monthLabel(month))} the household has spent ${money(totals.spending)} and kept ${money(totals.balance)}.</p>
</section>

<section class="panel">
  <h2>Budgets by category — ${escape(monthLabel(month))}</h2>
  ${rows}
  <button id="save-budgets" class="primary" type="button">Save budgets</button>
  <p class="muted">Tip: groceries and housing are the two biggest lines. A $50 cut to dining out covers the whole entertainment budget.</p>
</section>`;
}

export function insightsPage(state, month) {
  const totals = totalsForMonth(state, month);
  const prev = previousMonthKey(month);
  const prevTotals = totalsForMonth(state, prev);
  const byCat = spendingByCategory(state, month);
  const maxCat = byCat.length ? byCat[0].amount : 0;
  const top = byCat[0];
  const spendChange = prevTotals.spending > 0 ? Math.round(((totals.spending - prevTotals.spending) / prevTotals.spending) * 100) : 0;
  const saveRate = totals.income > 0 ? Math.round((totals.balance / totals.income) * 100) : 0;
  const daily = totals.spending / 30;
  const weeks = weeklySpending(state, month);
  const maxWeek = weeks.length ? Math.max(...weeks.map((w) => w.amount)) : 0;
  const topWeek = weeks.length ? weeks.reduce((a, b) => (b.amount > a.amount ? b : a)) : null;
  const topWeekShare = totals.spending > 0 && topWeek ? Math.round((topWeek.amount / totals.spending) * 100) : 0;
  const biggestDay = (() => {
    const perDay = {};
    for (const t of state.items) {
      if (t.type !== 'exp' || monthKey(t.date) !== month) continue;
      perDay[t.date] = (perDay[t.date] || 0) + t.amount;
    }
    const days = Object.entries(perDay).sort((a, b) => b[1] - a[1]);
    return days.length ? { date: days[0][0], amount: days[0][1] } : null;
  })();

  return `<h1>Insights</h1>
<p class="lede">What ${escape(monthLabel(month))} actually looked like, next to ${escape(monthLabel(prev))} — and what to do about it.</p>

<section class="cards" aria-label="Key numbers">
  <div class="card"><div class="card-label">Savings rate</div><div class="card-number">${saveRate}%</div><div class="card-note">of income kept this month</div></div>
  <div class="card"><div class="card-label">Spending vs last month</div><div class="card-number">${spendChange > 0 ? '+' : ''}${spendChange}%</div><div class="card-note">${money(prevTotals.spending)} in ${escape(monthLabel(prev))}</div></div>
  <div class="card"><div class="card-label">Average day</div><div class="card-number">${money(daily)}</div><div class="card-note">spent per day this month</div></div>
</section>

<div class="two-col">
<section class="panel">
  <h2>Spending by week</h2>
  ${weeks.map((w) => barRow(w.label, w.amount, maxWeek, '#2f6fb2')).join('')}
  <p class="muted">${topWeek ? `${topWeek.label} was the heaviest week at ${money(topWeek.amount)} — ${topWeekShare}% of the whole month — because the rent and the metro pass both land on the 1st.` : ''} The other three weeks together cost ${money(totals.spending - (topWeek ? topWeek.amount : 0))}.</p>
</section>

<section class="panel">
  <h2>Spending by category</h2>
  ${byCat.map((c) => barRow(`${c.cat} — ${Math.round((c.amount / totals.spending) * 100)}%`, c.amount, maxCat, CATEGORY_COLORS[c.cat] || '#8a8f98')).join('')}
  <p class="muted">Housing is fixed; groceries are the biggest line the household can actually steer.</p>
</section>
</div>

<div class="two-col">
<section class="panel">
  <h2>This month vs last month</h2>
  <table class="compare">
    <thead><tr><th></th><th>${escape(monthLabel(prev))}</th><th>${escape(monthLabel(month))}</th></tr></thead>
    <tbody>
      <tr><td>Income</td><td>${money(prevTotals.income)}</td><td>${money(totals.income)}</td></tr>
      <tr><td>Spending</td><td>${money(prevTotals.spending)}</td><td>${money(totals.spending)}</td></tr>
      <tr><td>Left over</td><td>${money(prevTotals.balance)}</td><td>${money(totals.balance)}</td></tr>
    </tbody>
  </table>
  ${biggestDay ? `<p class="muted">Biggest single day: <strong>${escape(biggestDay.date)}</strong> — ${money(biggestDay.amount)}, mostly the rent going out.</p>` : ''}
  <h2>Four things worth doing</h2>
  <ol class="tips">
    <li><strong>Groceries first.</strong> Housing (${money(top.amount)}) is fixed, so groceries — ${money(byCat.find((c) => c.cat === 'Groceries')?.amount || 0)} this month — are the biggest cost the household can actually steer. One planned shop a week instead of top-ups usually saves 10–15%.</li>
    <li><strong>Keep the ${saveRate}% savings rate.</strong> Moving the leftover to savings on payday, before spending starts, beats saving "whatever is left".</li>
    <li><strong>Watch dining.</strong> Three dinners out this month cost ${money(byCat.find((c) => c.cat === 'Dining')?.amount || 0)} — cooking one of them at home frees the whole entertainment budget.</li>
    <li><strong>Keep a buffer for week 1.</strong> ${topWeek ? `${topWeek.label} took ${money(topWeek.amount)} (${topWeekShare}% of November's spending)` : 'The first week is the heaviest'} because rent and the metro pass land on the 1st. Holding ${money(1600)} aside before the month starts means the big week never eats into the savings goal.</li>
  </ol>
</section>
</div>`;
}

export function notFoundPage() {
  return `<h1>Page not found</h1>
<p class="lede">There is no budget page at this address.</p>
<p><a href="#/">Back to the Dashboard →</a></p>`;
}

export { EXPENSE_CATEGORIES, INCOME_CATEGORIES, moneyShort };
