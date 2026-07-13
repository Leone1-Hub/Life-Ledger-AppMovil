import { View, Text, StyleSheet } from 'react-native';

export default function ExchangeRateCard({ rate, date }) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Tipo de cambio</Text>
      <Text style={styles.label}>USD a PEN</Text>
      <Text style={styles.value}>{rate}</Text>
      <Text style={styles.date}>{date}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  value: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f6feb',
    marginBottom: 6,
  },
  date: {
    fontSize: 12,
    color: '#666',
  },
});
