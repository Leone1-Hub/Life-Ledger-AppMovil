const { z } = require('zod');
const { CURRENCIES, INCOME_SOURCES } = require('../config/constants');

const dateRegex = /^\d{4}-\d{2}-\d{2}/;

const createIncomeSchema = z.object({
  amount: z.number().positive('Amount must be greater than 0'),
  currency: z.enum(CURRENCIES),
  amountPEN: z.number().positive('amountPEN must be greater than 0'),
  exchangeRate: z.number().positive().optional(),
  source: z.enum(INCOME_SOURCES, { errorMap: () => ({ message: 'Unknown income source' }) }),
  date: z.string().regex(dateRegex, 'Date must be YYYY-MM-DD'),
  notes: z.string().max(500).optional().default(''),
  clientId: z.string().optional(),
});

const updateIncomeSchema = z.object({
  amount: z.number().positive().optional(),
  currency: z.enum(CURRENCIES).optional(),
  amountPEN: z.number().positive().optional(),
  exchangeRate: z.number().positive().optional(),
  source: z.enum(INCOME_SOURCES).optional(),
  date: z.string().regex(dateRegex).optional(),
  notes: z.string().max(500).optional(),
}).refine((data) => Object.keys(data).length > 0, { message: 'No fields to update' });

module.exports = { createIncomeSchema, updateIncomeSchema };
