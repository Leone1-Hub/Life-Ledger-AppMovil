import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, Alert, Image, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../src/hooks/useAuth';
import { validateRegisterFields } from '../src/utils/validationUtils';
import { getPasswordStrength } from '../src/utils/passwordUtils';
import { getAuthErrorMessage } from '../src/services/authService';
import KeyboardAwareScreen from '../src/components/common/KeyboardAwareScreen';

export default function CreateAccount({ navigation }) {
  const [name, setName] = useState('');
  const [lastname, setLastname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const logo = require('../assets/LogoMain.png');
  const passwordStrength = getPasswordStrength(password);

  const handleRegister = async () => {
    const validationMessage = validateRegisterFields({ name, lastname, email, password });
    if (validationMessage) {
      Alert.alert('Error', validationMessage);
      return;
    }
    try {
      setSubmitting(true);
      // register() also signs the user in -> AuthContext swaps to the app stack.
      await register({ name, lastname, email, password });
    } catch (error) {
      Alert.alert('Error', getAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAwareScreen center backgroundColor="#FFFFFF">
      <Image source={logo} style={styles.image} resizeMode="contain" />
      <Text style={styles.title}>Crear cuenta</Text>

      <TextInput placeholder="Nombre" style={styles.input} value={name} onChangeText={setName} accessibilityLabel="Campo de nombre" />
      <TextInput placeholder="Apellido" style={styles.input} value={lastname} onChangeText={setLastname} accessibilityLabel="Campo de apellido" />
      <TextInput
        placeholder="Correo electrónico" style={styles.input} value={email} onChangeText={setEmail}
        keyboardType="email-address" autoCapitalize="none" accessibilityLabel="Campo de correo electrónico"
      />

      <View style={styles.passwordContainer}>
        <TextInput
          placeholder="Contraseña"
          secureTextEntry={!showPassword}
          style={styles.passwordInput}
          value={password}
          onChangeText={setPassword}
          autoCapitalize="none"
          accessibilityLabel="Campo de contraseña"
        />
        <TouchableOpacity
          onPress={() => setShowPassword((prev) => !prev)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityRole="button"
          accessibilityLabel={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        >
          <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={22} color="gray" />
        </TouchableOpacity>
      </View>

      {/* Strength meter — always visible, even when the field is empty. */}
      <View style={styles.strengthContainer}>
        <Text style={[styles.strengthLabel, { color: passwordStrength.color }]}>
          {passwordStrength.level === 'empty'
            ? passwordStrength.label
            : `Seguridad: ${passwordStrength.label}`}
        </Text>
        <View style={styles.strengthBar}>
          {Array.from({ length: passwordStrength.totalSegments }).map((_, index) => (
            <View
              key={index}
              style={[
                styles.strengthSegment,
                {
                  backgroundColor:
                    index < passwordStrength.segments ? passwordStrength.color : '#E0E6F0',
                },
              ]}
            />
          ))}
        </View>
        <Text style={styles.strengthRecommendation}>{passwordStrength.recommendation}</Text>
      </View>

      <TouchableOpacity
        style={[styles.primaryButton, submitting && styles.buttonDisabled]}
        onPress={handleRegister}
        disabled={submitting}
        accessibilityLabel="Botón para crear cuenta"
      >
        {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>Crear cuenta</Text>}
      </TouchableOpacity>

      <Text style={styles.loginText} onPress={() => navigation.navigate('Login')}>
        ¿Ya tienes cuenta? Inicia sesión
      </Text>
    </KeyboardAwareScreen>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', height: 150, marginBottom: 12 },
  title: { fontSize: 26, textAlign: 'center', marginBottom: 18, fontWeight: 'bold', color: '#111111' },
  input: {
    borderWidth: 1, borderColor: '#DADDE5', padding: 12, marginBottom: 12,
    borderRadius: 10, backgroundColor: '#FAFCFF',
  },
  passwordContainer: {
    flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#DADDE5',
    borderRadius: 10, marginBottom: 10, paddingHorizontal: 12, backgroundColor: '#FAFCFF',
  },
  passwordInput: { flex: 1, paddingVertical: 12 },
  primaryButton: { backgroundColor: '#2F80ED', borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 6 },
  buttonDisabled: { opacity: 0.6 },
  primaryButtonText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  loginText: { textAlign: 'center', marginTop: 16, color: '#2F80ED', fontWeight: '600' },
  strengthContainer: { marginBottom: 16 },
  strengthLabel: { fontSize: 13, fontWeight: '700', marginBottom: 6 },
  strengthBar: { flexDirection: 'row' },
  strengthSegment: { flex: 1, height: 6, borderRadius: 3, marginHorizontal: 2 },
  strengthRecommendation: { marginTop: 6, fontSize: 12, color: '#666666' },
});
