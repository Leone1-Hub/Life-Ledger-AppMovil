import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import EventCard from './EventCard';
import CalendarDayCell from '../../src/components/calendar/CalendarDayCell';

const WEEK_DAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

function formatSelectedDate(dateObj) {
  return dateObj.toLocaleDateString('es-PE', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function MonthlyCalendarView({
  selectedDate,
  changeMonth,
  setSelectedDate,
  getCalendarDays,
  formatDateKey,
  formatMonthYear,
  getEventsForDate,
  getEventColor,
  getStartTimeLabel,
  onDeleteEvent,
  onCreateEvent,
  bottomSpacing,
}) {
  const selectedEvents = getEventsForDate(selectedDate);

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled
      contentContainerStyle={[
        styles.scrollContent,
        { paddingBottom: bottomSpacing },
      ]}
    >
      <View style={styles.monthHeader}>
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => changeMonth(-1)}
        >
          <Ionicons name="chevron-back" size={22} color="#2F80ED" />
        </TouchableOpacity>

        <Text style={styles.monthTitle}>{formatMonthYear()}</Text>

        <TouchableOpacity
          style={styles.navButton}
          onPress={() => changeMonth(1)}
        >
          <Ionicons name="chevron-forward" size={22} color="#2F80ED" />
        </TouchableOpacity>
      </View>

      <View style={styles.calendarCard}>
        <View style={styles.weekHeader}>
          {WEEK_DAYS.map((day) => (
            <Text key={day} style={styles.weekDay}>
              {day}
            </Text>
          ))}
        </View>

        <View style={styles.calendarGrid}>
          {getCalendarDays().map((dayDate, index) => {
            if (!dayDate) {
              return <View key={`empty-${index}`} style={styles.calendarDay} />;
            }

            const dateKey = formatDateKey(dayDate);
            const isSelected = dateKey === formatDateKey(selectedDate);
            const dotColors = getEventsForDate(dayDate)
              .slice(0, 4)
              .map((event) => getEventColor(event));

            return (
              <CalendarDayCell
                key={dateKey}
                day={dayDate.getDate()}
                isSelected={isSelected}
                dotColors={dotColors}
                onPress={() => setSelectedDate(dayDate)}
              />
            );
          })}
        </View>
      </View>

      <View style={styles.eventsHeader}>
        <Text style={styles.eventsTitle}>Eventos</Text>
        <Text style={styles.selectedDateText}>
          {formatSelectedDate(selectedDate)}
        </Text>
      </View>

      <View style={styles.eventsList}>
        {selectedEvents.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="calendar-outline" size={24} color="#8A94A6" />
            <Text style={styles.emptyTitle}>Sin eventos este día</Text>
            <Text style={styles.emptyText}>
              Crea un evento para que aparezca en tu calendario.
            </Text>
            {onCreateEvent ? (
              <TouchableOpacity style={styles.emptyButton} onPress={onCreateEvent}>
                <Text style={styles.emptyButtonText}>Crear evento</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ) : (
          selectedEvents.map((event, index) => {
            const color = getEventColor(event);

            return (
              <EventCard
                key={`${event.id || event.title}-${index}`}
                event={event}
                color={color}
                variant="monthly"
                getStartTimeLabel={getStartTimeLabel}
                onDelete={onDeleteEvent}
              />
            );
          })
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
    flexGrow: 1,
    backgroundColor: '#fff',
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  navButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#D8E7FF',
  },
  monthTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1F2937',
  },
  calendarCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  weekHeader: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  weekDay: {
    width: '14.2857%',
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '800',
    color: '#8A94A6',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarDay: {
    width: '14.28%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    marginVertical: 2,
  },
  dayContent: {
    width: 42,
    height: 44,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedCalendarDay: {
    backgroundColor: '#2F80ED',
  },
  calendarDayText: {
    color: '#333',
    fontSize: 13,
    fontWeight: '700',
  },
  selectedCalendarDayText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 3,
    minHeight: 8,
  },
  eventDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    marginHorizontal: 1.5,
  },
  eventsHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 22,
    marginBottom: 10,
  },
  eventsTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1F2937',
  },
  selectedDateText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#697386',
  },
  eventsList: {
    gap: 10,
  },
  emptyCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1F2937',
    marginTop: 8,
  },
  emptyText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#697386',
    textAlign: 'center',
    marginTop: 4,
  },
  emptyButton: {
    backgroundColor: '#2F80ED',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 9,
    marginTop: 12,
  },
  emptyButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '800',
  },
});
