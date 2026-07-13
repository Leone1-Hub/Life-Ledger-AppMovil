import React, { useEffect, useState } from 'react';
import { Modal, View, Image, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getReceiptUri } from '../../services/receiptService';

export default function ReceiptViewerModal({ visible, receiptUrl, onClose }) {
  const [imageError, setImageError] = useState(false);
  const uri = getReceiptUri(receiptUrl);

  useEffect(() => {
    if (visible) {
      setImageError(false);
    }
  }, [visible, receiptUrl]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <TouchableOpacity
          style={styles.closeButton}
          onPress={onClose}
          accessibilityLabel="Cerrar visor de comprobante"
        >
          <Ionicons name="close" size={28} color="#fff" />
        </TouchableOpacity>

        {uri && !imageError ? (
          <Image
            source={{ uri }}
            style={styles.image}
            resizeMode="contain"
            onError={() => setImageError(true)}
          />
        ) : (
          <View style={styles.emptyBox}>
            <Ionicons name="receipt-outline" size={34} color="#fff" />
            <Text style={styles.empty}>No se pudo mostrar el comprobante.</Text>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: { position: 'absolute', top: 48, right: 24, zIndex: 2 },
  image: { width: '92%', height: '80%' },
  emptyBox: { alignItems: 'center', paddingHorizontal: 24 },
  empty: { color: '#fff', fontSize: 15, marginTop: 10, textAlign: 'center' },
});
