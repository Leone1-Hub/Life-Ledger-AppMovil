import React from 'react';
import { View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import FinanceScreen from './FinanceScreen';
import CalendarScreen from './CalendarScreen';
import OfflineBanner from '../src/components/common/OfflineBanner';
import { useNetworkStatus } from '../src/hooks/useNetworkStatus';

const Tab = createBottomTabNavigator();

export default function MainTabs() {
  const insets = useSafeAreaInsets();
  const { isOffline, pendingCount } = useNetworkStatus();

  return (
    <View style={{ flex: 1 }}>
    <OfflineBanner visible={isOffline} pendingCount={pendingCount} />
    <Tab.Navigator
      initialRouteName="Calendario"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#2F80ED',
        tabBarInactiveTintColor: 'gray',

        tabBarStyle: {
          height: 62 + insets.bottom,
          paddingTop: 8,
          paddingBottom: Math.max(insets.bottom, 10),
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#E0E6F0',
          elevation: 8,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.08,
          shadowRadius: 6,
        },

        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginBottom: 2,
        },

        tabBarIcon: ({ color, size }) => {
          let iconName = 'ellipse-outline';

          if (route.name === 'Finanzas') {
            iconName = 'wallet-outline';
          }

          if (route.name === 'Calendario') {
            iconName = 'calendar-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Finanzas" component={FinanceScreen} />
      <Tab.Screen name="Calendario" component={CalendarScreen} />
    </Tab.Navigator>
    </View>
  );
}
