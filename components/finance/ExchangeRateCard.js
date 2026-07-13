import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function ExchangeRateCard({
  exchangeRates,
  loading,
  error,
  isExchangeRateFromToday,
}) {
  if (loading) {
    return <Text style={styles.statusText}>Cargando tipo de cambio...</Text>;
  }

  if (error) {
    return <Text style={styles.statusText}>{error}</Text>;
  }

  if (!exchangeRates) {
    return null;
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Tipo de cambio</Text>
      <Text style={styles.label}>USD a PEN</Text>
      <Text style={styles.value}>S/ {exchangeRates.pen}</Text>
      <Text style={styles.status}>
        {isExchangeRateFromToday() ? 'Actualizado hoy' : 'Última tasa disponible'}
      </Text>
      <Text style={styles.source}>
        Fuente: {exchangeRates.source || 'API'}
      </Text>
      <Text style={styles.date}>Fecha: {exchangeRates.date}</Text>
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
    color: '#222',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
    color: '#222',
  },
  value: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f6feb',
    marginBottom: 6,
  },
  status: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  date: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  source: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  statusText: {
    marginBottom: 16,
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
});
