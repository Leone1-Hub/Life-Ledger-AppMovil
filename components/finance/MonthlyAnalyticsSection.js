import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import TopSpendingSection from './TopSpendingSection';
import ExchangeRateCard from './ExchangeRateCard';
import RecentTransactionsSection from './RecentTransactionsSection';

export default function MonthlyAnalyticsSection({
  selectedFinanceMonth,
  showMonthSelector,
  setShowMonthSelector,
  changeFinanceMonth,
  totalIncome,
  totalExpenses,
  netBalance,
  balanceTrend,
  categoryBreakdown,
  exchangeRates,
  loading,
  error,
  recentTransactions,
  formatMoney,
  getMonthSummaryLabel,
  getMonthLabel,
  isExchangeRateFromToday,
  bottomSpacing,
}) {
  const hasMonthData = totalIncome > 0 || totalExpenses > 0;
  const isBalanceNegative = netBalance < 0;
  const trendColor = isBalanceNegative
    ? '#EB5757'
    : balanceTrend.isNeutral
      ? '#888'
      : balanceTrend.isPositive
        ? '#27AE60'
        : '#EB5757';
  const trendIcon = isBalanceNegative
    ? 'trending-down-outline'
    : balanceTrend.isNeutral
      ? 'remove-outline'
      : balanceTrend.isPositive
        ? 'trending-up-outline'
        : 'trending-down-outline';
  const trendPrefix = isBalanceNegative
    ? '-'
    : balanceTrend.isNeutral
      ? ''
      : balanceTrend.isPositive
        ? '+'
        : '-';
  const trendText =
    balanceTrend.percentage === 0
      ? '0%'
      : `${trendPrefix}${balanceTrend.percentage}%`;

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled
      contentContainerStyle={[
        styles.scrollContent,
        { paddingBottom: bottomSpacing },
      ]}
    >
      <View style={styles.analyticsHeader}>
        <View>
          <Text style={styles.analyticsTitle}>Análisis mensual</Text>
          <Text style={styles.analyticsSubtitle}>
            {getMonthSummaryLabel(selectedFinanceMonth)}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.monthButton}
          onPress={() => setShowMonthSelector(!showMonthSelector)}
        >
          <Ionicons name="calendar-outline" size={22} color="#2F80ED" />
        </TouchableOpacity>
      </View>

      {showMonthSelector && (
        <View style={styles.monthSelector}>
          <TouchableOpacity onPress={() => changeFinanceMonth(-1)}>
            <Ionicons name="chevron-back" size={22} color="#2F80ED" />
          </TouchableOpacity>

          <Text style={styles.monthSelectorText}>
            {getMonthLabel(selectedFinanceMonth)}
          </Text>

          <TouchableOpacity onPress={() => changeFinanceMonth(1)}>
            <Ionicons name="chevron-forward" size={22} color="#2F80ED" />
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.netBalanceCard}>
        <View>
          <Text style={styles.cardLabel}>Balance neto</Text>
          <Text
            style={[
              styles.netBalanceAmount,
              { color: netBalance < 0 ? '#EB5757' : '#111' },
            ]}
          >
            {formatMoney(netBalance)}
          </Text>
        </View>

        {hasMonthData ? (
          <View style={[styles.trendBox, { borderColor: trendColor }]}>
            <Ionicons name={trendIcon} size={26} color={trendColor} />
            <Text style={[styles.trendText, { color: trendColor }]}>
              {trendText}
            </Text>
          </View>
        ) : (
          <Text style={styles.emptyTrendText}>Sin datos del mes</Text>
        )}
      </View>

      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, styles.incomeCard]}>
          <Ionicons name="arrow-down-outline" size={24} color="#27AE60" />
          <Text style={styles.summaryLabel}>Ingresos</Text>
          <Text style={styles.summaryAmount}>{formatMoney(totalIncome)}</Text>
        </View>

        <View style={[styles.summaryCard, styles.expenseCard]}>
          <Ionicons name="arrow-up-outline" size={24} color="#EB5757" />
          <Text style={styles.summaryLabel}>Gastos</Text>
          <Text style={styles.summaryAmount}>{formatMoney(totalExpenses)}</Text>
        </View>
      </View>

      <TopSpendingSection
        categoryBreakdown={categoryBreakdown}
        formatMoney={formatMoney}
      />

      <ExchangeRateCard
        exchangeRates={exchangeRates}
        loading={loading}
        error={error}
        isExchangeRateFromToday={isExchangeRateFromToday}
      />

      <RecentTransactionsSection recentTransactions={recentTransactions} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
    flexGrow: 1,
    backgroundColor: '#fff',
  },
  analyticsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  analyticsTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111',
  },
  analyticsSubtitle: {
    fontSize: 15,
    color: '#666',
    fontWeight: '600',
    marginBottom: 16,
  },
  monthButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#EDEFF3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthSelector: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F7FB',
    borderRadius: 12,
    padding: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E0E6F0',
  },
  monthSelectorText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222',
    marginHorizontal: 20,
  },
  netBalanceCard: {
    borderWidth: 1.5,
    borderColor: '#2F80ED',
    backgroundColor: '#EEF5FF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardLabel: {
    fontSize: 15,
    color: '#666',
    fontWeight: '700',
    marginBottom: 6,
  },
  netBalanceAmount: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#111',
  },
  trendBox: {
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  trendText: {
    fontWeight: 'bold',
    fontSize: 18,
    marginLeft: 4,
  },
  emptyTrendText: {
    maxWidth: 92,
    color: '#697386',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'right',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 22,
  },
  summaryCard: {
    width: '47%',
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 16,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 110,
  },
  incomeCard: {
    borderColor: '#27AE60',
  },
  expenseCard: {
    borderColor: '#F2994A',
  },
  summaryLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333',
    marginTop: 8,
    textAlign: 'center',
  },
  summaryAmount: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#222',
    marginTop: 4,
    textAlign: 'center',
  },
});
