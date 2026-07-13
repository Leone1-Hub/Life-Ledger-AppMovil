
import { useCallback, useEffect, useState } from 'react';
import {
  cancelAllLocalNotifications,
  cancelLocalNotification,
  getLocalNotificationPermissionsStatus,
  getScheduledLocalNotifications,
  requestLocalNotificationPermissions,
  rescheduleEventReminder,
  scheduleEventReminder,
  showLocalTestNotification,
} from '../services/localNotificationService';

export const useNotifications = () => {
  const [permissionStatus, setPermissionStatus] = useState('undetermined');

  useEffect(() => {
    (async () => {
      const status = await getLocalNotificationPermissionsStatus();
      setPermissionStatus(status);
    })();
  }, []);

  const requestPermissions = useCallback(async () => {
    const granted = await requestLocalNotificationPermissions();
    setPermissionStatus(granted ? 'granted' : 'denied');
    return granted;
  }, []);

  const scheduleForEvent = useCallback(async (event) => {
    const granted = await requestPermissions();
    if (!granted) return null;
    return scheduleEventReminder(event);
  }, [requestPermissions]);

  const sendTestNotification = useCallback(async () => {
    const granted = await requestPermissions();
    if (!granted) return false;
    await showLocalTestNotification();
    return true;
  }, [requestPermissions]);

  return {
    permissionStatus,
    hasPermission: permissionStatus === 'granted',
    requestPermissions,
    scheduleForEvent,
    sendTestNotification,
    cancelNotification: cancelLocalNotification,
    cancelAllNotifications: cancelAllLocalNotifications,
    getScheduledNotifications: getScheduledLocalNotifications,
    rescheduleEventReminder,
  };
};

export default useNotifications;
