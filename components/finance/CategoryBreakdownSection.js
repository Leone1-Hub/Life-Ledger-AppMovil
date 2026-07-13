import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CategoryCard from '../CategoryCard';

function getCategoryIcon(categoryName) {
  const name = String(categoryName || '').toLowerCase();

  if (name.includes('food') || name.includes('dining')) return 'restaurant-outline';
  if (name.includes('shopping')) return 'bag-outline';
  if (name.includes('housing') || name.includes('rent')) return 'home-outline';
  if (name.includes('transport')) return 'car-outline';
  if (name.includes('health')) return 'medkit-outline';
  if (name.includes('salary')) return 'cash-outline';
  if (name.includes('internet')) return 'wifi-outline';

  return 'pricetag-outline';
}

export default function CategoryBreakdownSection({
  selectedFinanceMonth,
  changeFinanceMonth,
  totalExpenses,
  categoryBreakdown,
  formatMoney,
  getMonthLabel,
  bottomSpacing,
}) {
  const sortedCategories = [...categoryBreakdown].sort(
    (a, b) => b.amount - a.amount
  );
  const legendCategories = sortedCategories.slice(0, 3);
  const primaryColor = sortedCategories[0]?.color || '#2F80ED';

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled
      contentContainerStyle={[
        styles.scrollContent,
        { paddingBottom: bottomSpacing },
      ]}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Gastos por categoría</Text>
        <Text style={styles.subtitle}>{getMonthLabel(selectedFinanceMonth)}</Text>
      </View>

      <View style={styles.monthControls}>
        <TouchableOpacity
          style={styles.circleButton}
          onPress={() => changeFinanceMonth(-1)}
        >
          <Ionicons name="chevron-back" size={22} color="#2F80ED" />
        </TouchableOpacity>

        <Text style={styles.monthText}>{getMonthLabel(selectedFinanceMonth)}</Text>

        <TouchableOpacity
          style={styles.circleButton}
          onPress={() => changeFinanceMonth(1)}
        >
          <Ionicons name="chevron-forward" size={22} color="#2F80ED" />
        </TouchableOpacity>
      </View>

      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>GASTOS TOTALES</Text>
        <Text style={styles.totalAmount}>{formatMoney(totalExpenses)}</Text>
      </View>

      <View style={styles.donutCard}>
        <View style={[styles.donutRing, { borderColor: primaryColor }]}>
          <View style={styles.donutCenter}>
            <Text style={styles.donutLabel}>Total</Text>
            <Text style={styles.donutAmount}>{formatMoney(totalExpenses)}</Text>
          </View>
        </View>

        <View style={styles.legendList}>
          {legendCategories.length === 0 ? (
            <Text style={styles.emptyText}>Aún no hay gastos registrados este mes.</Text>
          ) : (
            legendCategories.map((item) => (
              <View key={item.id} style={styles.legendItem}>
                <View
                  style={[
                    styles.legendDot,
                    { backgroundColor: item.color || '#2F80ED' },
                  ]}
                />
                <Text style={styles.legendText}>
                  {item.name} {item.percentage}%
                </Text>
              </View>
            ))
          )}
        </View>
      </View>

      <Text style={styles.listTitle}>Categorías principales</Text>

      {sortedCategories.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>Aún no hay gastos registrados este mes.</Text>
        </View>
      ) : (
        sortedCategories.map((category) => (
          <CategoryCard
            key={category.id}
            icon={category.icon || getCategoryIcon(category.name)}
            name={category.name}
            percentage={category.percentage}
            amount={category.amount}
            color={category.color}
          />
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
    flexGrow: 1,
    backgroundColor: '#fff',
  },
  header: {
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
    fontWeight: '600',
    marginTop: 4,
  },
  monthControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D8E7FF',
    padding: 12,
    marginBottom: 14,
  },
  circleButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EEF5FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222',
  },
  totalCard: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF5FF',
    borderWidth: 1.5,
    borderColor: '#2F80ED',
    borderRadius: 14,
    paddingVertical: 18,
    marginBottom: 16,
  },
  totalLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#697386',
    marginBottom: 6,
  },
  totalAmount: {
    fontSize: 30,
    fontWeight: '800',
    color: '#2F80ED',
  },
  donutCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DADDE5',
    padding: 18,
    alignItems: 'center',
    marginBottom: 18,
  },
  donutRing: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  donutCenter: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#697386',
  },
  donutAmount: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111',
    marginTop: 4,
  },
  legendList: {
    width: '100%',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  legendDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    marginRight: 8,
  },
  legendText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  listTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1F2937',
    marginBottom: 12,
  },
  emptyBox: {
    backgroundColor: '#F5F7FB',
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E6F0',
  },
  emptyText: {
    fontSize: 14,
    color: '#777',
    textAlign: 'center',
  },
});
