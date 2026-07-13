import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Dimensions, View, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import CalendarHeader from '../components/calendar/CalendarHeader';
import MonthlyCalendarView from '../components/calendar/MonthlyCalendarView';
import WeeklyCalendarView from '../components/calendar/WeeklyCalendarView';
import NotificationBox from '../components/calendar/NotificationBox';
import {
  useCalendarEvents,
  getEventColor,
  getEventIcon,
} from '../src/hooks/useCalendarEvents';
import SlideIndicator from '../src/components/common/SlideIndicator';
import { useAuth } from '../src/hooks/useAuth';
import { useNotifications } from '../src/hooks/useNotifications';
import { deleteEvent } from '../src/services/eventService';
import {
  formatDateKey,
  parseDateFromString,
  formatTimeToAMPM,
} from '../src/utils/dateUtils';

const { width } = Dimensions.get('window');
const CALENDAR_PAGES = 2;

const MONTH_NAMES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const INITIAL_DATE = new Date();

// ---- View helpers (week navigation + time labels) ----

const getStartOfWeek = (dateObj) => {
  const date = new Date(dateObj);
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + diff);
  return date;
};

const getWeekDays = (weekStartDate) => {
  return Array.from({ length: 5 }).map((_, index) => {
    const date = new Date(weekStartDate);
    date.setDate(weekStartDate.getDate() + index);
    return date;
  });
};

const formatWeekDay = (dateObj) => {
  return dateObj.toLocaleDateString('es-PE', { weekday: 'short' });
};

