const { z } = require('zod');
const { EVENT_TYPES, EVENT_PRIORITIES } = require('../config/constants');

const dateRegex = /^\d{4}-\d{2}-\d{2}/;

const locationSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  address: z.string().max(300).optional().default(''),
}).nullable().optional();

const createEventSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(120),
  date: z.string().regex(dateRegex, 'Date must start with YYYY-MM-DD'),
  endDate: z.string().regex(dateRegex).optional(),
  eventType: z.enum(EVENT_TYPES).optional().default('Other'),
  priority: z.enum(EVENT_PRIORITIES).optional().default('Medium'),
  notes: z.string().max(500).optional().default(''),
  reminderEnabled: z.boolean().optional().default(false),
  notificationId: z.string().nullable().optional(),
  location: locationSchema,
  clientId: z.string().optional(),
});

const updateEventSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  date: z.string().regex(dateRegex).optional(),
  endDate: z.string().regex(dateRegex).nullable().optional(),
  eventType: z.enum(EVENT_TYPES).optional(),
  priority: z.enum(EVENT_PRIORITIES).optional(),
  notes: z.string().max(500).optional(),
  reminderEnabled: z.boolean().optional(),
  notificationId: z.string().nullable().optional(),
  location: locationSchema,
}).refine((data) => Object.keys(data).length > 0, { message: 'No fields to update' });

module.exports = { createEventSchema, updateEventSchema };
