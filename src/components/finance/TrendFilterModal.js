// Modal de filtro para el rango del gráfico de tendencias.
import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const OPTIONS = [
  { value: '7d', label: 'Últimos 7 días' },
  { value: '30d', label: 'Últimos 30 días' },
  { value: 'month', label: 'Mes actual' },
];

export default function TrendFilterModal({ visible, selected, onSelect, onClose }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>Filtrar periodo</Text>
            <TouchableOpacity onPress={onClose} accessibilityLabel="Cerrar filtro">
              <Ionicons name="close" size={22} color="#111" />
            </TouchableOpacity>
          </View>
          {OPTIONS.map((option) => {
            const active = option.value === selected;
            return (
              <TouchableOpacity
                key={option.value}
                style={[styles.row, active && styles.rowActive]}
                onPress={() => { onSelect(option.value); onClose(); }}
                accessibilityLabel={`Filtrar por ${option.label}`}
              >
                <Text style={[styles.rowText, active && styles.rowTextActive]}>{option.label}</Text>
                {active && <Ionicons name="checkmark-circle" size={20} color="#2F80ED" />}
              </TouchableOpacity>
            );
          })}
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', padding: 24 },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 18 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  title: { fontSize: 18, fontWeight: '800', color: '#111111' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 12, borderRadius: 12 },
  rowActive: { backgroundColor: '#EEF5FF' },
  rowText: { fontSize: 15, color: '#222222', fontWeight: '600' },
  rowTextActive: { color: '#2F80ED' },
});
