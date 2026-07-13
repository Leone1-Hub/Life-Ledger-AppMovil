import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getPriorityLabel } from '../../src/constants/statusColors';

export default function EventCard({
  event,
  color,
  variant,
  getStartTimeLabel,
  getWeeklyTimeRangeLabel,
  getEventIcon,
  onDelete,
}) {
  const label = event.priority
    ? getPriorityLabel(event.priority)
    : event.type === 'event'
      ? 'Evento'
      : 'Evento';
  const title = event.title || event.category || event.source || 'Evento';
  const canDelete = Boolean(event.isStored && onDelete);

  if (variant === 'weekly') {
    const timeRange = getWeeklyTimeRangeLabel(event);

    return (
      <View style={[styles.weekCard, { borderColor: color }]}>
        <View style={styles.weekHeader}>
          <View style={styles.weekHeaderText}>
            <Text style={[styles.weekTag, { color }]}>{label}</Text>
            <Text style={styles.weekTitle}>{title}</Text>
          </View>

          <View style={styles.weekActions}>
            <Ionicons name={getEventIcon(event)} size={24} color={color} />
            {canDelete ? (
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => onDelete(event)}
                accessibilityLabel="Eliminar evento"
              >
                <Ionicons name="trash-outline" size={18} color="#EB5757" />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        {timeRange ? <Text style={styles.weekTime}>{timeRange}</Text> : null}

        {event.amount ? (
          <Text style={[styles.weekAmount, { color }]}>{event.amount}</Text>
        ) : null}

        {event.notes ? (
          <Text style={styles.weekNotes}>{event.notes}</Text>
        ) : null}
      </View>
    );
  }

  const startTime = getStartTimeLabel(event);

  return (
    <View style={styles.monthCard}>
      <View style={[styles.monthAccent, { backgroundColor: color }]} />

      <View style={styles.monthContent}>
        <View style={styles.monthTopRow}>
          <Text style={[styles.monthType, { color }]}>{label}</Text>
          <View style={styles.monthActions}>
            {startTime ? <Text style={styles.monthDetail}>{startTime}</Text> : null}
            {canDelete ? (
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => onDelete(event)}
                accessibilityLabel="Eliminar evento"
              >
                <Ionicons name="trash-outline" size={18} color="#EB5757" />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        <Text style={styles.monthTitle}>{title}</Text>

        {event.amount ? (
          <Text style={[styles.monthAmount, { color }]}>{event.amount}</Text>
        ) : null}

        {event.isStored && event.notes ? (
          <Text style={styles.monthNotes}>{event.notes}</Text>
        ) : null}

        {event.isStored ? (
          <Text style={styles.reminderText}>
            Recordatorio: {event.reminderEnabled ? 'Activado' : 'Desactivado'}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  monthCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 7,
    elevation: 2,
  },
  monthAccent: {
    width: 5,
  },
  monthContent: {
    flex: 1,
    padding: 14,
  },
  monthTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  monthType: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  monthDetail: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4B5563',
  },
  monthActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1F2937',
  },
  monthAmount: {
    fontSize: 14,
    fontWeight: '800',
    marginTop: 4,
  },
  monthNotes: {
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 18,
    marginTop: 6,
  },
  reminderText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#697386',
    marginTop: 8,
  },
  weekCard: {
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
  },
  weekHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  weekHeaderText: {
    flex: 1,
    paddingRight: 10,
  },
  weekActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  deleteButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF4F4',
  },
  weekTag: {
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  weekTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111',
    marginTop: 3,
  },
  weekTime: {
    fontSize: 13,
    color: '#222',
    marginTop: 3,
  },
  weekAmount: {
    marginTop: 4,
    fontSize: 15,
    fontWeight: 'bold',
  },
  weekNotes: {
    marginTop: 6,
    fontSize: 12,
    color: '#666',
  },
});
