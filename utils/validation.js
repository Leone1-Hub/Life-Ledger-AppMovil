// Función para calcular la fuerza de la contraseña
export const getPasswordStrength = (password) => {
  let strength = 0;
  if (password.length >= 6) strength++;
  if (/[A-Z]/.test(password)) strength++;
  if (/[0-9]/.test(password)) strength++;
  if (/[^A-Za-z0-9]/.test(password)) strength++;

  if (strength <= 1) return 'Débil';
  if (strength <= 3) return 'Normal';
  return 'Fuerte';
};

// Función de validación del formulario para login 
export const validateLogin = (email, password) => {
  if (!email || !password) {
    return 'Email y contraseña son obligatorios';
  }
  if (!email.includes('@')) {
    return 'El correo debe tener un formato válido';
  }
  if (password.length < 6) {
    return 'La contraseña debe tener al menos 6 caracteres';
  }
  return '';
};

// Función de validación del formulario para create
export const validateRegister = (email, password, telefono) => {
  if (!email || !password || !telefono) {
    return 'Todos los campos son obligatorios';
  }

  if (!email.includes('@')) {
    return 'El correo debe tener un formato válido';
  }

  if (password.length < 6) {
    return 'La contraseña debe tener al menos 6 caracteres';
  }

  if (telefono.length !== 9) {
    return 'El teléfono debe tener exactamente 9 dígitos';
  }

  return '';
};