const expenseRepository = require('../repositories/expenseRepository');
const incomeRepository = require('../repositories/incomeRepository');
const { round2 } = require('../utils/financeUtils');
const {
  toMonthKey, toDayKey, currentMonthKey, previousMonthKey, daysInMonth,
} = require('../utils/dateUtils');

function byMonth(rows, month) {
  return rows.filter((r) => toMonthKey(r.date) === month);
}

function levelFor(score) {
  if (score >= 80) return 'Excellent';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Needs Attention';
  return 'Critical';
}

async function getInsights(userId, month = currentMonthKey()) {
  const [allExpenses, allIncomes] = await Promise.all([
    expenseRepository.findByUser(userId),
    incomeRepository.findByUser(userId),
  ]);

  const expenses = byMonth(allExpenses, month);
  const incomes = byMonth(allIncomes, month);
  const prevExpenses = byMonth(allExpenses, previousMonthKey(month));

  const totalIncome = round2(incomes.reduce((a, r) => a + (Number(r.amountPEN) || 0), 0));
  const totalExpenses = round2(expenses.reduce((a, r) => a + (Number(r.amountPEN) || 0), 0));
  const prevTotalExpenses = round2(prevExpenses.reduce((a, r) => a + (Number(r.amountPEN) || 0), 0));
  const balance = round2(totalIncome - totalExpenses);

  let score = 50;
  const insights = [];

  const savingsRate = totalIncome > 0 ? (totalIncome - totalExpenses) / totalIncome : 0;
  if (totalIncome > 0) {
    if (savingsRate >= 0.2) { score += 25; }
    else if (savingsRate >= 0.1) { score += 15; }
    else if (savingsRate >= 0) { score += 5; }
    else {
      score -= 15;
      insights.push({
        id: 'spending-over-income', type: 'danger',
        title: 'Spending exceeds income',
        message: 'Estás gastando más de lo que ingresas este mes.',
        icon: 'trending-down-outline',
      });
    }
  }

  if (balance < 0) {
    score -= 15;
  } else if (balance > 0) {
    score += 10;
  }

  const byCategory = new Map();
  for (const exp of expenses) {
    byCategory.set(exp.category, (byCategory.get(exp.category) || 0) + (Number(exp.amountPEN) || 0));
  }
  let topCategory = null;
  for (const [name, amount] of byCategory.entries()) {
    if (!topCategory || amount > topCategory.amount) topCategory = { name, amount };
  }
  if (topCategory && totalExpenses > 0 && topCategory.amount / totalExpenses > 0.5) {
    score -= 10;
    insights.push({
      id: 'category-concentration', type: 'warning',
      title: `${topCategory.name} dominates your spending`,
      message: `Más del 50% de tus gastos se concentra en ${topCategory.name}.`,
      icon: 'pie-chart-outline',
    });
  }

  if (prevTotalExpenses > 0) {
    const variation = (totalExpenses - prevTotalExpenses) / prevTotalExpenses;
    if (variation > 0.25) {
      score -= 10;
      insights.push({
        id: 'expenses-spike', type: 'warning',
        title: 'Expenses increased sharply',
        message: `Tus gastos aumentaron ${Math.round(variation * 100)}% respecto al mes anterior.`,
        icon: 'alert-circle-outline',
      });
    }
  }

  const prevByCategory = new Map();
  for (const exp of prevExpenses) {
    prevByCategory.set(exp.category, (prevByCategory.get(exp.category) || 0) + (Number(exp.amountPEN) || 0));
  }
  for (const [name, amount] of byCategory.entries()) {
    const prev = prevByCategory.get(name) || 0;
    if (prev > 0 && (amount - prev) / prev > 0.25) {
      insights.push({
        id: `category-spike-${name.toLowerCase().replace(/[^a-z]/g, '-')}`,
        type: 'warning',
        title: `${name} increased`,
        message: `Tus gastos en ${name} aumentaron ${Math.round(((amount - prev) / prev) * 100)}%.`,
        icon: 'restaurant-outline',
      });
    }
  }

  const expenseByDay = new Map();
  for (const exp of expenses) {
    const k = toDayKey(exp.date);
    expenseByDay.set(k, (expenseByDay.get(k) || 0) + (Number(exp.amountPEN) || 0));
  }
  const activeDays = expenseByDay.size || 1;
  const dailyAverage = totalExpenses / activeDays;
  let spikeDays = 0;
  for (const amount of expenseByDay.values()) {
    if (dailyAverage > 0 && amount > dailyAverage * 1.5) spikeDays += 1;
  }
  if (spikeDays > 0) {
    score -= Math.min(10, spikeDays * 3);
    insights.push({
      id: 'daily-spikes', type: 'info',
      title: 'Unusual spending days detected',
      message: `Detectamos ${spikeDays} día(s) con gastos muy por encima de tu promedio diario.`,
      icon: 'flash-outline',
    });
  }

  const isCurrentMonth = month === currentMonthKey();
  const totalDays = daysInMonth(month);
  const dayOfMonth = isCurrentMonth ? new Date().getUTCDate() : totalDays;
  const remainingDays = Math.max(0, totalDays - dayOfMonth);
  const dailyPace = dayOfMonth > 0 ? totalExpenses / dayOfMonth : 0;
  const projectedRemainingExpenses = round2(dailyPace * remainingDays);
  const projectedEndOfMonthBalance = round2(balance - projectedRemainingExpenses);

  if (isCurrentMonth && projectedEndOfMonthBalance < 0) {
    insights.push({
      id: 'projection-negative', type: 'warning',
      title: 'Projected to end the month in the red',
      message: 'Al ritmo actual de gasto tu saldo podría quedar negativo al cierre del mes.',
      icon: 'calendar-outline',
    });
  }

  if (insights.length === 0 && (totalIncome > 0 || totalExpenses > 0)) {
    insights.push({
      id: 'all-good', type: 'success',
      title: 'Your finances look healthy',
      message: 'Mantienes un buen equilibrio entre ingresos y gastos este mes.',
      icon: 'checkmark-circle-outline',
    });
  }

  score = Math.max(0, Math.min(100, Math.round(score)));

  return {
    month,
    score,
    level: levelFor(score),
    savingsRate: round2(savingsRate * 100),
    totalIncome,
    totalExpenses,
    balance,
    projectedEndOfMonthBalance,
    insights,
  };
}

module.exports = { getInsights };
