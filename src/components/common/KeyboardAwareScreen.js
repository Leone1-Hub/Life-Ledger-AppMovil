// Reusable keyboard-safe scroll container so inputs/buttons are never covered.
// SafeAreaView + KeyboardAvoidingView + ScrollView with auto-scroll to the
// focused input and tap-to-dismiss. A single ScrollView lives here, so screens
// must NOT add their own vertical ScrollView (avoids nested scroll conflicts).

import React, { forwardRef, useCallback, useEffect, useRef } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

const KeyboardAwareScreen = forwardRef(function KeyboardAwareScreen(
  {
    children,
    style,
    contentContainerStyle,
    backgroundColor = '#F5F7FB',
    keyboardOffset = 0,
    center = false,
    scrollEnabled = true,
  },
  ref
) {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef(null);
  const offsetRef = useRef(0);

  // Keep both the internal ref and any forwarded ref pointing at the ScrollView.
  const setScrollRef = useCallback(
    (node) => {
      scrollRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    },
    [ref]
  );

  // When the keyboard appears, scroll just enough to keep the focused input
  // (e.g. password / confirmation fields near the bottom) fully visible.
  useEffect(() => {
    const onShow = (event) => {
      const scrollView = scrollRef.current;
      const focusedInput = TextInput.State.currentlyFocusedInput?.();
      if (!scrollView || !focusedInput?.measureInWindow) return;

      const keyboardTop = event?.endCoordinates?.screenY;
      if (!keyboardTop) return;

      focusedInput.measureInWindow((x, y, width, height) => {
        // Gap we want between the bottom of the input and the keyboard.
        const margin = 24;
        const overlap = y + height + margin - keyboardTop;
        if (overlap > 0) {
          scrollView.scrollTo({ y: offsetRef.current + overlap, animated: true });
        }
      });
    };

    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const subscription = Keyboard.addListener(showEvent, onShow);
    return () => subscription.remove();
  }, []);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor }, style]} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={keyboardOffset}
      >
        <ScrollView
          ref={setScrollRef}
          style={styles.flex}
          scrollEnabled={scrollEnabled}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={16}
          onScroll={(event) => {
            offsetRef.current = event.nativeEvent.contentOffset.y;
          }}
          contentContainerStyle={[
            styles.content,
            { paddingBottom: insets.bottom + 40 },
            contentContainerStyle,
          ]}
        >
          {/* Tapping outside any input dismisses the keyboard. */}
          <TouchableWithoutFeedback accessible={false} onPress={Keyboard.dismiss}>
            <View style={[styles.inner, center && styles.center]}>{children}</View>
          </TouchableWithoutFeedback>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
});

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  flex: { flex: 1 },
  content: { flexGrow: 1, padding: 20 },
  inner: { flexGrow: 1, width: '100%' },
  center: { justifyContent: 'center' },
});

export default KeyboardAwareScreen;
