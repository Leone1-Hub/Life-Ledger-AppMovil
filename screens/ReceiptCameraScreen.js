// Standalone full-screen receipt camera route. AddNew also embeds the modal
// directly; this screen exists so the camera can be opened as its own route.
// Pass route.params.onCapture(uri) to receive the captured photo URI.

import React from 'react';
import ReceiptCameraModal from '../src/components/receipts/ReceiptCameraModal';

export default function ReceiptCameraScreen({ navigation, route }) {
  const onCapture = route?.params?.onCapture;

  return (
    <ReceiptCameraModal
      visible
      onClose={() => navigation.goBack()}
      onUsePhoto={(uri) => {
        if (onCapture) onCapture(uri);
        navigation.goBack();
      }}
    />
  );
}
