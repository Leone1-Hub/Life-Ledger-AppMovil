import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import TransactionCard from '../TransactionCard';
import ReceiptViewerModal from '../../src/components/receipts/ReceiptViewerModal';

export default function RecentTransactionsSection({ recentTransactions }) {
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.title}>Transacciones recientes</Text>
      </View>

      {recentTransactions.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>Aún no hay transacciones este mes.</Text>
        </View>
      ) : (
        recentTransactions.map((transaction) => (
          <TransactionCard
            key={`${transaction.type}-${transaction.id}`}
            title={transaction.title}
            subtitle={transaction.subtitle}
            amount={transaction.amount}
            displayAmount={transaction.displayAmount}
            convertedAmountLabel={transaction.convertedAmountLabel}
            date={transaction.date}
            isIncome={transaction.isIncome}
            icon={transaction.icon}
            receiptUrl={transaction.receiptUrl}
            onViewReceipt={setSelectedReceipt}
          />
        ))
      )}

      <ReceiptViewerModal
        visible={Boolean(selectedReceipt)}
        receiptUrl={selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#D8E7FF',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#222',
  },
  emptyBox: {
    backgroundColor: '#F5F7FB',
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E6F0',
  },
  emptyText: {
    fontSize: 14,
    color: '#777',
  },
});
