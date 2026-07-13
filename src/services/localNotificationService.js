import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { parseDateStringToDate } from '../utils/dateUtils';

export const CHANNEL_ID = 'life-ledger-reminders';
const DEFAULT_REMINDER_MINUTES = 15;
const VIBRATION_PATTERN = [0, 250, 250, 250];

export const configureLocalNotificationHandler = () => {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
};

export const configureAndroidNotificationChannel = async () => {
  if (Platform.OS !== 'android') return;

  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Recordatorios de Life Ledger',
    importance: Notifications.AndroidImportance.HIGH,
    sound: 'default',
    vibrationPattern: VIBRATION_PATTERN,
  });
};

export const getLocalNotificationPermissionsStatus = async () => {
  try {
    const { status } = await Notifications.getPermissionsAsync();
    return status;
  } catch (error) {
    return 'undetermined';
  }
};

export const requestLocalNotificationPermissions = async () => {
  try {
    await configureAndroidNotificationChannel();

    const current = await Notifications.getPermissionsAsync();
    if (current.status === 'granted') return true;

    const requested = await Notifications.requestPermissionsAsync();
    return requested.status === 'granted';
  } catch (error) {
    return false;
  }
};

const buildDateTrigger = (date) => ({
  type: Notifications.SchedulableTriggerInputTypes.DATE,
  date,
  channelId: Platform.OS === 'android' ? CHANNEL_ID : undefined,
});

const buildTimeIntervalTrigger = (seconds) => ({
  type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
  seconds,
  repeats: false,
  channelId: Platform.OS === 'android' ? CHANNEL_ID : undefined,
});

const buildContent = ({ title, body, data }) => ({
  title,
  body,
  sound: 'default',
  data,
});

export const scheduleLocalNotification = async ({ title, body, date, seconds, data }) => {
  await configureAndroidNotificationChannel();

  const trigger = date ? buildDateTrigger(date) : buildTimeIntervalTrigger(seconds || 3);

  return Notifications.scheduleNotificationAsync({
    content: buildContent({ title, body, data }),
    trigger,
  });
};

export const scheduleEventReminder = async (event, reminderMinutes = DEFAULT_REMINDER_MINUTES) => {
  if (!event?.date || !String(event.date).includes(' ')) return null;

  const eventDate = parseDateStringToDate(event.date);
  if (eventDate.getTime() <= Date.now()) return null;

  const reminderTime = new Date(eventDate.getTime() - reminderMinutes * 60 * 1000);
  let triggerDate = reminderTime;
  let immediate = false;

  if (reminderTime.getTime() <= Date.now()) {
    triggerDate = new Date(Date.now() + 3000);
    immediate = true;
  }

  const notificationId = await scheduleLocalNotification({
    title: 'Life Ledger',
    body: `Tu evento "${event.title}" comienza en ${reminderMinutes} minutos.`,
    date: triggerDate,
    data: { eventId: event.id, screen: 'Calendar', localOnly: true },
  });

  return { notificationId, immediate };
};

export const cancelLocalNotification = async (notificationId) => {
  if (!notificationId) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (error) {
  }
};

export const cancelAllLocalNotifications = async () => {
  await Notifications.cancelAllScheduledNotificationsAsync();
};

export const getScheduledLocalNotifications = async () => {
  return Notifications.getAllScheduledNotificationsAsync();
};

export const showLocalTestNotification = async () => {
  return scheduleLocalNotification({
    title: 'Life Ledger',
    body: 'Las notificaciones locales funcionan correctamente.',
    seconds: 3,
    data: { screen: 'Profile', test: true, localOnly: true },
  });
};

export const rescheduleEventReminder = async (event, previousNotificationId, reminderMinutes) => {
  await cancelLocalNotification(previousNotificationId);
  return scheduleEventReminder(event, reminderMinutes);
};

export default {
  requestLocalNotificationPermissions,
  configureAndroidNotificationChannel,
  configureLocalNotificationHandler,
  scheduleLocalNotification,
  scheduleEventReminder,
  cancelLocalNotification,
  cancelAllLocalNotifications,
  getScheduledLocalNotifications,
  showLocalTestNotification,
  rescheduleEventReminder,
};
