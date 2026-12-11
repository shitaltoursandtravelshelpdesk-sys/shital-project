const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const pad = (n: number): string => (n < 10 ? '0' + n : String(n));

/** 1250 → "₹1,250", 125000 → "₹1,25,000" (Indian grouping, no Intl dependency). */
export const formatCurrency = (amount: number): string => {
  const [intPart, decPart] = Math.abs(amount).toFixed(2).split('.');
  const last3 = intPart.slice(-3);
  const rest = intPart.slice(0, -3);
  const grouped = rest ? rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last3 : last3;
  const sign = amount < 0 ? '-' : '';
  return sign + '₹' + grouped + (decPart === '00' ? '' : '.' + decPart);
};

/** → "Fri, 25 Sep 2026" */
export const formatDate = (d: Date): string =>
  DAYS[d.getDay()] + ', ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();

/** → "12:06 PM" */
export const formatTime = (d: Date): string => {
  const h = d.getHours() % 12 || 12;
  return h + ':' + pad(d.getMinutes()) + ' ' + (d.getHours() < 12 ? 'AM' : 'PM');
};

/** → "Fri, 25 Sep 2026, 12:06 PM" */
export const formatDateTime = (d: Date): string => formatDate(d) + ', ' + formatTime(d);

/** milliseconds → "HH:MM:SS" */
export const formatDuration = (ms: number): string => {
  const total = Math.max(0, Math.floor(ms / 1000));
  return pad(Math.floor(total / 3600)) + ':' + pad(Math.floor((total % 3600) / 60)) + ':' + pad(total % 60);
};
