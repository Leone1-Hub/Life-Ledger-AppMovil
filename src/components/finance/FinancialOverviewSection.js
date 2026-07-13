import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFinancialOverview } from '../../hooks/useFinancialOverview';
import { formatMoney } from '../../utils/moneyUtils';
import {
  getExpenseCategoryLabel,
  getIncomeSourceLabel,
} from '../../utils/categoryUtils';
import TrendBarChart from './TrendBarChart';
import TrendFilterModal from './TrendFilterModal';
import FinancialHealthCard from './FinancialHealthCard';
import FinancialInsightCard from './FinancialInsightCard';
import ReceiptViewerModal from '../receipts/ReceiptViewerModal';

const RANGE_LABEL = {
  '7d': 'Últimos 7 días',
  '30d': 'Últimos 30 días',
  month: 'Mes actual',
};

function hasMovement(series = []) {
  return series.some((item) => Number(item.income || 0) > 0 || Number(item.expense || 0) > 0);
}

function formatShortDate(value) {
  if (!value) return '';
  const [year, month, day] = String(value).slice(0, 10).split('-').map(Number);
  if (!year || !month || !day) return String(value).slice(0, 10);
  return new Date(year, month - 1, day).toLocaleDateString('es-PE', {
    day: 'numeric',
    month: 'short',
  });
}

function getTransactionTitle(tx) {
  return tx.type === 'income'
    ? getIncomeSourceLabel(tx.title)
    : getExpenseCategoryLabel(tx.title);
}

