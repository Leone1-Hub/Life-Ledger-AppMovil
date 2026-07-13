import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function OfflineBanner({ visible, pendingCount = 0 }) {
  if (!visible) return null;

  const message = pendingCount > 0
    ? `Sin conexión. ${pendingCount} cambio(s) se sincronizarán al volver la conexión.`
    : 'Sin conexión. El cambio se sincronizará cuando vuelva la conexión.';

  return (
    <View style={styles.banner} accessibilityLabel="Offline banner">
      <Ionicons name="cloud-offline-outline" size={16} color="#fff" />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2994A',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  text: { color: '#fff', fontSize: 12, fontWeight: '700', flex: 1 },
});
