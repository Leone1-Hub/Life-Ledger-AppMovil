export const formatMoney = (value, currency = 'PEN') => {
  const number = Number(value || 0);
  const sign = number < 0 ? '-' : '';
  const symbol = currency === 'USD' ? '$' : 'S/';
  return `${sign}${symbol} ${Math.abs(number).toFixed(2)}`;
};

export const getExpenseAmountPEN = (expense) => {
  if (expense.amountPEN !== undefined && expense.amountPEN !== null) {
    return Number(expense.amountPEN);
  }

  return Number(expense.amount || 0);
};

export const calculateNetBalance = (income, expenses) => {
  return Number(income || 0) - Number(expenses || 0);
};

export const calculateBalanceTrend = (currentBalance, previousBalance) => {
  if (!previousBalance || previousBalance === 0) {
    if (currentBalance > 0) {
      return { percentage: 100, isPositive: true, isNeutral: false };
    }

    if (currentBalance < 0) {
      return { percentage: 100, isPositive: false, isNeutral: false };
    }

    return { percentage: 0, isPositive: true, isNeutral: true };
  }

  const difference = currentBalance - previousBalance;
  const percentage = Math.abs((difference / Math.abs(previousBalance)) * 100);

  return {
    percentage: Number(percentage.toFixed(0)),
    isPositive: difference >= 0,
    isNeutral: difference === 0,
  };
};
