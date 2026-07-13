const expenseRepository = require('../repositories/expenseRepository');
const incomeRepository = require('../repositories/incomeRepository');
const {
  round2, sumAmountPEN, trendPercentage, trendDirection, groupByCategory,
} = require('../utils/financeUtils');
const {
  toMonthKey, toDayKey, currentMonthKey, previousMonthKey, dayRange, shortDayLabel,
} = require('../utils/dateUtils');

function byMonth(rows, month) {
  return rows.filter((r) => toMonthKey(r.date) === month);
}

async function monthly(userId, month = currentMonthKey()) {
  const [expenses, incomes] = await Promise.all([
    expenseRepository.findByUser(userId),
    incomeRepository.findByUser(userId),
  ]);
  const prevMonth = previousMonthKey(month);

  const totalIncome = sumAmountPEN(byMonth(incomes, month));
  const totalExpenses = sumAmountPEN(byMonth(expenses, month));
  const netBalance = round2(totalIncome - totalExpenses);

  const prevIncome = sumAmountPEN(byMonth(incomes, prevMonth));
  const prevExpenses = sumAmountPEN(byMonth(expenses, prevMonth));
  const previousNetBalance = round2(prevIncome - prevExpenses);

  const percentage = trendPercentage(netBalance, previousNetBalance);
  return {
    month,
    totalIncome,
    totalExpenses,
    netBalance,
    previousNetBalance,
    trendPercentage: Math.abs(percentage),
    trendDirection: trendDirection(percentage),
  };
}

async function categories(userId, month = currentMonthKey()) {
  const expenses = await expenseRepository.findByUser(userId);
  return groupByCategory(byMonth(expenses, month));
}

async function overview(userId, range = '7d') {
  const [expenses, incomes] = await Promise.all([
    expenseRepository.findByUser(userId),
    incomeRepository.findByUser(userId),
  ]);

  const today = new Date();
  let start;
  if (range === 'month') {
    start = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1));
  } else {
    const days = range === '30d' ? 29 : 6;
    start = new Date(today);
    start.setUTCDate(start.getUTCDate() - days);
  }

  const keys = dayRange(start, today);
  const incomeByDay = new Map();
  const expenseByDay = new Map();
  for (const inc of incomes) {
    const k = toDayKey(inc.date);
    incomeByDay.set(k, (incomeByDay.get(k) || 0) + (Number(inc.amountPEN) || 0));
  }
  for (const exp of expenses) {
    const k = toDayKey(exp.date);
    expenseByDay.set(k, (expenseByDay.get(k) || 0) + (Number(exp.amountPEN) || 0));
  }

  const series = keys.map((dayKey) => {
    const income = round2(incomeByDay.get(dayKey) || 0);
    const expense = round2(expenseByDay.get(dayKey) || 0);
    return { date: dayKey, label: shortDayLabel(dayKey), income, expense, net: round2(income - expense) };
  });

  const totalBalance = round2(sumAmountPEN(incomes) - sumAmountPEN(expenses));
  const rangeNet = round2(series.reduce((acc, d) => acc + d.net, 0));
  const previousBalance = round2(totalBalance - rangeNet);
  const percentage = trendPercentage(totalBalance, previousBalance);

  const recentTransactions = await recentTransactionsList(userId, 5, expenses, incomes);

  return {
    range,
    totalBalance,
    trendPercentage: Math.abs(percentage),
    trendDirection: trendDirection(percentage),
    series,
    recentTransactions,
  };
}

async function recentTransactionsList(userId, limit, preExpenses, preIncomes) {
  const expenses = preExpenses || await expenseRepository.findByUser(userId);
  const incomes = preIncomes || await incomeRepository.findByUser(userId);
  const combined = [
    ...expenses.map((e) => ({
      id: e.id, type: 'expense', title: e.category, amountPEN: e.amountPEN,
      currency: e.currency, date: e.date, receiptUrl: e.receiptUrl || null, notes: e.notes || '',
    })),
    ...incomes.map((i) => ({
      id: i.id, type: 'income', title: i.source, amountPEN: i.amountPEN,
      currency: i.currency, date: i.date, receiptUrl: null, notes: i.notes || '',
    })),
  ];
  combined.sort((a, b) => String(b.date).localeCompare(String(a.date)));
  return combined.slice(0, limit);
}

async function recentTransactions(userId, limit = 10) {
  return recentTransactionsList(userId, limit);
}

module.exports = { monthly, categories, overview, recentTransactions };
