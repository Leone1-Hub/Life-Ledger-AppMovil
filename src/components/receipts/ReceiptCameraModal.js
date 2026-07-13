// Modal de cámara para capturar comprobantes de gasto.
import React, { useRef, useState } from 'react';
import { Modal, View, Text, TouchableOpacity, Image, StyleSheet, ActivityIndicator } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';

export default function ReceiptCameraModal({ visible, onClose, onUsePhoto }) {
  const cameraRef = useRef(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [photoUri, setPhotoUri] = useState(null);
  const [capturing, setCapturing] = useState(false);

  const handleCapture = async () => {
    if (!cameraRef.current) return;
    try {
      setCapturing(true);
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.6 });
      setPhotoUri(photo.uri);
    } catch (error) {
    } finally {
      setCapturing(false);
    }
  };

  const handleClose = () => { setPhotoUri(null); onClose(); };
  const handleUse = () => { onUsePhoto(photoUri); setPhotoUri(null); };

  const renderPermission = () => (
    <View style={styles.centered}>
      <Ionicons name="camera-outline" size={48} color="#fff" />
      <Text style={styles.permissionText}>
        Life Ledger necesita acceso a la cámara para fotografiar comprobantes.
      </Text>
      <TouchableOpacity style={styles.primaryButton} onPress={requestPermission} accessibilityLabel="Permitir acceso a la cámara">
        <Text style={styles.primaryButtonText}>Permitir cámara</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={handleClose}><Text style={styles.cancelText}>Cancelar</Text></TouchableOpacity>
    </View>
  );

  const renderPreview = () => (
    <View style={styles.flex}>
      <Image source={{ uri: photoUri }} style={styles.preview} resizeMode="contain" />
      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.secondaryButton} onPress={() => setPhotoUri(null)} accessibilityLabel="Tomar foto nuevamente">
          <Ionicons name="refresh" size={20} color="#fff" />
          <Text style={styles.actionText}>Repetir</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.dangerButton} onPress={handleClose} accessibilityLabel="Eliminar foto">
          <Ionicons name="trash-outline" size={20} color="#fff" />
          <Text style={styles.actionText}>Eliminar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.useButton} onPress={handleUse} accessibilityLabel="Usar foto">
          <Ionicons name="checkmark" size={20} color="#fff" />
          <Text style={styles.actionText}>Usar foto</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderCamera = () => (
    <View style={styles.flex}>
      <CameraView ref={cameraRef} style={styles.flex} facing="back" />
      <View style={styles.cameraControls}>
        <TouchableOpacity onPress={handleClose} accessibilityLabel="Cerrar cámara">
          <Ionicons name="close" size={32} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.shutter} onPress={handleCapture} disabled={capturing} accessibilityLabel="Tomar foto">
          {capturing ? <ActivityIndicator color="#2F80ED" /> : <View style={styles.shutterInner} />}
        </TouchableOpacity>
        <View style={{ width: 32 }} />
      </View>
    </View>
  );

  let content;
  if (!permission) content = <View style={styles.centered}><ActivityIndicator color="#fff" /></View>;
  else if (!permission.granted) content = renderPermission();
  else if (photoUri) content = renderPreview();
  else content = renderCamera();

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={handleClose}>
      <View style={styles.root}>{content}</View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  flex: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 28 },
  permissionText: { color: '#fff', textAlign: 'center', marginVertical: 18, fontSize: 15 },
  primaryButton: { backgroundColor: '#2F80ED', paddingVertical: 12, paddingHorizontal: 28, borderRadius: 12 },
  primaryButtonText: { color: '#fff', fontWeight: '800' },
  cancelText: { color: '#9AA4B2', marginTop: 18, fontWeight: '600' },
  preview: { flex: 1, backgroundColor: '#000' },
  cameraControls: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  paddingHorizontal: 28, paddingVertical: 24, backgroundColor: '#000'},
  shutter: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' },
  shutterInner: { width: 58, height: 58, borderRadius: 29, borderWidth: 3, borderColor: '#2F80ED' },
  actionsRow: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 18, backgroundColor: '#000' },
  secondaryButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#555', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, gap: 6 },
  dangerButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#EB5757', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, gap: 6 },
  useButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#27AE60', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, gap: 6 },
  actionText: { color: '#fff', fontWeight: '800' },
});
