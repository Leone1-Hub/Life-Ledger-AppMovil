import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function ReceiptPreview({ uri, onView, onChange, onRemove }) {
  if (!uri) return null;

  return (
    <View style={styles.row}>
      <TouchableOpacity onPress={onView} disabled={!onView}>
        <Image source={{ uri }} style={styles.thumb} />
      </TouchableOpacity>

      <View style={styles.textBox}>
        <Text style={styles.title}>Comprobante adjunto</Text>
        <Text style={styles.subtitle}>Se asociará al guardar el gasto.</Text>
        <View style={styles.actions}>
          <TouchableOpacity onPress={onView} disabled={!onView} style={styles.actionButton}>
            <Text style={styles.viewText}>Ver</Text>
          </TouchableOpacity>
          {onChange ? (
            <TouchableOpacity onPress={onChange} style={styles.actionButton}>
              <Text style={styles.changeText}>Cambiar</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <TouchableOpacity onPress={onRemove} accessibilityLabel="Eliminar comprobante">
        <Ionicons name="trash-outline" size={20} color="#EB5757" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAFCFF',
    borderWidth: 1,
    borderColor: '#DDE5F0',
    borderRadius: 12,
    padding: 10,
    marginBottom: 14,
  },
  thumb: { width: 46, height: 46, borderRadius: 8, backgroundColor: '#EEF1F6' },
  textBox: { flex: 1, marginLeft: 12 },
  title: { fontSize: 14, fontWeight: '700', color: '#1F2937' },
  subtitle: { fontSize: 12, color: '#697386', marginTop: 2 },
  actions: { flexDirection: 'row', gap: 12, marginTop: 6 },
  actionButton: { paddingVertical: 2 },
  viewText: { fontSize: 12, fontWeight: '800', color: '#2F80ED' },
  changeText: { fontSize: 12, fontWeight: '800', color: '#697386' },
});
