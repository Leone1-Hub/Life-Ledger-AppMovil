import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function EmptyState({
  icon = 'file-tray-outline',
  title = 'Nothing here yet',
  subtitle,
}) {
  return (
    <View style={styles.container}>
      <Ionicons name={icon} size={34} color="#9AA4B2" />
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
  },
  title: {
    marginTop: 8,
    fontSize: 14,
    color: '#697386',
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 4,
    fontSize: 12,
    color: '#9AA4B2',
    textAlign: 'center',
  },
});
