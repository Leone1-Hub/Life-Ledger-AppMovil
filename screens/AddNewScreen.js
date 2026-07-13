import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '../src/hooks/useAuth';
import { useExchangeRate } from '../src/hooks/useExchangeRate';
import { useNotifications } from '../src/hooks/useNotifications';
import { useLocation } from '../src/hooks/useLocation';
import { addExpense, addIncome } from '../src/services/financeService';
import { addEvent, updateEvent } from '../src/services/eventService';
import { uploadReceipt } from '../src/services/receiptService';
import ReceiptCameraModal from '../src/components/receipts/ReceiptCameraModal';
import ReceiptPreview from '../src/components/receipts/ReceiptPreview';
import ReceiptViewerModal from '../src/components/receipts/ReceiptViewerModal';
import DateTimePickerModal from '../src/components/calendar/DateTimePickerModal';
import { getPriorityLabel, getPriorityTheme } from '../src/constants/statusColors';
import {
  formatDate,
  formatDateTime,
  formatDisplayDate,
  formatDisplayDateTime,
  parseDateStringToDate,
  getTodayKey,
} from '../src/utils/dateUtils';
import {
  EXPENSE_CATEGORIES,
  INCOME_SOURCES,
  getExpenseCategoryIcon,
  getExpenseCategoryLabel,
  getIncomeSourceIcon,
  getIncomeSourceLabel,
} from '../src/utils/categoryUtils';

const ENTRY_TYPES = [
  { id: 'expense', label: 'GASTO', color: '#EB5757', icon: 'card-outline' },
  { id: 'income', label: 'INGRESO', color: '#27AE60', icon: 'cash-outline' },
  { id: 'event', label: 'EVENTO', color: '#2F80ED', icon: 'calendar-outline' },
];

const PRIORITIES = ['Low', 'Medium', 'High'];

const formatExchangeDate = (value) => {
  if (!value) {
    return 'última fecha disponible';
  }

  if (String(value).includes(',')) {
    return value;
  }

  return value;
};

