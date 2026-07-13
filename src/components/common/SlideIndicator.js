import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

export default function SlideIndicator({
  totalSlides,
  currentIndex,
  onSelect,
  activeColor = '#2F80ED',
  inactiveColor = '#D6DEEA',
}) {
  return (
    <View style={styles.row}>
      {Array.from({ length: totalSlides }).map((_, index) => {
        const active = index === currentIndex;
        return (
          <Pressable
            key={index}
            style={[styles.dot, active ? styles.dotActive : styles.dotInactive, { backgroundColor: active ? activeColor : inactiveColor }]}
            onPress={onSelect ? () => onSelect(index) : undefined}
            disabled={!onSelect}
            accessibilityRole="button"
            accessibilityLabel={`Ir a la vista ${index + 1}`}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 8,
    backgroundColor: '#fff',
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  dotActive: {
    width: 20,
  },
  dotInactive: {
    width: 8,
  },
});
