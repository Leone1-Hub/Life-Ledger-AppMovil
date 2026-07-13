
const TOTAL_SEGMENTS = 4;

export const getPasswordStrength = (password) => {
  const value = String(password || '');

  if (value.length === 0) {
    return {
      level: 'empty',
      label: 'Escribe una contraseña',
      recommendation: '',
      color: '#9AA5B1',
      segments: 0,
      totalSegments: TOTAL_SEGMENTS,
      ratio: 0,
    };
  }

  const hasLower = /[a-z]/.test(value);
  const hasUpper = /[A-Z]/.test(value);
  const hasNumber = /[0-9]/.test(value);
  const hasSymbol = /[^A-Za-z0-9]/.test(value);
  const hasLetter = hasLower || hasUpper;

  if (hasLower && hasUpper && hasNumber && hasSymbol) {
    return {
      level: 'excellent',
      label: 'Excelente',
      recommendation: 'Contraseña con una combinación segura.',
      color: '#27AE60',
      segments: 4,
      totalSegments: TOTAL_SEGMENTS,
      ratio: 1,
    };
  }

  if (hasLower && hasUpper && hasNumber) {
    return {
      level: 'good',
      label: 'Buena',
      recommendation: 'Agrega un símbolo para alcanzar el nivel excelente.',
      color: '#2F80ED',
      segments: 3,
      totalSegments: TOTAL_SEGMENTS,
      ratio: 0.75,
    };
  }

  if (hasLetter && hasNumber) {
    return {
      level: 'medium',
      label: 'Media',
      recommendation: 'Agrega una mayúscula para mejorarla.',
      color: '#F2994A',
      segments: 2,
      totalSegments: TOTAL_SEGMENTS,
      ratio: 0.5,
    };
  }

  return {
    level: 'low',
    label: 'Baja',
    recommendation: 'Te recomendamos combinar letras, números y símbolos.',
    color: '#EB5757',
    segments: 1,
    totalSegments: TOTAL_SEGMENTS,
    ratio: 0.25,
  };
};

export const isPasswordAcceptable = (password) => {
  return String(password || '').trim().length > 0;
};