export default function AddNewScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [selectedType, setSelectedType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [expenseCategory, setExpenseCategory] = useState('');
  const [incomeSource, setIncomeSource] = useState('');
  const [title, setTitle] = useState('');
  const [expenseDate, setExpenseDate] = useState(formatDate(new Date()));
  const [incomeDate, setIncomeDate] = useState(formatDate(new Date()));
  const [eventDate, setEventDate] = useState(formatDateTime(new Date()));
  const [notes, setNotes] = useState('');
  const [priority, setPriority] = useState('');
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [showDateTimeModal, setShowDateTimeModal] = useState(false);
  const [pickerInitialDate, setPickerInitialDate] = useState(new Date());
  const [activeDateField, setActiveDateField] = useState(null);
  const [showExpenseCategoryPicker, setShowExpenseCategoryPicker] =
    useState(false);
  const [showIncomeSourcePicker, setShowIncomeSourcePicker] = useState(false);
  const [expenseCurrency, setExpenseCurrency] = useState('PEN');
  const [saving, setSaving] = useState(false);
  // Native feature 3: receipt photo (captured, then uploaded after the expense is created).
  const [receiptUri, setReceiptUri] = useState(null);
  const [showReceiptCamera, setShowReceiptCamera] = useState(false);
  const [showReceiptViewer, setShowReceiptViewer] = useState(false);

  // Authenticated user (REST session).
  const { user } = useAuth();

  // Centralized USD -> PEN exchange rate (shared service, no duplicated fetch).
  const {
    rate: exchangeRatePEN,
    date: exchangeRateDate,
    source: exchangeRateSource,
    loading: exchangeRateLoading,
    error: exchangeRateError,
    refresh: refreshExchangeRate,
  } = useExchangeRate({ autoLoad: false });

  // Native features: local notifications + GPS location for events.
  const { scheduleForEvent } = useNotifications();
  const {
    location: eventLocation,
    address: eventAddress,
    loading: locationLoading,
    requestAndLoadLocation,
    clearLocation,
  } = useLocation();

  const activeType = ENTRY_TYPES.find((type) => type.id === selectedType);
  const isEventPicker = activeDateField === 'event';

  const clearFields = () => {
    setAmount('');
    setExpenseCategory('');
    setIncomeSource('');
    setTitle('');
    setExpenseDate(formatDate(new Date()));
    setIncomeDate(formatDate(new Date()));
    setEventDate(formatDateTime(new Date()));
    setNotes('');
    setPriority('');
    setReminderEnabled(false);
    setExpenseCurrency('PEN');
    setReceiptUri(null);
    setShowReceiptViewer(false);
    clearLocation();
  };

  useEffect(() => {
    if (selectedType === 'expense' && expenseCurrency === 'USD') {
      refreshExchangeRate();
    }
  }, [selectedType, expenseCurrency, refreshExchangeRate]);

  const requireUser = () => {
    if (!user?.uid) {
      Alert.alert('Sesión requerida', 'Debes iniciar sesión para guardar información.');
      return null;
    }
    return user.uid;
  };

  const notifyIfOffline = (synced) => {
    if (!synced) {
      Alert.alert(
        'Guardado localmente',
        'No se pudo sincronizar con la nube. El registro quedó guardado en tu dispositivo.'
      );
    }
  };

  const openDateTimePicker = (fieldType) => {
    Keyboard.dismiss(); // never let the keyboard cover the picker modal
    let currentValue = null;
    if (fieldType === 'expense') currentValue = expenseDate;
    if (fieldType === 'income') currentValue = incomeDate;
    if (fieldType === 'event') currentValue = eventDate;

    setActiveDateField(fieldType);
    setPickerInitialDate(parseDateStringToDate(currentValue));
    setShowDateTimeModal(true);
  };

  const handleConfirmDateTime = (selected) => {
    if (activeDateField === 'expense') setExpenseDate(formatDate(selected));
    if (activeDateField === 'income') setIncomeDate(formatDate(selected));
    if (activeDateField === 'event') setEventDate(formatDateTime(selected));
    setShowDateTimeModal(false);
  };

  const validateAmount = () => {
    const numericAmount = Number(amount);

    if (!amount.trim()) {
      Alert.alert('Monto requerido', 'Ingresa un monto antes de guardar.');
      return null;
    }

    if (Number.isNaN(numericAmount) || numericAmount <= 0) {
      Alert.alert('Monto inválido', 'El monto debe ser un número mayor que 0.');
      return null;
    }

    return numericAmount;
  };

  const saveExpense = async () => {
    const numericAmount = validateAmount();

    if (!numericAmount) return;

    if (!expenseCategory) {
      Alert.alert('Categoría requerida', 'Selecciona una categoría de gasto.');
      return;
    }

    if (!expenseDate) {
      Alert.alert('Fecha requerida', 'Selecciona la fecha del gasto.');
      return;
    }

    const userId = requireUser();
    if (!userId) return;

    let finalExchangeRate = 1;
    let amountPEN = numericAmount;
    let finalExchangeRateDate = getTodayKey();
    let finalExchangeRateSource = 'PEN';

    if (expenseCurrency === 'USD') {
      let rate = exchangeRatePEN;
      let rateDate = exchangeRateDate;
      let rateSource = exchangeRateSource;

      if (!rate) {
        const fetchedRate = await refreshExchangeRate();

        if (fetchedRate) {
          rate = fetchedRate.rate;
          rateDate = fetchedRate.date;
          rateSource = fetchedRate.source;
        }
      }

      if (!rate) {
        Alert.alert(
          'Tipo de cambio no disponible',
          'No se pudo obtener el tipo de cambio para convertir dólares a soles. Intenta nuevamente.'
        );
        return;
      }

      finalExchangeRate = Number(rate);
      amountPEN = numericAmount * finalExchangeRate;
      finalExchangeRateDate = rateDate || exchangeRateDate || getTodayKey();
      finalExchangeRateSource = rateSource || exchangeRateSource || 'API';
    }

    const newExpense = {
      id: Date.now().toString(),
      type: 'expense',
      amount: numericAmount,
      currency: expenseCurrency,
      amountPEN: Number(amountPEN.toFixed(2)),
      exchangeRate: finalExchangeRate,
      exchangeRateDate: finalExchangeRateDate,
      exchangeRateSource: finalExchangeRateSource,
      category: expenseCategory,
      date: expenseDate,
      notes,
      receiptUrl: receiptUri || null,
      createdAt: new Date().toISOString(),
    };

    // API first; AsyncStorage cache/fallback handled by the service.
    const { record, synced } = await addExpense(userId, newExpense);

    let receiptUploaded = false;

    // Native feature 3: upload the captured receipt to the API (multipart).
    if (receiptUri && synced && record?.id) {
      try {
        await uploadReceipt(record.id, receiptUri);
        receiptUploaded = true;
      } catch (uploadError) {
        Alert.alert(
          'Comprobante no guardado',
          'El gasto se registró, pero no se pudo asociar el comprobante. Puedes volver a intentarlo luego.'
        );
      }
    }

    Alert.alert(
      'Gasto registrado correctamente',
      receiptUploaded
        ? 'Tu gasto fue guardado y el comprobante quedó asociado.'
        : 'Tu gasto fue guardado y ya se encuentra incluido en tus finanzas.'
    );
    notifyIfOffline(synced);
    setAmount('');
    setExpenseCategory('');
    setExpenseDate(formatDate(new Date()));
    setNotes('');
    setExpenseCurrency('PEN');
    setReceiptUri(null);
    setShowReceiptViewer(false);
  };

  const saveIncome = async () => {
    const numericAmount = validateAmount();

    if (!numericAmount) return;

    if (!incomeSource) {
      Alert.alert('Fuente requerida', 'Selecciona una fuente de ingreso.');
      return;
    }

    if (!incomeDate) {
      Alert.alert('Fecha requerida', 'Selecciona la fecha del ingreso.');
      return;
    }

    const userId = requireUser();
    if (!userId) return;

    const newIncome = {
      id: Date.now().toString(),
      type: 'income',
      amount: numericAmount,
      currency: 'PEN',
      amountPEN: numericAmount,
      source: incomeSource,
      date: incomeDate,
      notes,
      createdAt: new Date().toISOString(),
    };

    const { synced } = await addIncome(userId, newIncome);

    Alert.alert(
      'Ingreso registrado correctamente',
      'Tu ingreso fue guardado y ya se encuentra incluido en tus finanzas.'
    );
    notifyIfOffline(synced);
    setAmount('');
    setIncomeSource('');
    setIncomeDate(formatDate(new Date()));
    setNotes('');
  };

  const saveEvent = async () => {
    if (!title.trim()) {
      Alert.alert('Título requerido', 'Ingresa un título para el evento.');
      return;
    }

    if (!eventDate) {
      Alert.alert('Fecha y hora requeridas', 'Selecciona cuándo ocurrirá el evento.');
      return;
    }

    const parsedEventDate = parseDateStringToDate(eventDate);
    if (reminderEnabled && parsedEventDate.getTime() <= Date.now()) {
      Alert.alert(
        'Recordatorio',
        'Elige una fecha y hora futura para programar la notificación.'
      );
      return;
    }

    if (!priority) {
      Alert.alert('Prioridad requerida', 'Selecciona una prioridad para el evento.');
      return;
    }

    const userId = requireUser();
    if (!userId) return;

    const newEvent = {
      id: Date.now().toString(),
      type: 'event',
      title,
      date: eventDate,
      priority,
      reminderEnabled,
      notes,
      // Native feature 2: GPS location attached to the event (optional).
      location: eventLocation
        ? {
            latitude: eventLocation.latitude,
            longitude: eventLocation.longitude,
            address: eventAddress || null,
          }
        : null,
      createdAt: new Date().toISOString(),
    };

    const { record, synced } = await addEvent(userId, newEvent);

    // Native feature 1: schedule a local notification 15 min before the event.
    if (reminderEnabled) {
      const result = await scheduleForEvent(record);

      if (result?.notificationId) {
        try {
          await updateEvent(userId, record.id, { notificationId: result.notificationId });
        } catch (updateError) {
          console.log('Could not store notificationId:', updateError);
        }
        Alert.alert(
          'Evento creado correctamente',
          result.immediate
            ? 'El evento está muy próximo: el recordatorio se programó de inmediato.'
            : 'Recordatorio programado 15 minutos antes.'
        );
      } else {
        Alert.alert(
          'Evento creado correctamente',
          'El evento se guardó, pero no se pudo activar el recordatorio. Revisa permisos o fecha.'
        );
      }
    } else {
      Alert.alert(
        'Evento creado correctamente',
        'Tu evento fue guardado y aparecerá en el calendario.'
      );
    }

    notifyIfOffline(synced);
    setTitle('');
    setEventDate(formatDateTime(new Date()));
    setPriority('');
    setNotes('');
    setReminderEnabled(false);
    clearLocation();
  };

  // "Use current location" button (Event form).
  const handleUseCurrentLocation = async () => {
    const result = await requestAndLoadLocation();

    if (!result) {
      Alert.alert(
        'Permiso de ubicación denegado',
        'No se pudo obtener tu ubicación. Puedes guardar el evento sin ella.'
      );
    }
  };

  const handleSave = async () => {
    if (saving) return;

    try {
      setSaving(true);
      if (selectedType === 'expense') {
        await saveExpense();
      } else if (selectedType === 'income') {
        await saveIncome();
      } else {
        await saveEvent();
      }
    } catch (error) {
      console.log('ERROR SAVE ENTRY:', error);
      Alert.alert(
        'No se pudo completar la operación',
        'Revisa tu conexión o intenta nuevamente en unos segundos.'
      );
    } finally {
      setSaving(false);
    }
  };

  const renderAmountBox = () => {
    const symbol =
      selectedType === 'expense'
        ? expenseCurrency === 'USD'
          ? '$'
          : 'S/'
        : 'S/';

    return (
      <View style={styles.amountBox}>
        <Text style={styles.amountLabel}>MONTO</Text>
        <View style={styles.amountInputRow}>
          <Text style={styles.amountCurrencySymbol}>{symbol}</Text>
          <TextInput
            style={styles.amountInput}
            placeholder="0.00"
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            placeholderTextColor="#9AA4B2"
          />
        </View>
      </View>
    );
  };

  const renderInput = ({
    label,
    value,
    onChangeText,
    placeholder,
    multiline = false,
  }) => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && styles.notesInput]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        placeholderTextColor="#9AA4B2"
      />
    </View>
  );

  const renderSelector = ({
    label,
    value,
    icon,
    onPress,
    placeholder,
  }) => (
    <TouchableOpacity style={styles.selectorRow} onPress={onPress}>
      <View style={styles.selectorLeft}>
        <Ionicons name={icon} size={24} color="#2F80ED" />
        <View>
          <Text style={styles.selectorLabel}>{label}</Text>
          <Text style={styles.selectorValue}>{value || placeholder}</Text>
        </View>
      </View>

      <Ionicons name="chevron-forward" size={24} color="#111" />
    </TouchableOpacity>
  );

  const renderExchangeRateCard = () => {
    if (expenseCurrency !== 'USD') {
      return null;
    }

    return (
      <View style={styles.exchangeRateCard}>
        <View style={styles.exchangeRateHeader}>
          <View style={styles.exchangeRateIconBox}>
            <Ionicons
              name="swap-horizontal-outline"
              size={18}
              color="#2F80ED"
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.exchangeRateTitle}>Tipo de cambio</Text>
            <Text style={styles.exchangeRateSubtitle}>
              Conversión de dólares a soles
            </Text>
          </View>
        </View>

        {exchangeRateLoading ? (
          <Text style={styles.exchangeRateValue}>Cargando tipo de cambio...</Text>
        ) : exchangeRatePEN ? (
          <>
            <Text style={styles.exchangeRateValue}>
              1 USD = S/ {Number(exchangeRatePEN).toFixed(2)}
            </Text>

            <Text style={styles.exchangeRateMeta}>
              {exchangeRateSource || 'API'} - {formatExchangeDate(exchangeRateDate)}
            </Text>
          </>
        ) : (
          <Text style={styles.exchangeRateError}>
            {exchangeRateError || 'Tipo de cambio no disponible'}
          </Text>
        )}
      </View>
    );
  };

  const renderExpenseForm = () => (
    <View>
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Moneda</Text>
        <View style={styles.currencySelector}>
          <TouchableOpacity
            style={[
              styles.currencyOption,
              expenseCurrency === 'PEN' && styles.currencyOptionActive,
            ]}
            onPress={() => setExpenseCurrency('PEN')}
          >
            <Text
              style={[
                styles.currencyOptionText,
                expenseCurrency === 'PEN' && styles.currencyOptionTextActive,
              ]}
            >
              Soles
            </Text>
            <Text
              style={[
                styles.currencySymbol,
                expenseCurrency === 'PEN' && styles.currencyOptionTextActive,
              ]}
            >
              S/
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.currencyOption,
              expenseCurrency === 'USD' && styles.currencyOptionActive,
            ]}
            onPress={() => setExpenseCurrency('USD')}
          >
            <Text
              style={[
                styles.currencyOptionText,
                expenseCurrency === 'USD' && styles.currencyOptionTextActive,
              ]}
            >
              Dólares
            </Text>
            <Text
              style={[
                styles.currencySymbol,
                expenseCurrency === 'USD' && styles.currencyOptionTextActive,
              ]}
            >
              $
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {renderExchangeRateCard()}
      {renderAmountBox()}

      {renderSelector({
        label: 'Categoría',
        value: getExpenseCategoryLabel(expenseCategory),
        icon: getExpenseCategoryIcon(expenseCategory),
        placeholder: 'Seleccionar categoría',
        onPress: () => setShowExpenseCategoryPicker(true),
      })}

      {renderSelector({
        label: 'Fecha',
        value: formatDisplayDate(expenseDate),
        icon: 'calendar-outline',
        placeholder: 'Seleccionar fecha',
        onPress: () => openDateTimePicker('expense'),
      })}

      {renderInput({
        label: 'Notas',
        value: notes,
        onChangeText: setNotes,
        placeholder: 'Notas opcionales',
        multiline: true,
      })}

      {/* Native feature 3: attach a receipt photo */}
      <Text style={styles.inputLabel}>Comprobante</Text>
      <ReceiptPreview
        uri={receiptUri}
        onView={() => setShowReceiptViewer(true)}
        onChange={() => { Keyboard.dismiss(); setShowReceiptCamera(true); }}
        onRemove={() => setReceiptUri(null)}
      />
      <TouchableOpacity
        style={styles.receiptButton}
        onPress={() => { Keyboard.dismiss(); setShowReceiptCamera(true); }}
        accessibilityLabel="Abrir cámara para adjuntar comprobante"
      >
        <Ionicons name="camera-outline" size={20} color="#2F80ED" />
        <Text style={styles.receiptButtonText}>
          {receiptUri ? 'Cambiar comprobante' : 'Abrir cámara'}
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderIncomeForm = () => (
    <View>
      {renderAmountBox()}

      {renderSelector({
        label: 'Fuente',
        value: getIncomeSourceLabel(incomeSource),
        icon: getIncomeSourceIcon(incomeSource),
        placeholder: 'Seleccionar fuente',
        onPress: () => setShowIncomeSourcePicker(true),
      })}

      {renderSelector({
        label: 'Fecha',
        value: formatDisplayDate(incomeDate),
        icon: 'calendar-outline',
        placeholder: 'Seleccionar fecha',
        onPress: () => openDateTimePicker('income'),
      })}

      {renderInput({
        label: 'Descripción / notas',
        value: notes,
        onChangeText: setNotes,
        placeholder: 'Descripción opcional',
        multiline: true,
      })}
    </View>
  );

  const renderEventForm = () => (
    <View>
      {renderInput({
        label: 'Título',
        value: title,
        onChangeText: setTitle,
        placeholder: 'Título del evento',
      })}

      {renderSelector({
        label: 'Fecha y hora',
        value: formatDisplayDateTime(eventDate),
        icon: 'calendar-outline',
        placeholder: 'Seleccionar fecha y hora',
        onPress: () => openDateTimePicker('event'),
      })}

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Prioridad</Text>
        <View style={styles.priorityRow}>
          {PRIORITIES.map((item) => {
            const isSelected = priority === item;
            const theme = getPriorityTheme(item);

            return (
              <TouchableOpacity
                key={item}
                style={[
                  styles.priorityButton,
                  {
                    borderColor: theme.primary,
                    backgroundColor: isSelected ? theme.primary : theme.background,
                  },
                ]}
                onPress={() => setPriority(item)}
              >
                <Text
                  style={[
                    styles.priorityText,
                    { color: isSelected ? '#fff' : theme.text },
                  ]}
                >
                  {getPriorityLabel(item)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Native feature 1: local notification reminder */}
      <View
        style={[
          styles.nativeFeatureCard,
          reminderEnabled && { borderColor: activeType.color },
        ]}
      >
        <Ionicons
          name={reminderEnabled ? 'notifications' : 'notifications-outline'}
          size={20}
          color={activeType.color}
        />
        <View style={styles.nativeFeatureTextBox}>
          <Text style={styles.nativeFeatureTitle}>Recordatorio</Text>
          <Text style={styles.nativeFeatureSubtitle}>
            Aviso 15 minutos antes del evento
          </Text>
        </View>
        <Switch
          value={reminderEnabled}
          onValueChange={setReminderEnabled}
          trackColor={{ false: '#DDE5F0', true: '#9DC3F7' }}
          thumbColor={reminderEnabled ? '#2F80ED' : '#f4f3f4'}
        />
      </View>

      {/* Native feature 2: GPS location */}
      <View style={styles.nativeFeatureCard}>
        <Ionicons name="location-outline" size={20} color={activeType.color} />
        <View style={styles.nativeFeatureTextBox}>
          <Text style={styles.nativeFeatureTitle}>Ubicación del evento</Text>
          <Text style={styles.nativeFeatureSubtitle} numberOfLines={2}>
            {eventAddress
              ? eventAddress
              : eventLocation
                ? `${eventLocation.latitude.toFixed(5)}, ${eventLocation.longitude.toFixed(5)}`
                : 'Agregar ubicación actual'}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.useGpsButton}
          onPress={handleUseCurrentLocation}
          disabled={locationLoading}
        >
          <Text style={styles.useGpsButtonText}>
            {locationLoading ? '...' : 'Usar GPS'}
          </Text>
        </TouchableOpacity>
      </View>

      {renderInput({
        label: 'Notas',
        value: notes,
        onChangeText: setNotes,
        placeholder: 'Notas opcionales',
        multiline: true,
      })}
    </View>
  );

  const getButtonTitle = () => {
    if (selectedType === 'event') {
      return 'Guardar evento';
    }

    return 'Guardar registro';
  };

  const renderOptionPickerModal = ({
    visible,
    title: modalTitle,
    options,
    selectedValue,
    onSelect,
    onClose,
  }) => (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.optionModalOverlay}>
        <View style={styles.optionModalContent}>
          <View style={styles.optionModalHeader}>
            <Text style={styles.optionModalTitle}>{modalTitle}</Text>

            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#111" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {options.map((item) => (
              <TouchableOpacity
                key={item.value}
                style={[
                  styles.optionRow,
                  selectedValue === item.value && styles.optionRowActive,
                ]}
                onPress={() => {
                  onSelect(item.value);
                  onClose();
                }}
              >
                <View style={styles.optionRowLeft}>
                  <Ionicons
                    name={item.icon}
                    size={22}
                    color={selectedValue === item.value ? '#2F80ED' : '#555'}
                  />

                  <Text
                    style={[
                      styles.optionRowText,
                      selectedValue === item.value &&
                        styles.optionRowTextActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </View>

                {selectedValue === item.value && (
                  <Ionicons
                    name="checkmark-circle"
                    size={22}
                    color="#2F80ED"
                  />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.container}
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 72 }]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="close" size={24} color="#111" />
            </TouchableOpacity>

            <Text style={styles.title}>Agregar nuevo</Text>
            <Text style={styles.subtitle}>Nuevo registro</Text>
          </View>

          <View style={styles.card}>
            <View style={styles.tabs}>
              {ENTRY_TYPES.map((type) => {
                const isSelected = selectedType === type.id;

                return (
                  <TouchableOpacity
                    key={type.id}
                    style={[
                      styles.tab,
                      isSelected && { backgroundColor: type.color },
                    ]}
                    onPress={() => {
                      setSelectedType(type.id);
                      clearFields();
                    }}
                  >
                    <Ionicons
                      name={type.icon}
                      size={16}
                      color={isSelected ? '#fff' : '#1F2937'}
                    />
                    <Text
                      style={[
                        styles.tabText,
                        isSelected && styles.tabTextActive,
                      ]}
                    >
                      {type.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {selectedType === 'expense' && renderExpenseForm()}
            {selectedType === 'income' && renderIncomeForm()}
            {selectedType === 'event' && renderEventForm()}

            <TouchableOpacity
              style={[
                styles.saveButton,
                { backgroundColor: activeType.color },
                saving && styles.saveButtonDisabled,
              ]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.saveButtonText}>{getButtonTitle()}</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <DateTimePickerModal
        visible={showDateTimeModal}
        isEvent={isEventPicker}
        initialDate={pickerInitialDate}
        onConfirm={handleConfirmDateTime}
        onClose={() => setShowDateTimeModal(false)}
      />

      {renderOptionPickerModal({
        visible: showExpenseCategoryPicker,
        title: 'Seleccionar categoría',
        options: EXPENSE_CATEGORIES,
        selectedValue: expenseCategory,
        onSelect: setExpenseCategory,
        onClose: () => setShowExpenseCategoryPicker(false),
      })}

      {renderOptionPickerModal({
        visible: showIncomeSourcePicker,
        title: 'Seleccionar fuente',
        options: INCOME_SOURCES,
        selectedValue: incomeSource,
        onSelect: setIncomeSource,
        onClose: () => setShowIncomeSourcePicker(false),
      })}

      <ReceiptCameraModal
        visible={showReceiptCamera}
        onClose={() => setShowReceiptCamera(false)}
        onUsePhoto={(uri) => { setReceiptUri(uri); setShowReceiptCamera(false); }}
      />

      <ReceiptViewerModal
        visible={showReceiptViewer}
        receiptUrl={receiptUri}
        onClose={() => setShowReceiptViewer(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F7FB',
  },
  keyboardView: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: '#F5F7FB',
  },
  content: {
    padding: 18,
    paddingBottom: 32,
  },
  header: {
    alignItems: 'center',
    marginBottom: 18,
    minHeight: 58,
    justifyContent: 'center',
  },
  closeButton: {
    position: 'absolute',
    left: 0,
    top: 10,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E6F0',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1F2937',
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#697386',
    marginTop: 4,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#D8E7FF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#F1F4F8',
    borderRadius: 12,
    padding: 4,
    marginBottom: 18,
  },
  tab: {
    flex: 1,
    minHeight: 40,
    borderRadius: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  tabText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#1F2937',
    marginLeft: 4,
  },
  tabTextActive: {
    color: '#fff',
  },
  inputGroup: {
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 7,
  },
  input: {
    minHeight: 46,
    borderWidth: 1,
    borderColor: '#DDE5F0',
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 15,
    color: '#1F2937',
    backgroundColor: '#FAFCFF',
    justifyContent: 'center',
  },
  notesInput: {
    minHeight: 96,
    paddingTop: 12,
    paddingBottom: 12,
  },
  amountBox: {
    borderWidth: 1.3,
    borderColor: '#BBA7E8',
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    backgroundColor: '#fff',
  },
  amountLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#697386',
    marginBottom: 6,
  },
  amountInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  amountCurrencySymbol: {
    fontSize: 26,
    fontWeight: '800',
    color: '#111',
    marginRight: 10,
  },
  amountInput: {
    flex: 1,
    fontSize: 28,
    fontWeight: '800',
    color: '#111',
    paddingVertical: 4,
  },
  selectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.3,
    borderColor: '#BBA7E8',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 14,
    backgroundColor: '#fff',
  },
  selectorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  selectorLabel: {
    fontSize: 13,
    color: '#111',
    fontWeight: '700',
    marginLeft: 12,
  },
  selectorValue: {
    fontSize: 16,
    color: '#111',
    fontWeight: 'bold',
    marginLeft: 12,
    marginTop: 2,
  },
  currencySelector: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  currencyOption: {
    flex: 1,
    borderWidth: 1.3,
    borderColor: '#DADDE5',
    borderRadius: 12,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    minHeight: 54,
  },
  currencyOptionActive: {
    borderColor: '#2F80ED',
    backgroundColor: '#EEF5FF',
  },
  currencyOptionText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#555',
  },
  currencyOptionTextActive: {
    color: '#2F80ED',
  },
  currencySymbol: {
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 2,
    color: '#333',
  },
  exchangeRateCard: {
    backgroundColor: '#F5F9FF',
    borderWidth: 1,
    borderColor: '#D7E7FF',
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
  },
  exchangeRateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  exchangeRateIconBox: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#E6F0FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  exchangeRateTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#111',
  },
  exchangeRateSubtitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 1,
  },
  exchangeRateValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2F80ED',
  },
  exchangeRateMeta: {
    fontSize: 12,
    color: '#777',
    marginTop: 3,
  },
  exchangeRateError: {
    fontSize: 13,
    color: '#EB5757',
    fontWeight: '600',
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityButton: {
    flex: 1,
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: '#F1F4F8',
    borderWidth: 1,
    borderColor: '#DDE5F0',
  },
  priorityText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1F2937',
  },
  priorityTextActive: {
    color: '#fff',
  },
  nativeFeatureCard: {
    minHeight: 56,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DDE5F0',
    backgroundColor: '#FAFCFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
  },
  nativeFeatureTextBox: {
    flex: 1,
    marginLeft: 10,
    marginRight: 8,
  },
  nativeFeatureTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1F2937',
  },
  nativeFeatureSubtitle: {
    fontSize: 12,
    color: '#697386',
    marginTop: 2,
  },
  useGpsButton: {
    backgroundColor: '#2F80ED',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  useGpsButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
  },
  receiptButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1.3,
    borderColor: '#2F80ED',
    backgroundColor: '#EEF5FF',
    marginBottom: 14,
  },
  receiptButtonText: {
    color: '#2F80ED',
    fontWeight: '800',
    fontSize: 14,
  },
  saveButton: {
    minHeight: 50,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  saveButtonDisabled: {
    opacity: 0.65,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#fff',
  },
  optionModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 18,
  },
  optionModalContent: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 18,
    maxHeight: '80%',
  },
  optionModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  optionModalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111',
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 6,
  },
  optionRowActive: {
    backgroundColor: '#EEF5FF',
  },
  optionRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionRowText: {
    fontSize: 15,
    color: '#333',
    fontWeight: '600',
    marginLeft: 12,
  },
  optionRowTextActive: {
    color: '#2F80ED',
  },
  dateModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 18,
  },
  dateModalContent: {
    width: '100%',
    maxHeight: '88%',
    backgroundColor: '#fff',
    borderRadius: 22,
    padding: 18,
  },
  dateModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  dateModalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111',
  },
  timeSelectorRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
    backgroundColor: '#F5F7FB',
    borderRadius: 16,
    paddingVertical: 12,
  },
  timeColumn: {
    alignItems: 'center',
    width: 90,
  },
  timeLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '700',
    marginBottom: 4,
  },
  timeButton: {
    width: 34,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timeValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111',
    marginVertical: 2,
  },
  timeSeparator: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111',
    marginHorizontal: 8,
    marginTop: 18,
  },
  monthRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  monthNavButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EEF5FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111',
  },
  weekDaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  weekDayText: {
    width: '14.28%',
    textAlign: 'center',
    fontSize: 12,
    color: '#2F80ED',
    fontWeight: '700',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarDay: {
    width: '14.28%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
  },
  selectedCalendarDay: {
    backgroundColor: '#2F80ED',
  },
  calendarDayText: {
    color: '#333',
    fontSize: 13,
  },
  selectedCalendarDayText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  selectButton: {
    backgroundColor: '#2F80ED',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 18,
  },
  selectButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
