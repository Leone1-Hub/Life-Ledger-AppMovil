import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TouchableOpacity, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CalendarDayCell from './CalendarDayCell';
import { formatDate, pad } from '../../utils/dateUtils';

const WEEK_DAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MONTH_NAMES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

function buildCalendarDays(monthDate) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const startDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();
  const days = [];
  for (let i = 0; i < startDay; i += 1) days.push(null);
  for (let day = 1; day <= totalDays; day += 1) days.push(new Date(year, month, day));
  return days;
}

export default function DateTimePickerModal({
  visible, isEvent = false, initialDate, onConfirm, onClose,
}) {
  const { width, height } = useWindowDimensions();
  const [tempDate, setTempDate] = useState(initialDate || new Date());
  const [tempHour, setTempHour] = useState((initialDate || new Date()).getHours());
  const [tempMinute, setTempMinute] = useState((initialDate || new Date()).getMinutes());
  const [pickerMonth, setPickerMonth] = useState(
    new Date((initialDate || new Date()).getFullYear(), (initialDate || new Date()).getMonth(), 1)
  );

  useEffect(() => {
    if (visible) {
      const base = initialDate || new Date();
      setTempDate(base);
      setTempHour(base.getHours());
      setTempMinute(base.getMinutes());
      setPickerMonth(new Date(base.getFullYear(), base.getMonth(), 1));
    }
  }, [visible, initialDate]);

  const changeMonth = (direction) => {
    setPickerMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + direction, 1));
  };

  const handleConfirm = () => {
    const result = new Date(tempDate);
    result.setHours(tempHour);
    result.setMinutes(tempMinute);
    onConfirm(result);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.card, { width: Math.min(width - 32, 520), maxHeight: height * 0.88 }]}>
          <View style={styles.header}>
            <Text style={styles.title}>{isEvent ? 'Seleccionar fecha y hora' : 'Seleccionar fecha'}</Text>
            <TouchableOpacity onPress={onClose} accessibilityLabel="Cerrar selector de fecha">
              <Ionicons name="close" size={24} color="#111" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {isEvent && (
              <View style={styles.timeRow}>
                <View style={styles.timeColumn}>
                  <Text style={styles.timeLabel}>Hora</Text>
                  <TouchableOpacity style={styles.timeBtn} onPress={() => setTempHour((h) => (h + 1) % 24)} accessibilityLabel="Aumentar hora">
                    <Ionicons name="chevron-up" size={20} color="#2F80ED" />
                  </TouchableOpacity>
                  <Text style={styles.timeValue}>{pad(tempHour)}</Text>
                  <TouchableOpacity style={styles.timeBtn} onPress={() => setTempHour((h) => (h - 1 + 24) % 24)} accessibilityLabel="Disminuir hora">
                    <Ionicons name="chevron-down" size={20} color="#2F80ED" />
                  </TouchableOpacity>
                </View>

                <Text style={styles.colon}>:</Text>

                <View style={styles.timeColumn}>
                  <Text style={styles.timeLabel}>Min</Text>
                  <TouchableOpacity style={styles.timeBtn} onPress={() => setTempMinute((m) => (m + 5) % 60)} accessibilityLabel="Aumentar minuto">
                    <Ionicons name="chevron-up" size={20} color="#2F80ED" />
                  </TouchableOpacity>
                  <Text style={styles.timeValue}>{pad(tempMinute)}</Text>
                  <TouchableOpacity style={styles.timeBtn} onPress={() => setTempMinute((m) => (m - 5 + 60) % 60)} accessibilityLabel="Disminuir minuto">
                    <Ionicons name="chevron-down" size={20} color="#2F80ED" />
                  </TouchableOpacity>
                </View>
              </View>
            )}

            <View style={styles.monthRow}>
              <TouchableOpacity style={styles.monthNav} onPress={() => changeMonth(-1)} accessibilityLabel="Mes anterior">
                <Ionicons name="chevron-back" size={22} color="#2F80ED" />
              </TouchableOpacity>
              <Text style={styles.monthTitle}>{MONTH_NAMES[pickerMonth.getMonth()]} {pickerMonth.getFullYear()}</Text>
              <TouchableOpacity style={styles.monthNav} onPress={() => changeMonth(1)} accessibilityLabel="Mes siguiente">
                <Ionicons name="chevron-forward" size={22} color="#2F80ED" />
              </TouchableOpacity>
            </View>

            <View style={styles.weekRow}>
              {WEEK_DAYS.map((day) => <Text key={day} style={styles.weekDay}>{day}</Text>)}
            </View>

            <View style={styles.grid}>
              {buildCalendarDays(pickerMonth).map((dayDate, index) => {
                if (!dayDate) return <View key={`empty-${index}`} style={styles.emptyCell} />;
                const isSelected = formatDate(dayDate) === formatDate(tempDate);
                return (
                  <CalendarDayCell
                    key={formatDate(dayDate)}
                    day={dayDate.getDate()}
                    isSelected={isSelected}
                    onPress={() => setTempDate(dayDate)}
                  />
                );
              })}
            </View>
          </ScrollView>

          <TouchableOpacity style={styles.confirmButton} onPress={handleConfirm} accessibilityLabel="Confirmar fecha">
            <Text style={styles.confirmText}>Seleccionar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16 },
  card: { backgroundColor: '#fff', borderRadius: 24, padding: 18 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 19, fontWeight: 'bold', color: '#111111' },
  timeRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 12, backgroundColor: '#F5F7FB', borderRadius: 16, paddingVertical: 10 },
  timeColumn: { alignItems: 'center', width: 84 },
  timeLabel: { fontSize: 12, color: '#666666', fontWeight: '700', marginBottom: 2 },
  timeBtn: { width: 34, height: 26, justifyContent: 'center', alignItems: 'center' },
  timeValue: { fontSize: 26, fontWeight: 'bold', color: '#111111' },
  colon: { fontSize: 26, fontWeight: 'bold', color: '#111111', marginHorizontal: 8, marginTop: 16 },
  monthRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  monthNav: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#EEF5FF', justifyContent: 'center', alignItems: 'center' },
  monthTitle: { fontSize: 16, fontWeight: 'bold', color: '#111111' },
  weekRow: { flexDirection: 'row', marginBottom: 6 },
  weekDay: { width: '14.2857%', textAlign: 'center', fontSize: 11, color: '#2F80ED', fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  emptyCell: { width: '14.2857%', aspectRatio: 1 },
  confirmButton: { backgroundColor: '#2F80ED', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 14 },
  confirmText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});
