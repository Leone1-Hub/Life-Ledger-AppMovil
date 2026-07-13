export const pad = (num) => String(num).padStart(2, '0');

export const formatDate = (dateObj) => {
  const year = dateObj.getFullYear();
  const month = pad(dateObj.getMonth() + 1);
  const day = pad(dateObj.getDate());
  return `${year}-${month}-${day}`;
};

export const formatDateTime = (dateObj) => {
  return `${formatDate(dateObj)} ${pad(dateObj.getHours())}:${pad(
    dateObj.getMinutes()
  )}`;
};

export const formatDisplayDate = (dateString) => {
  if (!dateString) {
    return 'Seleccionar fecha';
  }

  const onlyDate = dateString.split(' ')[0];
  const [year, month, day] = onlyDate.split('-').map(Number);

  if (!year || !month || !day) {
    return dateString;
  }

  const dateObj = new Date(year, month - 1, day);

  return dateObj.toLocaleDateString('es-PE', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const formatDisplayDateTime = (dateString) => {
  if (!dateString) {
    return 'Seleccionar fecha y hora';
  }

  const [datePart, timePart] = dateString.split(' ');
  const displayDate = formatDisplayDate(datePart);

  if (!timePart) {
    return displayDate;
  }

  const [hour, minute] = timePart.split(':').map(Number);
  const period = hour >= 12 ? 'PM' : 'AM';
  const formattedHour = hour % 12 || 12;
  const formattedMinute = String(minute || 0).padStart(2, '0');

  return `${displayDate} - ${formattedHour}:${formattedMinute} ${period}`;
};

export const getMonthLabel = (dateObj) => {
  return dateObj.toLocaleDateString('es-PE', {
    month: 'long',
    year: 'numeric',
  });
};

export const getMonthSummaryLabel = (dateObj) => {
  const month = dateObj.toLocaleDateString('es-PE', { month: 'long' });
  return `Resumen de ${month}`;
};

export const isSameMonth = (dateString, monthDate) => {
  if (!dateString) {
    return false;
  }

  const onlyDate = dateString.split(' ')[0];
  const [year, month, day] = onlyDate.split('-').map(Number);

  if (!year || !month || !day) {
    return false;
  }

  const parsedDate = new Date(year, month - 1, day);

  return (
    parsedDate.getFullYear() === monthDate.getFullYear() &&
    parsedDate.getMonth() === monthDate.getMonth()
  );
};

export const getTodayKey = () => formatDate(new Date());

export const parseDateStringToDate = (dateString) => {
  if (!dateString) {
    return new Date();
  }

  const [datePart, timePart] = dateString.split(' ');
  const [year, month, day] = datePart.split('-').map(Number);

  if (!year || !month || !day) {
    return new Date();
  }

  let hour = new Date().getHours();
  let minute = new Date().getMinutes();

  if (timePart) {
    const [parsedHour, parsedMinute] = timePart.split(':').map(Number);
    hour = Number.isNaN(parsedHour) ? 0 : parsedHour;
    minute = Number.isNaN(parsedMinute) ? 0 : parsedMinute;
  }

  return new Date(year, month - 1, day, hour, minute);
};

export const parseDateFromString = (dateString) => {
  if (!dateString) {
    return null;
  }

  const onlyDate = dateString.split(' ')[0];
  const [year, month, day] = onlyDate.split('-').map(Number);

  if (!year || !month || !day) {
    return null;
  }

  return new Date(year, month - 1, day);
};

export const formatDateKey = (dateObj) => formatDate(dateObj);

export const getPreviousMonthDate = (dateObj) => {
  const previous = new Date(dateObj);
  previous.setMonth(previous.getMonth() - 1);
  return previous;
};

export const getDateAgeInDays = (dateString) => {
  if (!dateString) {
    return 999;
  }

  const today = new Date(getTodayKey());
  const apiDate = new Date(dateString);
  const diffMs = today.getTime() - apiDate.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
};

export const formatTimeToAMPM = (hour, minute = 0) => {
  const period = hour >= 12 ? 'PM' : 'AM';
  const formattedHour = hour % 12 || 12;
  const formattedMinute = String(minute).padStart(2, '0');
  return `${formattedHour}:${formattedMinute} ${period}`;
};
