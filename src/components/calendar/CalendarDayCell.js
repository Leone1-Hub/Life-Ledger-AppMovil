import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function CalendarDayCell({
  day,
  isSelected = false,
  dotColors = [],
  onPress,
}) {
  return (
    <TouchableOpacity
      style={styles.calendarDayCell}
      activeOpacity={0.8}
      onPress={onPress}
      accessibilityLabel={`Día ${day}${isSelected ? ', seleccionado' : ''}`}
    >
      <View style={[styles.dayNumberCircle, isSelected && styles.dayNumberCircleSelected]}>
        <Text style={[styles.dayNumberText, isSelected && styles.dayNumberTextSelected]}>
          {day}
        </Text>
      </View>

      <View style={styles.dotsRow}>
        {dotColors.slice(0, 4).map((color, index) => (
          <View key={index} style={[styles.dot, { backgroundColor: color }]} />
        ))}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  calendarDayCell: {
    width: '14.2857%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayNumberCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayNumberCircleSelected: {
    backgroundColor: '#2F80ED',
  },
  dayNumberText: {
    textAlign: 'center',
    includeFontPadding: false,
    textAlignVertical: 'center',
    lineHeight: 20,
    fontSize: 14,
    fontWeight: '700',
    color: '#333333',
  },
  dayNumberTextSelected: {
    color: '#FFFFFF',
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 7,
    marginTop: 2,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginHorizontal: 1.5,
  },
});
