import { isPasswordAcceptable } from './passwordUtils';

export const validateEmail = (email) => {
  const value = String(email || '').trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(value);
};

export const validateRequired = (value) => {
  return String(value ?? '').trim().length > 0;
};

export const validateAmount = (amount) => {
  const numericAmount = Number(amount);

  if (!String(amount ?? '').trim()) {
    return null;
  }

  if (Number.isNaN(numericAmount) || numericAmount <= 0) {
    return null;
  }

  return numericAmount;
};

export const validateLogin = (email, password) => {
  if (!email || !password) {
    return 'Email y contraseña son obligatorios';
  }
  if (!validateEmail(email)) {
    return 'El correo debe tener un formato válido';
  }
  if (!password) {
    return 'Ingresa una contraseña';
  }
  return '';
};

export const isStrongPassword = (password) => {
  const value = String(password || '');
  return (
    value.length >= 8 &&
    /[a-z]/.test(value) &&
    /[A-Z]/.test(value) &&
    /[0-9]/.test(value) &&
    /[^A-Za-z0-9]/.test(value)
  );
};

export const validateRegisterFields = ({ name, lastname, email, password }) => {
  if (!validateRequired(name) || !validateRequired(lastname)) {
    return 'Completa todos los campos';
  }
  if (!validateEmail(email)) {
    return 'El correo debe tener un formato válido';
  }
  if (!isPasswordAcceptable(password)) {
    return 'Ingresa una contraseña';
  }
  return '';
};

export const validatePasswordStrength = (password) => isStrongPassword(password);
