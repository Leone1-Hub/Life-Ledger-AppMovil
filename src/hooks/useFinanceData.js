
import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from './useAuth';
import { getExpenses, getIncomes } from '../services/financeService';
import { formatMoney, getExpenseAmountPEN, calculateNetBalance, calculateBalanceTrend } from '../utils/moneyUtils';
import { isSameMonth, getPreviousMonthDate } from '../utils/dateUtils';
import {
  getCategoryIcon,
  CATEGORY_COLORS,
  getExpenseCategoryLabel,
  getIncomeSourceLabel,
} from '../utils/categoryUtils';

const buildTransactions = (filteredIncomes, filteredExpenses) => {
  const incomeTransactions = filteredIncomes.map((income) => ({
    id: income.id,
    type: 'income',
    title: getIncomeSourceLabel(income.source),
    subtitle: 'Ingreso',
    amount: income.amount,
    displayAmount: formatMoney(income.amount),
    date: income.date,
    isIncome: true,
    icon: 'cash-outline',
    createdAt: income.createdAt,
  }));

  const expenseTransactions = filteredExpenses.map((expense) => {
    const expenseAmountPEN = getExpenseAmountPEN(expense);
    const currency = expense.currency || 'PEN';

    return {
      id: expense.id,
      type: 'expense',
      title: getExpenseCategoryLabel(expense.category),
      subtitle: expense.notes || 'Gasto',
      amount: expenseAmountPEN,
      displayAmount:
        currency === 'USD'
          ? `$${Number(expense.amount || 0).toFixed(2)}`
          : formatMoney(expenseAmountPEN),
      convertedAmountLabel:
        currency === 'USD' ? `≈ ${formatMoney(expenseAmountPEN)}` : null,
      date: expense.date,
      isIncome: false,
      icon: getCategoryIcon(expense.category),
      receiptUrl: expense.receiptUrl || null,
      createdAt: expense.createdAt,
    };
  });

  return [...incomeTransactions, ...expenseTransactions]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 5);
};

const buildCategoryBreakdown = (filteredExpenses, expensesTotal) => {
  const groupedExpenses = filteredExpenses.reduce((groups, expense) => {
    const categoryName = expense.category || 'Other';
    const currentAmount = groups[categoryName] || 0;
    return {
      ...groups,
      [categoryName]: currentAmount + getExpenseAmountPEN(expense),
    };
  }, {});

  return Object.keys(groupedExpenses)
    .map((categoryName, index) => {
      const amount = groupedExpenses[categoryName];

      return {
        id: categoryName,
        name: getExpenseCategoryLabel(categoryName),
        amount,
        percentage:
          expensesTotal > 0 ? Math.round((amount / expensesTotal) * 100) : 0,
        icon: getCategoryIcon(categoryName),
        color: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
      };
    })
    .sort((a, b) => b.amount - a.amount);
};

export const useFinanceData = () => {
  const { user } = useAuth();

  const [allExpenses, setAllExpenses] = useState([]);
  const [allIncomes, setAllIncomes] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [incomes, setIncomes] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [netBalance, setNetBalance] = useState(0);
  const [selectedFinanceMonth, setSelectedFinanceMonth] = useState(new Date());
  const [balanceTrend, setBalanceTrend] = useState({
    percentage: 0,
    isPositive: true,
    isNeutral: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const userId = user?.id || user?.uid || null;

  const loadFinanceData = useCallback(async () => {
    if (!userId) {
      setAllExpenses([]);
      setAllIncomes([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const [loadedExpenses, loadedIncomes] = await Promise.all([
        getExpenses(userId),
        getIncomes(userId),
      ]);

      setAllExpenses(loadedExpenses);
      setAllIncomes(loadedIncomes);
    } catch (storageError) {
      console.log('ERROR LOAD FINANCE DATA:', storageError);
      setError('No se pudieron cargar los datos financieros');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      loadFinanceData();
    }, [loadFinanceData])
  );

  useEffect(() => {
    const filteredExpenses = allExpenses.filter((expense) =>
      isSameMonth(expense.date, selectedFinanceMonth)
    );
    const filteredIncomes = allIncomes.filter((income) =>
      isSameMonth(income.date, selectedFinanceMonth)
    );

    const previousMonth = getPreviousMonthDate(selectedFinanceMonth);
    const previousExpenses = allExpenses.filter((expense) =>
      isSameMonth(expense.date, previousMonth)
    );
    const previousIncomes = allIncomes.filter((income) =>
      isSameMonth(income.date, previousMonth)
    );

    const expensesTotal = filteredExpenses.reduce(
      (sum, expense) => sum + getExpenseAmountPEN(expense),
      0
    );
    const incomeTotal = filteredIncomes.reduce(
      (sum, income) => sum + Number(income.amount || 0),
      0
    );
    const previousExpensesTotal = previousExpenses.reduce(
      (sum, expense) => sum + getExpenseAmountPEN(expense),
      0
    );
    const previousIncome = previousIncomes.reduce(
      (sum, income) => sum + Number(income.amount || 0),
      0
    );

    const currentNetBalance = calculateNetBalance(incomeTotal, expensesTotal);
    const previousNetBalance = calculateNetBalance(
      previousIncome,
      previousExpensesTotal
    );

    setExpenses(filteredExpenses);
    setIncomes(filteredIncomes);
    setTotalExpenses(expensesTotal);
    setTotalIncome(incomeTotal);
    setNetBalance(currentNetBalance);
    setRecentTransactions(buildTransactions(filteredIncomes, filteredExpenses));
    setCategoryBreakdown(buildCategoryBreakdown(filteredExpenses, expensesTotal));
    setBalanceTrend(calculateBalanceTrend(currentNetBalance, previousNetBalance));
  }, [allExpenses, allIncomes, selectedFinanceMonth]);

  const changeFinanceMonth = useCallback((direction) => {
    setSelectedFinanceMonth((prev) => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + direction);
      return newDate;
    });
  }, []);

  return {
    expenses,
    incomes,
    totalIncome,
    totalExpenses,
    netBalance,
    categoryBreakdown,
    recentTransactions,
    selectedFinanceMonth,
    changeFinanceMonth,
    balanceTrend,
    loading,
    error,
    reload: loadFinanceData,
  };
};

export default useFinanceData;
