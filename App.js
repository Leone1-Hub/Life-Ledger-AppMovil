import React, { useContext } from 'react';
import { View, ActivityIndicator, Image, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { AuthProvider, AuthContext } from './src/contexts/AuthContext';
import { configureLocalNotificationHandler } from './src/services/localNotificationService';

import LoginScreen from './screens/LoginScreen';
import CreateAccountScreen from './screens/CreateAccountScreen';
import ForgotPasswordScreen from './screens/ForgotPasswordScreen';
import ProfileScreen from './screens/ProfileScreen';
import MainTabs from './screens/MainTabs';
import AddNewScreen from './screens/AddNewScreen';
import ReceiptCameraScreen from './screens/ReceiptCameraScreen';

const Stack = createNativeStackNavigator();

configureLocalNotificationHandler();

function SplashLoading() {
  return (
    <View style={styles.splash}>
      <Image source={require('./assets/LogoMain.png')} style={styles.splashLogo} resizeMode="contain" />
      <ActivityIndicator size="large" color="#2F80ED" style={{ marginTop: 24 }} />
    </View>
  );
}

function RootNavigator() {
  const { isAuthenticated, loading } = useContext(AuthContext);

  if (loading) {
    return <SplashLoading />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          <>
            <Stack.Screen name="Dashboard" component={MainTabs} />
            <Stack.Screen name="AddNew" component={AddNewScreen} options={{ presentation: 'modal' }} />
            <Stack.Screen name="ReceiptCamera" component={ReceiptCameraScreen} options={{ presentation: 'fullScreenModal' }} />
            <Stack.Screen name="Profile" component={ProfileScreen} options={{ headerShown: true, title: 'Perfil' }} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="CreateAccount" component={CreateAccountScreen} />
            <Stack.Screen
              name="ForgotPassword"
              component={ForgotPasswordScreen}
              options={{ headerShown: true, title: 'Recuperar contraseña' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  splashLogo: {
    width: 220,
    height: 120,
  },
});
