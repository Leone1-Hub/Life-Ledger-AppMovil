import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function TransactionCard({
  title,
  subtitle,
  amount,
  displayAmount,
  convertedAmountLabel,
  date,
  isIncome,
  icon,
  receiptUrl,
  onViewReceipt,
}) {
  const { width } = useWindowDimensions();
  const hasReceipt = !isIncome && Boolean(receiptUrl);
  const receiptLabel = width < 380 ? 'Comprobante' : 'Ver comprobante';
  const amountLabel =
    displayAmount || `$${Number(amount || 0).toFixed(2)}`;

  return (
    <View style={styles.card}>
      <View style={styles.left}>
        <View
          style={[
            styles.iconBox,
            { backgroundColor: isIncome ? '#E8F8EF' : '#FDECEC' },
          ]}
        >
          <Ionicons
            name={icon || (isIncome ? 'arrow-down-circle-outline' : 'arrow-up-circle-outline')}
            size={22}
            color={isIncome ? '#27AE60' : '#EB5757'}
          />
        </View>

        <View style={styles.textGroup}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
          <Text style={styles.date}>{date}</Text>
        </View>
      </View>

      <View style={[styles.amountGroup, hasReceipt && styles.amountGroupWithAction]}>
        <View style={styles.amountTop}>
          <Text
            style={[
              styles.amount,
              { color: isIncome ? '#27AE60' : '#EB5757' },
            ]}
          >
            {isIncome ? '+' : '-'}{amountLabel}
          </Text>

          {convertedAmountLabel ? (
            <Text style={styles.convertedAmount}>{convertedAmountLabel}</Text>
          ) : null}
        </View>

        {hasReceipt ? (
          <TouchableOpacity
            style={styles.receiptAction}
            onPress={() => onViewReceipt?.(receiptUrl)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="receipt-outline" size={13} color="#2F80ED" />
            <Text style={styles.receiptActionText} numberOfLines={1}>
              {receiptLabel}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E0E6F0',
  },

  left: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
    paddingRight: 8,
  },

  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  textGroup: {
    flex: 1,
  },

  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#222',
  },

  subtitle: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },

  date: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },

  amount: {
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'right',
  },

  amountGroup: {
    alignItems: 'flex-end',
    justifyContent: 'flex-start',
    marginLeft: 10,
    maxWidth: 132,
  },

  amountGroupWithAction: {
    justifyContent: 'space-between',
    minHeight: 58,
  },

  amountTop: {
    alignItems: 'flex-end',
  },

  convertedAmount: {
    fontSize: 11,
    fontWeight: '600',
    color: '#777',
    marginTop: 2,
  },
  receiptAction: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    paddingVertical: 4,
    paddingHorizontal: 2,
    gap: 4,
    minHeight: 28,
  },
  receiptActionText: {
    color: '#2F80ED',
    fontSize: 13,
    fontWeight: '600',
    flexShrink: 1,
  },
});
