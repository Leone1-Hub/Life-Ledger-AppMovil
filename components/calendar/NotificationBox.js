import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function NotificationBox({ eventsCount }) {
  const message =
    eventsCount > 0
      ? `Tienes ${eventsCount} evento${eventsCount === 1 ? '' : 's'} guardado${eventsCount === 1 ? '' : 's'}`
      : 'No hay notificaciones nuevas';

  return (
    <View style={styles.notificationBox}>
      <Text style={styles.notificationText}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  notificationBox: {
    backgroundColor: '#F5F7FB',
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E6F0',
  },
  notificationText: {
    color: '#333',
    fontSize: 14,
  },
});
