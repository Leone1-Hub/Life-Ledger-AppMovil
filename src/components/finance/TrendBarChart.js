import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { formatMoney } from '../../utils/moneyUtils';

const MAX_BAR_HEIGHT = 120;
const MIN_VISIBLE_HEIGHT = 4;

export default function TrendBarChart({ series = [] }) {
  const [selectedIndex, setSelectedIndex] = useState(null);

  if (!series.length) {
    return <Text style={styles.empty}>No hay datos para este periodo.</Text>;
  }

  const maxAbs = Math.max(...series.map((d) => Math.abs(d.net)), 1);
  const selected = selectedIndex != null ? series[selectedIndex] : null;

  return (
    <View>
      <View style={styles.tooltipRow}>
        {selected ? (
          <Text style={styles.tooltipText}>
            {selected.label}: <Text style={{ color: selected.net >= 0 ? '#2F80ED' : '#EB5757' }}>{formatMoney(selected.net)}</Text>
          </Text>
        ) : (
          <Text style={styles.tooltipHint}>Toca una barra para ver el monto</Text>
        )}
      </View>

      <View style={styles.chartRow}>
        {series.map((point, index) => {
          const height = Math.max(MIN_VISIBLE_HEIGHT, (Math.abs(point.net) / maxAbs) * MAX_BAR_HEIGHT);
          const isPositive = point.net >= 0;
          const isSelected = index === selectedIndex;
          return (
            <TouchableOpacity
              key={point.date}
              style={styles.barColumn}
              onPress={() => setSelectedIndex(isSelected ? null : index)}
              accessibilityLabel={`${point.label}, balance neto ${point.net}`}
            >
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.bar,
                    { height, backgroundColor: isPositive ? '#2F80ED' : '#EB5757', opacity: isSelected ? 1 : 0.85 },
                  ]}
                />
              </View>
              <Text style={[styles.barLabel, isSelected && styles.barLabelActive]} numberOfLines={1}>
                {point.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { textAlign: 'center', color: '#666666', paddingVertical: 24 },
  tooltipRow: { minHeight: 22, marginBottom: 8, alignItems: 'center' },
  tooltipText: { fontSize: 13, fontWeight: '700', color: '#111111' },
  tooltipHint: { fontSize: 12, color: '#666666' },
  chartRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: MAX_BAR_HEIGHT + 28 },
  barColumn: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  barTrack: { height: MAX_BAR_HEIGHT, justifyContent: 'flex-end' },
  bar: { width: 14, borderRadius: 6 },
  barLabel: { fontSize: 10, color: '#666666', marginTop: 6 },
  barLabelActive: { color: '#2F80ED', fontWeight: '800' },
});
