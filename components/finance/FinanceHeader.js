import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/hooks/useAuth';

export default function FinanceHeader({ navigation, showNotifications, setShowNotifications, notificationText }) {
  const { user } = useAuth();
  const firstName = user?.name || 'Usuario';

  return (
    <>
      <View style={styles.topHeader}>
        <TouchableOpacity
          style={styles.leftHeader}
          onPress={() => navigation.getParent().navigate('Profile')}
        >
          <Ionicons name="person-circle-outline" size={24} color="#2F80ED" />
          <View>
            <Text style={styles.logo}>Life Ledger</Text>
            <Text style={styles.greeting}>Hola, {firstName}</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.getParent().navigate('AddNew')}
        >
          <Text style={styles.addText}>Agregar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setShowNotifications(!showNotifications)}
        >
          <Ionicons
            name={showNotifications ? 'notifications' : 'notifications-outline'}
            size={22}
            color="#2F80ED"
          />
        </TouchableOpacity>
      </View>

      {showNotifications && (
        <View style={styles.notificationBox}>
          <Text style={styles.notificationText}>{notificationText}</Text>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#2F80ED',
    padding: 12,
    borderRadius: 15,
    marginHorizontal: 20,
    marginTop: 6,
    marginBottom: 15,
    backgroundColor: '#fff',
  },
  leftHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  logo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2F80ED',
    marginLeft: 8,
  },
  greeting: {
    fontSize: 11,
    color: '#697386',
    fontWeight: '700',
    marginLeft: 8,
    marginTop: 1,
  },
  addButton: {
    backgroundColor: '#2F80ED',
    paddingHorizontal: 20,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  notificationBox: {
    backgroundColor: '#F5F7FB',
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E6F0',
  },
  notificationText: {
    color: '#333',
    fontSize: 14,
  },
});
