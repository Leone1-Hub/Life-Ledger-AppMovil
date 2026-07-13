const { z } = require('zod');
const { EXPENSE_CATEGORIES, CURRENCIES } = require('../config/constants');

const dateRegex = /^\d{4}-\d{2}-\d{2}/;

const baseExpense = {
  amount: z.number().positive('Amount must be greater than 0'),
  currency: z.enum(CURRENCIES),
  amountPEN: z.number().positive('amountPEN must be greater than 0'),
  exchangeRate: z.number().positive().optional(),
  exchangeRateDate: z.string().optional(),
  exchangeRateSource: z.string().optional(),
  category: z.enum(EXPENSE_CATEGORIES, { errorMap: () => ({ message: 'Unknown category' }) }),
  date: z.string().regex(dateRegex, 'Date must be YYYY-MM-DD'),
  notes: z.string().max(500).optional().default(''),
  receiptUrl: z.string().nullable().optional(),
  clientId: z.string().optional(),
};

const createExpenseSchema = z.object(baseExpense);

const updateExpenseSchema = z.object({
  amount: baseExpense.amount.optional(),
  currency: baseExpense.currency.optional(),
  amountPEN: baseExpense.amountPEN.optional(),
  exchangeRate: baseExpense.exchangeRate,
  exchangeRateDate: baseExpense.exchangeRateDate,
  exchangeRateSource: baseExpense.exchangeRateSource,
  category: z.enum(EXPENSE_CATEGORIES).optional(),
  date: z.string().regex(dateRegex).optional(),
  notes: z.string().max(500).optional(),
  receiptUrl: z.string().nullable().optional(),
}).refine((data) => Object.keys(data).length > 0, { message: 'No fields to update' });

module.exports = { createExpenseSchema, updateExpenseSchema };
