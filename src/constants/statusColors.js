export const PRIORITY_COLORS = {
  High: {
    label: 'Alta',
    primary: '#D32F2F',
    background: '#FDECEC',
    text: '#9B1C1C',
  },
  Medium: {
    label: 'Media',
    primary: '#F59E0B',
    background: '#FFF4D6',
    text: '#92400E',
  },
  Low: {
    label: 'Baja',
    primary: '#16A34A',
    background: '#EAF8EF',
    text: '#166534',
  },
};

export const STATUS_COLORS = {
  completed: { primary: '#16A34A', background: '#EAF8EF', text: '#166534' },
  pending: { primary: '#F59E0B', background: '#FFF4D6', text: '#92400E' },
  canceled: { primary: '#4B5563', background: '#F3F4F6', text: '#1F2937' },
  inProgress: { primary: '#2F80ED', background: '#EEF5FF', text: '#1E40AF' },
  overdue: { primary: '#D32F2F', background: '#FDECEC', text: '#9B1C1C' },
};

export const getPriorityTheme = (priority) => (
  PRIORITY_COLORS[priority] || STATUS_COLORS.inProgress
);

export const getPriorityLabel = (priority) => (
  PRIORITY_COLORS[priority]?.label || priority || 'Evento'
);

