
//Fechas en la app

function nowIso() {
  return new Date().toISOString();
}

function toMonthKey(dateStr) {
  if (!dateStr) return null;
  return String(dateStr).slice(0, 7);
}

function toDayKey(dateStr) {
  if (!dateStr) return null;
  return String(dateStr).slice(0, 10);
}

function currentMonthKey() {
  return new Date().toISOString().slice(0, 7);
}

function previousMonthKey(monthKey) {
  const [year, month] = String(monthKey).split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, 1));
  date.setUTCMonth(date.getUTCMonth() - 1);
  return date.toISOString().slice(0, 7);
}

function daysInMonth(monthKey) {
  const [year, month] = String(monthKey).split('-').map(Number);
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function dayRange(startDate, endDate) {
  const days = [];
  const cursor = new Date(Date.UTC(
    startDate.getUTCFullYear(),
    startDate.getUTCMonth(),
    startDate.getUTCDate()
  ));
  const end = new Date(Date.UTC(
    endDate.getUTCFullYear(),
    endDate.getUTCMonth(),
    endDate.getUTCDate()
  ));
  while (cursor <= end) {
    days.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return days;
}

const SHORT_DAY_LABELS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

function shortDayLabel(dayKey) {
  const date = new Date(`${dayKey}T00:00:00Z`);
  return SHORT_DAY_LABELS[date.getUTCDay()] || '';
}

module.exports = {
  nowIso,
  toMonthKey,
  toDayKey,
  currentMonthKey,
  previousMonthKey,
  daysInMonth,
  dayRange,
  shortDayLabel,
};
