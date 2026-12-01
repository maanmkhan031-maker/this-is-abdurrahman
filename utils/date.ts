// Pakistan timezone helpers
const PKT_OFFSET_MS = 5 * 60 * 60 * 1000; // UTC+5, no DST

export function getPakistanDate(): string {
  const now = new Date();
  const pkt = new Date(now.getTime() + PKT_OFFSET_MS);
  return pkt.toISOString().split('T')[0];
}

export function toPakistanDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const pkt = new Date(d.getTime() + PKT_OFFSET_MS);
  return pkt.toISOString().split('T')[0];
}

export function getMonthKey(date: Date = new Date()): string {
  const pkt = new Date(date.getTime() + PKT_OFFSET_MS);
  const y = pkt.getUTCFullYear();
  const m = String(pkt.getUTCMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function daysInMonth(monthKey: string): number {
  const [y, m] = monthKey.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}