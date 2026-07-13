import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import EventCard from './EventCard';

const TIMELINE_HOURS = [
  '10:00 AM',
  '12:00 PM',
  '1:00 PM',
  '3:00 PM',
  '5:00 PM',
  '8:00 PM',
];

export default function WeeklyCalendarView({
  currentWeekStart,
  selectedDate,
  setSelectedDate,
  changeWeek,
  getWeekDays,
  getWeekRangeLabel,
  formatDateKey,
  formatWeekDay,
  formatReadableDate,
  getEventsForDate,
  getEventColor,
  getWeeklyTimeRangeLabel,
  getEventIcon,
  onDeleteEvent,
  onCreateEvent,
  bottomSpacing,
}) {
  const weekDays = getWeekDays(currentWeekStart);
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
      <View style={styles.weeklyContainer}>
        <View style={styles.weekHeader}>
          <Text style={styles.weekTitle}>{getWeekRangeLabel()}</Text>

          <View style={styles.weekControls}>
            <TouchableOpacity
              style={styles.circleButton}
              onPress={() => changeWeek(-1)}
            >
              <Ionicons name="chevron-back" size={20} color="#222" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.circleButton}
              onPress={() => changeWeek(1)}
            >
              <Ionicons name="chevron-forward" size={20} color="#222" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.weekDaysRow}>
          {weekDays.map((dayDate) => {
            const isSelected =
              formatDateKey(dayDate) === formatDateKey(selectedDate);
            const dayEvents = getEventsForDate(dayDate).slice(0, 4);

            return (
              <TouchableOpacity
                key={formatDateKey(dayDate)}
                style={[
                  styles.weekDayBox,
                  isSelected && styles.weekDayBoxActive,
                ]}
                onPress={() => setSelectedDate(dayDate)}
              >
                <Text
                  style={[
                    styles.weekDayText,
                    isSelected && styles.weekDayTextActive,
                  ]}
                >
                  {formatWeekDay(dayDate)}
                </Text>

                <Text
                  style={[
                    styles.weekDayNumber,
                    isSelected && styles.weekDayTextActive,
                  ]}
                >
                  {dayDate.getDate()}
                </Text>

                <View style={styles.weekDotsRow}>
                  {dayEvents.map((event, dotIndex) => (
                    <View
                      key={`${event.id || event.title}-${dotIndex}`}
                      style={[
                        styles.weekEventDot,
                        { backgroundColor: getEventColor(event) },
                      ]}
                    />
                  ))}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.weekDivider} />

        <Text style={styles.weekTodayTitle}>Hoy</Text>
        <Text style={styles.weekDateText}>{formatReadableDate(selectedDate)}</Text>

        <View style={styles.timelineContainer}>
          <View style={styles.timelineHours}>
            {TIMELINE_HOURS.map((hour) => (
              <Text key={hour} style={styles.timelineHour}>
                {hour}
              </Text>
            ))}
          </View>

          <View style={styles.timelineLine} />

          <View style={styles.timelineEvents}>
            {selectedEvents.length === 0 ? (
              <View style={styles.noEventsCard}>
                <Ionicons name="calendar-outline" size={24} color="#8A94A6" />
                <Text style={styles.noEventsTitle}>Sin eventos este día</Text>
                <Text style={styles.noEventsText}>
                  Crea un evento para verlo en esta línea de tiempo.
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
                    variant="weekly"
                    getWeeklyTimeRangeLabel={getWeeklyTimeRangeLabel}
                    getEventIcon={getEventIcon}
                    onDelete={onDeleteEvent}
                  />
                );
              })
            )}
          </View>
        </View>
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
  weeklyContainer: {
    flex: 1,
  },
  weekHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  weekTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#222',
  },
  weekControls: {
    flexDirection: 'row',
    gap: 10,
  },
  circleButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#EDEFF3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  weekDaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 25,
  },
  weekDayBox: {
    flex: 1,
    marginHorizontal: 4,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E6F0',
    alignItems: 'center',
    backgroundColor: '#fff',
    minHeight: 62,
  },
  weekDayBoxActive: {
    borderColor: '#2F80ED',
    backgroundColor: '#EEF5FF',
  },
  weekDayText: {
    fontWeight: '700',
    color: '#222',
  },
  weekDayNumber: {
    fontSize: 13,
    fontWeight: '800',
    color: '#222',
    marginTop: 3,
  },
  weekDayTextActive: {
    color: '#2F80ED',
  },
  weekDotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
    minHeight: 8,
  },
  weekEventDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    marginHorizontal: 1.5,
  },
  weekDivider: {
    height: 1,
    backgroundColor: '#222',
    marginBottom: 12,
  },
  weekTodayTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111',
  },
  weekDateText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 20,
    color: '#222',
  },
  timelineContainer: {
    flexDirection: 'row',
    flex: 1,
  },
  timelineHours: {
    width: 65,
  },
  timelineHour: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 28,
    color: '#111',
  },
  timelineLine: {
    width: 2,
    backgroundColor: '#2F80ED',
    marginRight: 16,
  },
  timelineEvents: {
    flex: 1,
  },
  noEventsCard: {
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 18,
    marginTop: 8,
  },
  noEventsTitle: {
    color: '#1F2937',
    fontSize: 15,
    fontWeight: '800',
    marginTop: 8,
  },
  noEventsText: {
    color: '#777',
    marginTop: 4,
    textAlign: 'center',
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