export default function FinancialOverviewSection({ bottomSpacing = 40 }) {
  const { range, changeRange, overview, health, loading, error, reload } = useFinancialOverview();
  const { width } = useWindowDimensions();
  const [filterVisible, setFilterVisible] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const receiptLabel = width < 380 ? 'Comprobante' : 'Ver comprobante';

  const series = overview?.series || [];
  const recentTransactions = overview?.recentTransactions || [];
  const hasRangeData = hasMovement(series);
  const hasAnyData =
    hasRangeData ||
    recentTransactions.length > 0 ||
    Number(overview?.totalBalance || 0) !== 0;
  const hasHealthData =
    Number(health?.totalIncome || 0) > 0 ||
    Number(health?.totalExpenses || 0) > 0 ||
    Number(health?.balance || 0) !== 0;

  const periodTotals = useMemo(() => {
    return series.reduce(
      (totals, item) => ({
        income: totals.income + Number(item.income || 0),
        expense: totals.expense + Number(item.expense || 0),
      }),
      { income: 0, expense: 0 }
    );
  }, [series]);

  const trendDir = overview?.trendDirection;
  const trendColor = trendDir === 'down' ? '#EB5757' : '#27AE60';
  const trendArrow = trendDir === 'down' ? 'arrow-down' : 'arrow-up';

  if (loading && !overview) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2F80ED" />
        <Text style={styles.loadingText}>Cargando resumen financiero...</Text>
      </View>
    );
  }

  if (error && !overview) {
    return (
      <View style={styles.centered}>
        <Ionicons name="cloud-offline-outline" size={40} color="#EB5757" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={reload}
          accessibilityLabel="Reintentar carga del resumen financiero"
        >
          <Text style={styles.retryText}>Reintentar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{ padding: 18, paddingBottom: bottomSpacing }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.balanceCard}>
        <View style={styles.balanceAccent} />
        <View style={styles.balanceHeader}>
          <View style={styles.balanceIcon}>
            <Ionicons name="wallet-outline" size={20} color="#2F80ED" />
          </View>
          <Text style={styles.balanceLabel}>Balance total</Text>
        </View>

        <Text style={styles.balanceValue}>{formatMoney(overview?.totalBalance || 0)}</Text>

        {hasRangeData ? (
          <View style={styles.trendRow}>
            <Ionicons name={trendArrow} size={14} color={trendColor} />
            <Text style={[styles.trendText, { color: trendColor }]}>
              {overview?.trendPercentage || 0}% frente al periodo anterior
            </Text>
          </View>
        ) : (
          <Text style={styles.balanceHint}>
            Registra ingresos o gastos para ver la tendencia de este periodo.
          </Text>
        )}
      </View>

      <View style={styles.periodSummary}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Ingresos del periodo</Text>
          <Text style={[styles.summaryValue, { color: '#27AE60' }]}>
            {formatMoney(periodTotals.income)}
          </Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Gastos del periodo</Text>
          <Text style={[styles.summaryValue, { color: '#EB5757' }]}>
            {formatMoney(periodTotals.expense)}
          </Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Tendencia reciente</Text>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setFilterVisible(true)}
          accessibilityLabel="Abrir filtro de tendencia"
        >
          <Ionicons name="filter-outline" size={16} color="#2F80ED" />
          <Text style={styles.filterText}>{RANGE_LABEL[range]}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <TrendBarChart series={hasRangeData ? series : []} />
      </View>

      <Text style={styles.sectionTitle}>Transacciones recientes</Text>
      <View style={styles.card}>
        {recentTransactions.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="receipt-outline" size={24} color="#8A94A6" />
            <Text style={styles.empty}>Aún no hay transacciones para mostrar.</Text>
          </View>
        ) : (
          recentTransactions.map((tx) => {
            const isIncome = tx.type === 'income';
            const hasReceipt = !isIncome && Boolean(tx.receiptUrl);
            return (
              <View key={`${tx.type}-${tx.id}`} style={styles.txRow}>
                <View
                  style={[
                    styles.txIcon,
                    { backgroundColor: isIncome ? '#E9F7EF' : '#FDECEC' },
                  ]}
                >
                  <Ionicons
                    name={isIncome ? 'arrow-down' : 'arrow-up'}
                    size={16}
                    color={isIncome ? '#27AE60' : '#EB5757'}
                  />
                </View>
                <View style={styles.txTextBox}>
                  <Text style={styles.txTitle}>{getTransactionTitle(tx)}</Text>
                  <Text style={styles.txDate}>{formatShortDate(tx.date)}</Text>
                </View>
                <View style={[styles.txRightColumn, hasReceipt && styles.txRightColumnWithAction]}>
                  <Text style={[styles.txAmount, { color: isIncome ? '#27AE60' : '#EB5757' }]}>
                    {isIncome ? '+' : '-'}{formatMoney(tx.amountPEN)}
                  </Text>
                  {hasReceipt ? (
                    <TouchableOpacity
                      style={styles.txReceiptButton}
                      onPress={() => setSelectedReceipt(tx.receiptUrl)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Ionicons name="receipt-outline" size={13} color="#2F80ED" />
                      <Text style={styles.txReceiptText} numberOfLines={1}>
                        {receiptLabel}
                      </Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              </View>
            );
          })
        )}
      </View>

      <FinancialHealthCard health={health} hasData={hasHealthData} />

      <Text style={styles.sectionTitle}>Recomendaciones</Text>
      <View>
        {!hasAnyData ? (
          <View style={styles.card}>
            <Text style={styles.empty}>
              Agrega tus primeros movimientos para recibir recomendaciones financieras.
            </Text>
          </View>
        ) : (health?.insights || []).length === 0 ? (
          <View style={styles.card}>
            <Text style={styles.empty}>Sin alertas por ahora.</Text>
          </View>
        ) : (
          health.insights.map((insight) => (
            <FinancialInsightCard key={insight.id} insight={insight} />
          ))
        )}
      </View>

      <TrendFilterModal
        visible={filterVisible}
        selected={range}
        onSelect={changeRange}
        onClose={() => setFilterVisible(false)}
      />

      <ReceiptViewerModal
        visible={Boolean(selectedReceipt)}
        receiptUrl={selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#fff' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  loadingText: { marginTop: 12, color: '#666666' },
  errorText: { marginTop: 12, color: '#EB5757', textAlign: 'center' },
  retryButton: {
    marginTop: 16,
    backgroundColor: '#2F80ED',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryText: { color: '#fff', fontWeight: '700' },
  balanceCard: {
    backgroundColor: '#FAFCFF',
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: '#D8E7FF',
    marginBottom: 14,
    overflow: 'hidden',
  },
  balanceAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 5,
    backgroundColor: '#2F80ED',
  },
  balanceHeader: { flexDirection: 'row', alignItems: 'center' },
  balanceIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#EEF5FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  balanceLabel: { color: '#374151', fontSize: 13, fontWeight: '800' },
  balanceValue: { color: '#111111', fontSize: 32, fontWeight: '900', marginTop: 12 },
  trendRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  trendText: { fontSize: 13, fontWeight: '700', marginLeft: 4 },
  balanceHint: { color: '#697386', fontSize: 12, lineHeight: 17, marginTop: 8 },
  periodSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EEF1F6',
    padding: 14,
    marginBottom: 16,
  },
  summaryItem: { flex: 1 },
  summaryDivider: { width: 1, height: 42, backgroundColor: '#EEF1F6', marginHorizontal: 12 },
  summaryLabel: { color: '#697386', fontSize: 12, fontWeight: '700', marginBottom: 4 },
  summaryValue: { fontSize: 16, fontWeight: '900' },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111111',
    marginBottom: 10,
    marginTop: 4,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF5FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  filterText: { color: '#2F80ED', fontWeight: '700', fontSize: 12, marginLeft: 4 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EEF1F6',
    marginBottom: 16,
  },
  emptyBox: { alignItems: 'center', paddingVertical: 12 },
  empty: { color: '#666666', textAlign: 'center', paddingVertical: 8, lineHeight: 18 },
  txRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F5FA',
  },
  txIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  txTextBox: { flex: 1, paddingRight: 8 },
  txTitle: { fontSize: 14, fontWeight: '700', color: '#222222' },
  txDate: { fontSize: 11, color: '#666666', marginTop: 1 },
  txRightColumn: {
    alignItems: 'flex-end',
    justifyContent: 'flex-start',
    maxWidth: 132,
  },
  txRightColumnWithAction: {
    justifyContent: 'space-between',
    minHeight: 50,
  },
  txReceiptButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
    paddingVertical: 4,
    paddingHorizontal: 2,
    minHeight: 28,
  },
  txReceiptText: { color: '#2F80ED', fontSize: 13, fontWeight: '600', flexShrink: 1 },
  txAmount: { fontSize: 14, fontWeight: '800' },
});