const formatReadableDate = (dateObj) => {
  return dateObj.toLocaleDateString('es-PE', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

const getStartTimeLabel = (event) => {
  if (event.time) {
    return event.time.split('-')[0].trim();
  }

  if (event.date) {
    const parts = event.date.split(' ');
    const timePart = parts[1];

    if (timePart) {
      const [hour, minute] = timePart.split(':').map(Number);
      return formatTimeToAMPM(hour, minute || 0);
    }
  }

  return '';
};

const addMinutesToTime = (dateObj, minutesToAdd) => {
  const newDate = new Date(dateObj);
  newDate.setMinutes(newDate.getMinutes() + minutesToAdd);
  return newDate;
};

const parseEventDateTime = (event) => {
  if (!event.date) {
    return null;
  }

  const [datePart, timePart] = event.date.split(' ');

  if (!datePart || !timePart) {
    return null;
  }

  const [year, month, day] = datePart.split('-').map(Number);
  const [hour, minute] = timePart.split(':').map(Number);

  if (!year || !month || !day || Number.isNaN(hour)) {
    return null;
  }

  return new Date(year, month - 1, day, hour, minute || 0);
};

const getWeeklyTimeRangeLabel = (event) => {
  if (event.time && event.time.includes('-')) {
    return event.time;
  }

  if (event.time) {
    return event.time;
  }

  const parsedDate = parseEventDateTime(event);

  if (!parsedDate) {
    return '';
  }

  const endDate = addMinutesToTime(parsedDate, event.durationMinutes || 60);

  return `${formatTimeToAMPM(
    parsedDate.getHours(),
    parsedDate.getMinutes()
  )} - ${formatTimeToAMPM(endDate.getHours(), endDate.getMinutes())}`;
};

export default function CalendarScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const pagerRef = useRef(null);
  const { user } = useAuth();
  const { cancelNotification } = useNotifications();
  const [currentMonth, setCurrentMonth] = useState(
    new Date(INITIAL_DATE.getFullYear(), INITIAL_DATE.getMonth(), 1)
  );
  const [selectedDate, setSelectedDate] = useState(INITIAL_DATE);
  const [currentWeekStart, setCurrentWeekStart] = useState(
    getStartOfWeek(INITIAL_DATE)
  );
  const [showNotifications, setShowNotifications] = useState(false);
  const [activePage, setActivePage] = useState(0);

  const handleSelectDate = (dateObj) => {
    setSelectedDate(dateObj);
    setCurrentWeekStart(getStartOfWeek(dateObj));
  };

  const autoSelectNextEventDay = useCallback((eventsList, monthDate) => {
    const eventsToCheck = eventsList || [];

    if (eventsToCheck.length === 0) {
      return;
    }

    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();

    const eventsInMonth = eventsToCheck
      .map((event) => {
        const eventDate = parseDateFromString(event.date);
        return {
          ...event,
          parsedDate: eventDate,
        };
      })
      .filter((event) => {
        return (
          event.parsedDate &&
          event.parsedDate.getFullYear() === year &&
          event.parsedDate.getMonth() === month
        );
      })
      .sort((a, b) => a.parsedDate - b.parsedDate);

    if (eventsInMonth.length === 0) {
      return;
    }

    const today = new Date();
    const todayKey = formatDateKey(today);
    const upcomingEvent = eventsInMonth.find((event) => {
      return formatDateKey(event.parsedDate) >= todayKey;
    });
    const eventToSelect = upcomingEvent || eventsInMonth[0];

    setSelectedDate(eventToSelect.parsedDate);
    setCurrentWeekStart(getStartOfWeek(eventToSelect.parsedDate));
  }, []);

  // Events now come from the REST API + AsyncStorage cache through the hook.
  const { storedEvents, getEventsForDate, loadEvents } = useCalendarEvents();
  const userId = user?.id || user?.uid || null;

  // Keep the original behavior: jump to the next event day when data loads.
  useEffect(() => {
    autoSelectNextEventDay(storedEvents, currentMonth);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storedEvents]);

  const getCalendarDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const firstWeekDay = new Date(year, month, 1).getDay();
    const days = [];

    for (let i = 0; i < firstWeekDay; i += 1) {
      days.push(null);
    }

    for (let day = 1; day <= totalDays; day += 1) {
      days.push(new Date(year, month, day));
    }

    const emptyDaysAtEnd = (7 - (days.length % 7)) % 7;

    for (let i = 0; i < emptyDaysAtEnd; i += 1) {
      days.push(null);
    }

    return days;
  };

  const handleDeleteEvent = useCallback(
    (event) => {
      if (!event?.isStored || !userId) return;

      Alert.alert('Eliminar evento', '¿Deseas eliminar este evento?', [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              const notificationId = await deleteEvent(userId, event.id);
              await cancelNotification(notificationId || event.notificationId);
              await loadEvents();
            } catch (error) {
              Alert.alert('No se pudo eliminar el evento', 'Verifica tu conexión e inténtalo nuevamente.');
            }
          },
        },
      ]);
    },
    [cancelNotification, loadEvents, userId]
  );

  const changeMonth = (direction) => {
    setCurrentMonth((prev) => {
      const newMonth = new Date(prev);
      newMonth.setMonth(prev.getMonth() + direction);

      const firstDayOfNewMonth = new Date(
        newMonth.getFullYear(),
        newMonth.getMonth(),
        1
      );

      handleSelectDate(firstDayOfNewMonth);

      setTimeout(() => {
        autoSelectNextEventDay(storedEvents, newMonth);
      }, 0);

      return newMonth;
    });
  };

  const changeWeek = (direction) => {
    setCurrentWeekStart((prev) => {
      const newWeek = new Date(prev);
      newWeek.setDate(prev.getDate() + direction * 7);

      const newSelectedDate = new Date(newWeek);
      setSelectedDate(newSelectedDate);

      return newWeek;
    });
  };

  const getWeekRangeLabel = () => {
    const start = new Date(currentWeekStart);
    const end = new Date(currentWeekStart);
    end.setDate(start.getDate() + 6);

    return `Semana ${start.getDate()}-${end.getDate()}`;
  };

  const formatMonthYear = () => {
    return `${MONTH_NAMES[currentMonth.getMonth()]} ${currentMonth.getFullYear()}`;
  };

  const bottomSpacing = Math.max(insets.bottom + 72, 88);

  const handleScroll = (event) => {
    const page = Math.round(event.nativeEvent.contentOffset.x / width);
    if (page !== activePage) setActivePage(page);
  };

  const handleSelectPage = (index) => {
    pagerRef.current?.scrollTo({ x: width * index, animated: true });
    setActivePage(index);
  };

  const handleCreateEvent = () => {
    navigation.getParent()?.navigate('AddNew');
  };

  return (
    <SafeAreaView style={styles.container}>
      <CalendarHeader
        navigation={navigation}
        showNotifications={showNotifications}
        setShowNotifications={setShowNotifications}
      />

      {showNotifications && <NotificationBox eventsCount={storedEvents.length} />}

      <ScrollView
        ref={pagerRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        style={styles.horizontalPager}
      >
        <View style={styles.page}>
          <MonthlyCalendarView
            currentMonth={currentMonth}
            selectedDate={selectedDate}
            changeMonth={changeMonth}
            setSelectedDate={handleSelectDate}
            getCalendarDays={getCalendarDays}
            formatDateKey={formatDateKey}
            formatMonthYear={formatMonthYear}
            getEventsForDate={getEventsForDate}
            getEventColor={getEventColor}
            getStartTimeLabel={getStartTimeLabel}
            onDeleteEvent={handleDeleteEvent}
            onCreateEvent={handleCreateEvent}
            bottomSpacing={bottomSpacing}
          />
        </View>

        <View style={styles.page}>
          <WeeklyCalendarView
            currentWeekStart={currentWeekStart}
            selectedDate={selectedDate}
            setSelectedDate={handleSelectDate}
            changeWeek={changeWeek}
            getWeekDays={getWeekDays}
            getWeekRangeLabel={getWeekRangeLabel}
            formatDateKey={formatDateKey}
            formatWeekDay={formatWeekDay}
            formatReadableDate={formatReadableDate}
            getEventsForDate={getEventsForDate}
            getEventColor={getEventColor}
            getWeeklyTimeRangeLabel={getWeeklyTimeRangeLabel}
            getEventIcon={getEventIcon}
            onDeleteEvent={handleDeleteEvent}
            onCreateEvent={handleCreateEvent}
            bottomSpacing={bottomSpacing}
          />
        </View>
      </ScrollView>

      <SlideIndicator
        totalSlides={CALENDAR_PAGES}
        currentIndex={activePage}
        onSelect={handleSelectPage}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 10,
  },
  horizontalPager: {
    flex: 1,
    backgroundColor: '#fff',
  },
  page: {
    width,
    flex: 1,
    backgroundColor: '#fff',
  },
});
