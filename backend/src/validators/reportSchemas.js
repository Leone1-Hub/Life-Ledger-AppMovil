const { z } = require('zod');

const monthRegex = /^\d{4}-\d{2}$/;

const monthQuerySchema = z.object({
  month: z.string().regex(monthRegex, 'month must be YYYY-MM').optional(),
});

const overviewQuerySchema = z.object({
  range: z.enum(['7d', '30d', 'month']).optional().default('7d'),
});

const recentQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).optional().default(10),
});

module.exports = { monthQuerySchema, overviewQuerySchema, recentQuerySchema };
