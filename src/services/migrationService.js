import AsyncStorage from '@react-native-async-storage/async-storage';
import { getList } from './storageService';
import { addExpense, addIncome } from './financeService';
import { addEvent } from './eventService';

const flagKey = (userId) => `legacy_data_migrated_${userId}`;

export const migrateLegacyData = async (userId) => {
  if (!userId) return { migrated: false };
  try {
    const alreadyDone = await AsyncStorage.getItem(flagKey(userId));
    if (alreadyDone) return { migrated: false };

    const [legacyExpenses, legacyIncomes, legacyEvents] = await Promise.all([
      getList('expenses'),
      getList('incomes'),
      getList('events'),
    ]);

    let count = 0;
    for (const expense of legacyExpenses) {
      await addExpense(userId, { ...expense, clientId: String(expense.id) });
      count += 1;
    }
    for (const income of legacyIncomes) {
      await addIncome(userId, { ...income, clientId: String(income.id) });
      count += 1;
    }
    for (const event of legacyEvents) {
      await addEvent(userId, { ...event, clientId: String(event.id) });
      count += 1;
    }

    await AsyncStorage.setItem(flagKey(userId), new Date().toISOString());
    return { migrated: true, count };
  } catch (error) {
    return { migrated: false, error: true };
  }
};

export default { migrateLegacyData };
