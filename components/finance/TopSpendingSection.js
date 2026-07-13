import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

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

export default function TopSpendingSection({ categoryBreakdown, formatMoney }) {
  const topSpending = [...categoryBreakdown]
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 2);

  return (
    <View style={styles.section}>
      <Text style={styles.title}>Mayores gastos</Text>

      {topSpending.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>Aún no hay gastos registrados este mes.</Text>
        </View>
      ) : (
        topSpending.map((item) => (
          <View key={item.id} style={styles.card}>
            <View style={styles.left}>
              <Ionicons
                name={item.icon || getCategoryIcon(item.name)}
                size={30}
                color={item.color || '#2F80ED'}
              />

              <View style={styles.textGroup}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.percent}>{item.percentage}% de los gastos</Text>
              </View>
            </View>

            <Text style={styles.amount}>{formatMoney(item.amount)}</Text>
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111',
    marginBottom: 12,
  },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#DADDE5',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  textGroup: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222',
    marginLeft: 12,
  },
  percent: {
    fontSize: 13,
    color: '#666',
    marginLeft: 12,
    marginTop: 2,
  },
  amount: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#222',
    marginLeft: 12,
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
  },
});
