
function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function sumAmountPEN(records) {
  return round2(records.reduce((acc, r) => acc + (Number(r.amountPEN) || 0), 0));
}

function trendPercentage(current, previous) {
  if (!previous || previous === 0) {
    return current > 0 ? 100 : 0;
  }
  return round2(((current - previous) / Math.abs(previous)) * 100);
}

function trendDirection(percentage) {
  if (percentage > 0) return 'up';
  if (percentage < 0) return 'down';
  return 'flat';
}

function groupByCategory(expenses) {
  const total = sumAmountPEN(expenses);
  const map = new Map();
  for (const expense of expenses) {
    const key = expense.category || 'Other';
    map.set(key, (map.get(key) || 0) + (Number(expense.amountPEN) || 0));
  }
  const categories = Array.from(map.entries())
    .map(([name, amount]) => ({
      name,
      amount: round2(amount),
      percentage: total > 0 ? round2((amount / total) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  return { totalExpenses: total, categories };
}

module.exports = {
  round2,
  sumAmountPEN,
  trendPercentage,
  trendDirection,
  groupByCategory,
};
