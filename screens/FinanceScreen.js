import React, { useRef, useState } from 'react';
import {
  ScrollView,
  View,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import FinanceHeader from '../components/finance/FinanceHeader';
import MonthlyAnalyticsSection from '../components/finance/MonthlyAnalyticsSection';
import CategoryBreakdownSection from '../components/finance/CategoryBreakdownSection';
import FinancialOverviewSection from '../src/components/finance/FinancialOverviewSection';
import SlideIndicator from '../src/components/common/SlideIndicator';
import { useFinanceData } from '../src/hooks/useFinanceData';
import { useExchangeRate } from '../src/hooks/useExchangeRate';
import { formatMoney } from '../src/utils/moneyUtils';
import { getMonthLabel, getMonthSummaryLabel } from '../src/utils/dateUtils';

const PAGE_COUNT = 3;

export default function FinanceScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const pagerRef = useRef(null);
  const [showMonthSelector, setShowMonthSelector] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [activePage, setActivePage] = useState(0);

  const {
    expenses, incomes, totalIncome, totalExpenses, netBalance,
    categoryBreakdown, recentTransactions, selectedFinanceMonth,
    changeFinanceMonth, balanceTrend,
  } = useFinanceData();

  const {
    rate: exchangeRatePen, date: exchangeRateDate, source: exchangeRateSource,
    eur: exchangeRateEur, loading, error, isFromToday,
  } = useExchangeRate();

  const exchangeRates = exchangeRatePen
    ? { base: 'USD', date: exchangeRateDate, pen: Number(exchangeRatePen), eur: exchangeRateEur, source: exchangeRateSource }
    : null;

  const isExchangeRateFromToday = () => isFromToday;
  const bottomSpacing = Math.max(insets.bottom + 72, 88);

  const getNotificationText = () => {
    const count = expenses.length + incomes.length;
    return count > 0
      ? `Tienes ${count} movimientos financieros registrados.`
      : 'No tienes notificaciones nuevas.';
  };

  const handleScroll = (event) => {
    const page = Math.round(event.nativeEvent.contentOffset.x / width);
    if (page !== activePage) setActivePage(page);
  };

  const handleSelectPage = (index) => {
    pagerRef.current?.scrollTo({ x: width * index, animated: true });
    setActivePage(index);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <FinanceHeader
        navigation={navigation}
        showNotifications={showNotifications}
        setShowNotifications={setShowNotifications}
        notificationText={getNotificationText()}
      />

      <ScrollView
        ref={pagerRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        style={styles.horizontalPager}
      >
        <View style={{ width }}>
          <MonthlyAnalyticsSection
            selectedFinanceMonth={selectedFinanceMonth}
            showMonthSelector={showMonthSelector}
            setShowMonthSelector={setShowMonthSelector}
            changeFinanceMonth={changeFinanceMonth}
            totalIncome={totalIncome}
            totalExpenses={totalExpenses}
            netBalance={netBalance}
            balanceTrend={balanceTrend}
            categoryBreakdown={categoryBreakdown}
            exchangeRates={exchangeRates}
            loading={loading}
            error={error}
            recentTransactions={recentTransactions}
            formatMoney={formatMoney}
            getMonthSummaryLabel={getMonthSummaryLabel}
            getMonthLabel={getMonthLabel}
            isExchangeRateFromToday={isExchangeRateFromToday}
            bottomSpacing={bottomSpacing}
          />
        </View>

        <View style={{ width }}>
          <CategoryBreakdownSection
            selectedFinanceMonth={selectedFinanceMonth}
            changeFinanceMonth={changeFinanceMonth}
            totalExpenses={totalExpenses}
            categoryBreakdown={categoryBreakdown}
            formatMoney={formatMoney}
            getMonthLabel={getMonthLabel}
            bottomSpacing={bottomSpacing}
          />
        </View>

        <View style={{ width }}>
          <FinancialOverviewSection bottomSpacing={bottomSpacing} />
        </View>
      </ScrollView>

      <SlideIndicator
        totalSlides={PAGE_COUNT}
        currentIndex={activePage}
        onSelect={handleSelectPage}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingTop: 12 },
  horizontalPager: { flex: 1, backgroundColor: '#fff' },
});
