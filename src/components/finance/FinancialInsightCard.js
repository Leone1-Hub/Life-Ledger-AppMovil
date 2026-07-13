import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { EXPENSE_CATEGORIES, getExpenseCategoryLabel } from '../../utils/categoryUtils';

const TYPE_STYLES = {
  danger: { color: '#EB5757', bg: '#FDECEC' },
  warning: { color: '#F2994A', bg: '#FEF3E7' },
  info: { color: '#2F80ED', bg: '#EEF5FF' },
  success: { color: '#27AE60', bg: '#E9F7EF' },
};

const TITLE_LABELS = {
  'Spending exceeds income': 'Tus gastos superan tus ingresos',
  'Expenses increased sharply': 'Tus gastos subieron con fuerza',
  'Unusual spending days detected': 'Detectamos días de gasto inusual',
  'Projected to end the month in the red': 'Proyección de cierre en negativo',
  'Your finances look healthy': 'Tus finanzas se ven saludables',
};

function translateTitle(title) {
  if (TITLE_LABELS[title]) return TITLE_LABELS[title];
  if (title?.includes('dominates your spending')) {
    const category = title.replace(' dominates your spending', '');
    return `${getExpenseCategoryLabel(category)} concentra la mayor parte de tus gastos`;
  }
  if (title?.endsWith(' increased')) {
    const category = title.replace(' increased', '');
    return `${getExpenseCategoryLabel(category)} aumentó`;
  }
  return title;
}

function translateMessage(message) {
  return EXPENSE_CATEGORIES.reduce((text, category) => {
    return text.replaceAll(category.value, category.label);
  }, message || '');
}

export default function FinancialInsightCard({ insight }) {
  if (!insight) return null;
  const theme = TYPE_STYLES[insight.type] || TYPE_STYLES.info;

  return (
    <View style={[styles.card, { backgroundColor: theme.bg }]}>
      <View style={[styles.iconBox, { backgroundColor: '#fff' }]}>
        <Ionicons name={insight.icon || 'information-circle-outline'} size={20} color={theme.color} />
      </View>
      <View style={styles.textBox}>
        <Text style={[styles.title, { color: theme.color }]}>{translateTitle(insight.title)}</Text>
        <Text style={styles.message}>{translateMessage(insight.message)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, padding: 12, marginBottom: 10 },
  iconBox: { width: 38, height: 38, borderRadius: 19, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  textBox: { flex: 1 },
  title: { fontSize: 14, fontWeight: '800', marginBottom: 2 },
  message: { fontSize: 12.5, color: '#444444' },
});
