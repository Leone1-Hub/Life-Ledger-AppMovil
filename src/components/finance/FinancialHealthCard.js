import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { formatMoney } from '../../utils/moneyUtils';

const LEVEL_COLORS = {
  Excellent: '#27AE60',
  Good: '#2F80ED',
  'Needs Attention': '#F2994A',
  Critical: '#EB5757',
};

const LEVEL_LABELS = {
  Excellent: 'Excelente',
  Good: 'Buena',
  'Needs Attention': 'Requiere atención',
  Critical: 'Crítica',
};

export default function FinancialHealthCard({ health, hasData = true }) {
  if (!health) return null;

  if (!hasData) {
    return (
      <View style={styles.card}>
        <Text style={styles.title}>Salud financiera</Text>
        <Text style={styles.emptyText}>
          Registra ingresos o gastos para calcular tu salud financiera.
        </Text>
      </View>
    );
  }

  const color = LEVEL_COLORS[health.level] || '#2F80ED';
  const levelLabel = LEVEL_LABELS[health.level] || health.level;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Salud financiera</Text>
      <View style={styles.row}>
        <View style={[styles.scoreCircle, { borderColor: color }]}>
          <Text style={[styles.scoreValue, { color }]}>{health.score}</Text>
          <Text style={styles.scoreMax}>/ 100</Text>
        </View>
        <View style={styles.meta}>
          <Text style={[styles.level, { color }]}>{levelLabel}</Text>
          <Text style={styles.metaLine}>Tasa de ahorro: {health.savingsRate}%</Text>
          <Text style={styles.metaLine}>
            Proyección fin de mes: {formatMoney(health.projectedEndOfMonthBalance)}
          </Text>
        </View>
      </View>
      {/* Progress bar */}
      <View style={styles.barBackground}>
        <View style={[styles.barFill, { width: `${health.score}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#EEF5FF', marginBottom: 16 },
  title: { fontSize: 16, fontWeight: '800', color: '#111111', marginBottom: 12 },
  emptyText: { color: '#666666', fontSize: 13, lineHeight: 18 },
  row: { flexDirection: 'row', alignItems: 'center' },
  scoreCircle: { width: 84, height: 84, borderRadius: 42, borderWidth: 5, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  scoreValue: { fontSize: 26, fontWeight: '900' },
  scoreMax: { fontSize: 11, color: '#666666' },
  meta: { flex: 1 },
  level: { fontSize: 18, fontWeight: '800', marginBottom: 4 },
  metaLine: { fontSize: 12, color: '#666666', marginTop: 2 },
  barBackground: { height: 8, borderRadius: 4, backgroundColor: '#EEF1F6', marginTop: 14, overflow: 'hidden' },
  barFill: { height: 8, borderRadius: 4 },
});
