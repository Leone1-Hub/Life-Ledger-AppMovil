import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from './useAuth';
import { getEvents } from '../services/eventService';
import { formatDateKey, parseDateFromString } from '../utils/dateUtils';
import { getPriorityTheme } from '../constants/statusColors';

export const getEventColor = (event) => {
  if (event.color) {
    return event.color;
  }

  if (event.priority) return getPriorityTheme(event.priority).primary;
  if (event.type === 'income') return '#27AE60';
  if (event.type === 'expense') return '#EB5757';
  if (event.type === 'event') return '#2F80ED';

  return '#2F80ED';
};

export const getEventIcon = (event) => {
  const type = String(event.type || '').toLowerCase();
  const priority = String(event.priority || '').toLowerCase();
  const title = String(event.title || '').toLowerCase();
  const category = String(event.category || '').toLowerCase();

  if (type.includes('income') || event.source) return 'cash-outline';
  if (type.includes('expense')) return 'card-outline';
  if (type.includes('meeting') || title.includes('meeting') || title.includes('sync')) {
    return 'people-outline';
  }
  if (type.includes('task')) return 'checkbox-outline';
  if (type.includes('reminder')) return 'alarm-outline';
  if (priority === 'high' || type.includes('critical')) {
    return 'alert-circle-outline';
  }
  if (title.includes('grocery') || category.includes('food')) return 'cart-outline';
  if (title.includes('rent') || category.includes('housing')) return 'home-outline';

  return 'calendar-outline';
};

export const useCalendarEvents = ({ onEventsLoaded } = {}) => {
  const { user } = useAuth();
  const [storedEvents, setStoredEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const userId = user?.id || user?.uid || null;

  const loadEvents = useCallback(async () => {
    if (!userId) {
      setStoredEvents([]);
      return [];
    }

    try {
      setLoading(true);
      setError(null);

      const events = await getEvents(userId);
      setStoredEvents(events);

      if (onEventsLoaded) {
        onEventsLoaded(events);
      }

      return events;
    } catch (loadError) {
      console.log('ERROR LOAD EVENTS:', loadError);
      setError('No se pudieron cargar los eventos');
      return [];
    } finally {
      setLoading(false);
    }
  }, [userId, onEventsLoaded]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  useFocusEffect(
    useCallback(() => {
      loadEvents();
    }, [loadEvents])
  );

  const getEventsByDateKey = useCallback(
    (dateKey) => {
      return storedEvents
        .filter((event) => {
          const eventDate = parseDateFromString(event.date);
          if (!eventDate) {
            return false;
          }
          return formatDateKey(eventDate) === dateKey;
        })
        .map((event) => ({ ...event, isStored: true }));
    },
    [storedEvents]
  );

  const getEventsForDate = useCallback(
    (dateObj) => {
      const key = formatDateKey(dateObj);
      return getEventsByDateKey(key);
    },
    [getEventsByDateKey]
  );

  const allEvents = storedEvents;

  return {
    storedEvents,
    allEvents,
    loading,
    error,
    loadEvents,
    getEventsForDate,
    getEventsByDateKey,
    getEventColor,
    getEventIcon,
  };
};

export default useCalendarEvents;
