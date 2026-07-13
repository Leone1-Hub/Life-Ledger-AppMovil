import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView, ActivityIndicator, Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../src/hooks/useAuth';
import { useNotifications } from '../src/hooks/useNotifications';
import { getProfilePhoto, removeProfilePhoto, saveProfilePhoto } from '../src/services/profilePhotoService';

export default function ProfileScreen() {
  const { user, profile, logout } = useAuth();
  const { sendTestNotification } = useNotifications();
  const insets = useSafeAreaInsets();
  const [testing, setTesting] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [avatarUri, setAvatarUri] = useState(null);

  const data = profile || user || {};
  const userId = data.id || data.uid || user?.id || user?.uid;
  const fullName = `${data.name || 'Usuario'} ${data.lastname || ''}`.trim();

  useEffect(() => {
    let mounted = true;
    if (!userId) {
      setAvatarUri(null);
      return undefined;
    }
    getProfilePhoto(userId).then((uri) => {
      if (mounted) setAvatarUri(uri);
    });
    return () => {
      mounted = false;
    };
  }, [userId]);

  const persistPickedPhoto = async (result) => {
    if (result.canceled || !result.assets?.[0]?.uri || !userId) return;
    const uri = result.assets[0].uri;
    setAvatarUri(uri);
    await saveProfilePhoto(userId, uri);
  };

  const handleTakePhoto = async () => {
    try {
      setPhotoBusy(true);
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (permission.status !== 'granted') {
        Alert.alert('Permiso denegado', 'Activa la cámara para tomar tu foto de perfil.');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      await persistPickedPhoto(result);
    } catch (error) {
      Alert.alert('Foto de perfil', 'No se pudo abrir la cámara.');
    } finally {
      setPhotoBusy(false);
    }
  };

  const handlePickPhoto = async () => {
    try {
      setPhotoBusy(true);
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (permission.status !== 'granted') {
        Alert.alert('Permiso denegado', 'Activa el acceso a tus fotos para elegir una imagen.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      await persistPickedPhoto(result);
    } catch (error) {
      Alert.alert('Foto de perfil', 'No se pudo abrir la galería.');
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleRemovePhoto = () => {
    if (!avatarUri) return;
    Alert.alert('Quitar foto', '¿Deseas quitar la foto de perfil?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Quitar',
        style: 'destructive',
        onPress: async () => {
          await removeProfilePhoto(userId);
          setAvatarUri(null);
        },
      },
    ]);
  };

  const handleLogout = () => {
    Alert.alert('Cerrar sesión', '¿Deseas cerrar sesión?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Cerrar sesión',
        style: 'destructive',
        // logout() clears the session; AuthContext swaps back to the Login stack.
        onPress: async () => { try { await logout(); } catch (e) { /* ignore */ } },
      },
    ]);
  };

  const handleTestNotification = async () => {
    try {
      setTesting(true);
      const ok = await sendTestNotification();
      if (ok) {
        Alert.alert('Notificación local', 'Recibirás una notificación local en 3 segundos.');
      } else {
        Alert.alert('Permiso denegado', 'Activa las notificaciones para probar esta función.');
      }
    } finally {
      setTesting(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={[styles.container, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}>
      <View style={styles.card}>
        <View style={styles.avatarCircle}>
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
          ) : (
            <Ionicons name="person" size={48} color="#fff" />
          )}
        </View>
        <Text style={styles.profileName}>{fullName}</Text>
        <Text style={styles.email}>{data.email || '-'}</Text>

        <View style={styles.photoActions}>
          <TouchableOpacity
            style={styles.photoButton}
            onPress={handleTakePhoto}
            disabled={photoBusy}
            accessibilityLabel="Tomar foto de perfil"
          >
            <Ionicons name="camera-outline" size={18} color="#2F80ED" />
            <Text style={styles.photoButtonText}>Cámara</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.photoButton}
            onPress={handlePickPhoto}
            disabled={photoBusy}
            accessibilityLabel="Elegir foto de perfil desde galería"
          >
            <Ionicons name="image-outline" size={18} color="#2F80ED" />
            <Text style={styles.photoButtonText}>Galería</Text>
          </TouchableOpacity>
          {avatarUri ? (
            <TouchableOpacity
              style={[styles.photoButton, styles.photoRemoveButton]}
              onPress={handleRemovePhoto}
              disabled={photoBusy}
              accessibilityLabel="Quitar foto de perfil"
            >
              <Ionicons name="trash-outline" size={18} color="#EB5757" />
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.infoContainer}>
          <View style={styles.infoBox}>
            <Text style={styles.label}>Nombre</Text>
            <Text style={styles.value}>{data.name || 'Usuario'}</Text>
          </View>
          <View style={styles.infoBox}>
            <Text style={styles.label}>Apellido</Text>
            <Text style={styles.value}>{data.lastname || '-'}</Text>
          </View>
          <View style={styles.infoBox}>
            <Text style={styles.label}>Correo</Text>
            <Text style={styles.value}>{data.email || '-'}</Text>
          </View>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Funciones nativas</Text>
      <View style={styles.featureCard}>
        <View style={styles.featureIcon}>
          <Ionicons name="notifications-outline" size={22} color="#2F80ED" />
        </View>
        <View style={styles.featureTextBox}>
          <Text style={styles.featureTitle}>Probar notificación local</Text>
          <Text style={styles.featureSubtitle}>Recibirás una notificación local en 3 segundos.</Text>
        </View>
        <TouchableOpacity
          style={styles.testButton}
          onPress={handleTestNotification}
          disabled={testing}
          accessibilityLabel="Probar notificación local"
        >
          {testing ? <ActivityIndicator color="#fff" /> : <Text style={styles.testButtonText}>Probar</Text>}
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} accessibilityLabel="Botón para cerrar sesión">
        <Ionicons name="log-out-outline" size={20} color="#fff" />
        <Text style={styles.logoutText}>Cerrar sesión</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#F5F7FB', padding: 20 },
  card: { width: '100%', backgroundColor: '#fff', borderRadius: 20, padding: 24, alignItems: 'center', elevation: 4, marginBottom: 20 },
  avatarCircle: { width: 104, height: 104, borderRadius: 52, backgroundColor: '#2F80ED', justifyContent: 'center', alignItems: 'center', marginBottom: 12, overflow: 'hidden' },
  avatarImage: { width: '100%', height: '100%' },
  profileName: { fontSize: 22, fontWeight: 'bold', color: '#222222' },
  email: { fontSize: 14, color: '#666666', marginBottom: 14 },
  photoActions: { width: '100%', flexDirection: 'row', gap: 8, marginBottom: 16 },
  photoButton: {
    flex: 1, minHeight: 42, borderRadius: 10, borderWidth: 1, borderColor: '#D7E7FF',
    backgroundColor: '#EEF5FF', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
  },
  photoButtonText: { color: '#2F80ED', fontSize: 13, fontWeight: '800' },
  photoRemoveButton: { flex: 0, width: 46, backgroundColor: '#FFF4F4', borderColor: '#FFD9D9' },
  infoContainer: { width: '100%' },
  infoBox: { marginBottom: 12, backgroundColor: '#F5F7FB', padding: 14, borderRadius: 12 },
  label: { fontSize: 12, color: '#666666', marginBottom: 3 },
  value: { fontSize: 16, fontWeight: '600', color: '#222222' },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#111111', marginBottom: 10 },
  featureCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16,
    padding: 14, borderWidth: 1, borderColor: '#EEF5FF', marginBottom: 24,
  },
  featureIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#EEF5FF', justifyContent: 'center', alignItems: 'center' },
  featureTextBox: { flex: 1, marginLeft: 12, marginRight: 8 },
  featureTitle: { fontSize: 15, fontWeight: '700', color: '#111111' },
  featureSubtitle: { fontSize: 12, color: '#666666', marginTop: 2 },
  testButton: { backgroundColor: '#2F80ED', paddingVertical: 10, paddingHorizontal: 18, borderRadius: 10 },
  testButtonText: { color: '#fff', fontWeight: '800' },
  logoutButton: {
    backgroundColor: '#EB5757', paddingVertical: 14, borderRadius: 12, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', width: '100%',
  },
  logoutText: { color: '#fff', fontWeight: 'bold', fontSize: 16, marginLeft: 8 },
});
