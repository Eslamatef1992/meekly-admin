export function fmtMoney(n, currency = 'KWD') {
  const v = Number(n || 0);
  return new Intl.NumberFormat('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 }).format(v) + ' ' + currency;
}

// Business dates (voucher_date, movement_date, entry_date): DATE-only, YYYY-MM-DD
export function fmtDate(d) {
  if (!d) return '';
  // Keep as-is if already yyyy-mm-dd string; otherwise take the date portion from Date.
  const s = String(d);
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  return new Date(d).toISOString().slice(0, 10);
}

// Timestamps (created_at, updated_at, posted_at, started_at…): shown in Asia/Kuwait.
// DB stores UTC, browser treats ISO as UTC, so just format with the Kuwait timezone.
const KUWAIT_TZ = 'Asia/Kuwait';
export function fmtDateTime(d) {
  if (!d) return '';
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: KUWAIT_TZ,
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
      hour12: false,
    }).format(new Date(d));
  } catch {
    return String(d);
  }
}
