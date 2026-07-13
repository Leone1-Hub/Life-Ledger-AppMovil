export const CATEGORY_COLORS = [
  '#2F80ED',
  '#F2994A',
  '#EB5757',
  '#27AE60',
  '#9B51E0',
  '#00A3A3',
];

export const EXPENSE_CATEGORIES = [
  { label: 'Comida y restaurantes', value: 'Food & Dining', icon: 'restaurant-outline' },
  { label: 'Vivienda', value: 'Housing', icon: 'home-outline' },
  { label: 'Transporte', value: 'Transportation', icon: 'car-outline' },
  { label: 'Compras', value: 'Shopping', icon: 'bag-outline' },
  { label: 'Salud', value: 'Health', icon: 'medkit-outline' },
  { label: 'Educación', value: 'Education', icon: 'school-outline' },
  { label: 'Internet', value: 'Internet', icon: 'wifi-outline' },
  { label: 'Entretenimiento', value: 'Entertainment', icon: 'game-controller-outline' },
  { label: 'Otros', value: 'Other', icon: 'pricetag-outline' },
];

export const INCOME_SOURCES = [
  { label: 'Sueldo', value: 'Salary', icon: 'briefcase-outline' },
  { label: 'Trabajo freelance', value: 'Freelance', icon: 'laptop-outline' },
  { label: 'Negocio', value: 'Business', icon: 'storefront-outline' },
  { label: 'Inversión', value: 'Investment', icon: 'trending-up-outline' },
  { label: 'Regalo', value: 'Gift', icon: 'gift-outline' },
  { label: 'Reembolso', value: 'Refund', icon: 'return-down-back-outline' },
  { label: 'Otros', value: 'Other', icon: 'cash-outline' },
];

export const getCategoryIcon = (categoryName) => {
  const name = String(categoryName || '').toLowerCase();

  if (name.includes('housing') || name.includes('rent') || name.includes('home')) {
    return 'home-outline';
  }

  if (name.includes('food') || name.includes('dining') || name.includes('restaurant')) {
    return 'restaurant-outline';
  }

  if (name.includes('transport') || name.includes('car') || name.includes('bus')) {
    return 'car-outline';
  }

  if (name.includes('health')) return 'medkit-outline';
  if (name.includes('shopping')) return 'bag-outline';
  if (name.includes('salary')) return 'cash-outline';
  if (name.includes('internet')) return 'wifi-outline';

  return 'pricetag-outline';
};

export const getExpenseCategoryIcon = (category) => {
  const found = EXPENSE_CATEGORIES.find((item) => item.value === category);
  return found ? found.icon : 'grid-outline';
};

export const getIncomeSourceIcon = (source) => {
  const found = INCOME_SOURCES.find((item) => item.value === source);
  return found ? found.icon : 'cash-outline';
};

export const getExpenseCategoryLabel = (category) => {
  const found = EXPENSE_CATEGORIES.find((item) => item.value === category);
  return found ? found.label : category || 'Otros';
};

export const getIncomeSourceLabel = (source) => {
  const found = INCOME_SOURCES.find((item) => item.value === source);
  return found ? found.label : source || 'Ingreso';
};
