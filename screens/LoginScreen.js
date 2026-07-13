import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, Image, Alert, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../src/hooks/useAuth';
import { validateLogin } from '../src/utils/validationUtils';
import { getAuthErrorMessage } from '../src/services/authService';
import KeyboardAwareScreen from '../src/components/common/KeyboardAwareScreen';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const logo = require('../assets/LogoMain.png');

  const handleLogin = async () => {
    const validationMessage = validateLogin(email, password);
    if (validationMessage) {
      Alert.alert('Error', validationMessage);
      return;
    }
    try {
      setSubmitting(true);
      // On success AuthContext flips isAuthenticated -> the navigator swaps stacks.
      await login({ email, password });
    } catch (error) {
      Alert.alert('Error', getAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAwareScreen center backgroundColor="#FFFFFF">
      <Image source={logo} style={styles.image} resizeMode="contain" />
      <Text style={styles.title}>Life Ledger</Text>

      <TextInput
        placeholder="Correo electrónico"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        accessibilityLabel="Campo de correo electrónico"
      />

      <View style={styles.passwordContainer}>
        <TextInput
          placeholder="Contraseña"
          secureTextEntry={!showPassword}
          style={styles.passwordInput}
          value={password}
          onChangeText={setPassword}
          accessibilityLabel="Campo de contraseña"
        />
        <Ionicons
          name={showPassword ? 'eye-off' : 'eye'}
          size={24}
          color="gray"
          onPress={() => setShowPassword(!showPassword)}
          accessibilityLabel="Mostrar u ocultar contraseña"
        />
      </View>

      <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
        <Text style={styles.forgotPasswordText}>¿Olvidaste tu contraseña?</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.primaryButton, submitting && styles.buttonDisabled]}
        onPress={handleLogin}
        disabled={submitting}
        accessibilityLabel="Botón para iniciar sesión"
      >
        {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>Ingresar</Text>}
      </TouchableOpacity>

      <Text style={styles.registerText} onPress={() => navigation.navigate('CreateAccount')}>
        ¿No tienes cuenta? Regístrate
      </Text>
    </KeyboardAwareScreen>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', height: 160, marginBottom: 16 },
  title: { fontSize: 28, textAlign: 'center', marginBottom: 24, fontWeight: '800', color: '#111111' },
  input: {
    borderWidth: 1, borderColor: '#DADDE5', padding: 12, marginBottom: 12,
    borderRadius: 10, backgroundColor: '#FAFCFF',
  },
  passwordContainer: {
    flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#DADDE5',
    borderRadius: 10, marginBottom: 10, paddingHorizontal: 12, backgroundColor: '#FAFCFF',
  },
  passwordInput: { flex: 1, paddingVertical: 12 },
  primaryButton: {
    backgroundColor: '#2F80ED', borderRadius: 12, paddingVertical: 14,
    alignItems: 'center', marginTop: 6,
  },
  buttonDisabled: { opacity: 0.6 },
  primaryButtonText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  registerText: { textAlign: 'center', marginTop: 18, color: '#2F80ED', fontWeight: '600' },
  forgotPasswordText: { textAlign: 'center', marginBottom: 14, color: '#2F80ED', fontWeight: '600' },
});
