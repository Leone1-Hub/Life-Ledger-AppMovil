const { z } = require('zod');

const passwordSchema = z.string().min(1, 'La contraseña es obligatoria');

const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(60),
  lastname: z.string().trim().min(1, 'Lastname is required').max(60),
  email: z.string().trim().toLowerCase().email('A valid email is required'),
  password: passwordSchema,
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('A valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(10, 'refreshToken is required'),
});

const logoutSchema = z.object({
  refreshToken: z.string().min(10, 'refreshToken is required'),
});

const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email('A valid email is required'),
});

const resetPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email('A valid email is required'),
  code: z.string().regex(/^\d{6}$/, 'Code must be 6 digits'),
  newPassword: passwordSchema,
});

module.exports = {
  registerSchema,
  loginSchema,
  refreshSchema,
  logoutSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
};
