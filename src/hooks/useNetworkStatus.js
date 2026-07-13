import { useEffect, useState, useRef } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { useAuth } from './useAuth';
import { processQueue, getPendingCount } from '../services/syncService';

export const useNetworkStatus = () => {
  const { user } = useAuth();
  const userId = user?.id || user?.uid || null;
  const [isOffline, setIsOffline] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const wasOffline = useRef(false);

  useEffect(() => {
    let mounted = true;

    const refreshPending = async () => {
      if (!userId) return;
      const count = await getPendingCount(userId);
      if (mounted) setPendingCount(count);
    };
    refreshPending();

    const unsubscribe = NetInfo.addEventListener((state) => {
      const offline = !(state.isConnected && state.isInternetReachable !== false);
      if (mounted) setIsOffline(offline);

      if (!offline && wasOffline.current && userId) {
        processQueue(userId).then(refreshPending).catch(() => {});
      }
      wasOffline.current = offline;
    });

    return () => { mounted = false; unsubscribe(); };
  }, [userId]);

  return { isOffline, pendingCount };
};

export default useNetworkStatus;
