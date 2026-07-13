import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../src/hooks/useAuth';
import { getAuthErrorMessage } from '../src/services/authService';
import { validateEmail } from '../src/utils/validationUtils';
import KeyboardAwareScreen from '../src/components/common/KeyboardAwareScreen';
import SuccessModal from '../src/components/common/SuccessModal';

export default function ForgotPasswordScreen({ navigation }) {
  const { requestPasswordReset, resetPassword } = useAuth();

  const [step, setStep] = useState(1); // 1 email, 2 code+password
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleRequestCode = async () => {
    if (!validateEmail(email)) {
      Alert.alert('Error', 'Ingresa un correo electrónico válido.');
      return;
    }
    try {
      setBusy(true);
      const data = await requestPasswordReset(email);
      setStep(2);
      if (data?.devResetCode) {
        // Development only: backend returns the code so the flow can be demoed.
        setCode(String(data.devResetCode));
        Alert.alert('Código (modo desarrollo)', `Tu código es: ${data.devResetCode}`);
      } else {
        Alert.alert('Código enviado', 'Si el correo está registrado, recibirás un código de 6 dígitos.');
      }
    } catch (error) {
      Alert.alert('Error', getAuthErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const handleResetPassword = async () => {
    if (!/^\d{6}$/.test(code)) {
      Alert.alert('Error', 'El código debe tener 6 dígitos.');
      return;
    }
    if (!newPassword.trim()) {
      Alert.alert('Error', 'Ingresa una contraseña');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'Las contraseñas no coinciden.');
      return;
    }
    try {
      setBusy(true);
      await resetPassword({ email, code, newPassword });
      setSuccess(true);
    } catch (error) {
      Alert.alert('Error', getAuthErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAwareScreen center backgroundColor="#F5F7FB">
      <View style={styles.card}>
        <View style={styles.iconCircle}>
          <Ionicons name="lock-closed-outline" size={40} color="#fff" />
        </View>
        <Text style={styles.title}>Recuperar contraseña</Text>
        <Text style={styles.subtitle}>
          {step === 1 ? 'Ingresa tu correo para recibir un código de 6 dígitos.' : 'Ingresa el código y tu nueva contraseña.'}
        </Text>

        <TextInput
          placeholder="Correo electrónico"
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          editable={step === 1}
          keyboardType="email-address"
          autoCapitalize="none"
          accessibilityLabel="Campo de correo electrónico"
        />

        {step === 1 && (
          <TouchableOpacity style={styles.primaryButton} onPress={handleRequestCode} disabled={busy} accessibilityLabel="Solicitar código de recuperación">
            {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>Solicitar código</Text>}
          </TouchableOpacity>
        )}

        {step === 2 && (
          <>
            <TextInput
              placeholder="Código de 6 dígitos"
              style={styles.input}
              value={code}
              onChangeText={setCode}
              keyboardType="number-pad"
              maxLength={6}
              accessibilityLabel="Campo de código de recuperación"
            />
            <View style={styles.passwordContainer}>
              <TextInput
                placeholder="Nueva contraseña"
                secureTextEntry={!showPassword}
                style={styles.passwordInput}
                value={newPassword}
                onChangeText={setNewPassword}
                accessibilityLabel="Campo de nueva contraseña"
              />
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={22}
                color="gray"
                onPress={() => setShowPassword(!showPassword)}
              />
            </View>
            <TextInput
              placeholder="Confirmar contraseña"
              secureTextEntry={!showPassword}
              style={styles.input}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              accessibilityLabel="Campo para confirmar contraseña"
            />
            <TouchableOpacity style={styles.primaryButton} onPress={handleResetPassword} disabled={busy} accessibilityLabel="Guardar nueva contraseña">
              {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>Guardar nueva contraseña</Text>}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setStep(1)}>
              <Text style={styles.linkText}>Reenviar código / cambiar correo</Text>
            </TouchableOpacity>
          </>
        )}

        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={styles.backText}>Volver al inicio de sesión</Text>
        </TouchableOpacity>
      </View>

      <SuccessModal
        visible={success}
        title="Contraseña actualizada"
        message="Ya puedes iniciar sesión con tu nueva contraseña."
        onClose={() => { setSuccess(false); navigation.navigate('Login'); }}
      />
    </KeyboardAwareScreen>
  );
}

const styles = StyleSheet.create({
  card: { width: '100%', backgroundColor: '#fff', borderRadius: 20, padding: 24, alignItems: 'center', elevation: 3 },
  iconCircle: { width: 84, height: 84, borderRadius: 42, backgroundColor: '#2F80ED', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#2F80ED', marginBottom: 8 },
  subtitle: { fontSize: 14, color: '#666666', textAlign: 'center', marginBottom: 20 },
  input: { width: '100%', borderWidth: 1, borderColor: '#DADDE5', borderRadius: 12, padding: 14, marginBottom: 14, backgroundColor: '#F9FAFC' },
  passwordContainer: { width: '100%', flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#DADDE5', borderRadius: 12, marginBottom: 14, paddingHorizontal: 12, backgroundColor: '#F9FAFC' },
  passwordInput: { flex: 1, paddingVertical: 14 },
  primaryButton: { width: '100%', backgroundColor: '#2F80ED', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginBottom: 14 },
  primaryButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  linkText: { color: '#2F80ED', fontWeight: '600', marginBottom: 8 },
  backText: { color: '#666666', fontWeight: '600', marginTop: 4 },
});
