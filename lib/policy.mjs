export const FIELD = 21888242871839275222246405745257275088548364400416034343698204186575808495617n;
export const POLICY = Object.freeze({referenceDate: '2026-12-01', minimumAge: 16});

export function parseDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error('Invalid calendar date');
  const [year, month, day] = value.split('-').map(Number);
  const d = new Date(Date.UTC(year, month - 1, day));
  if (year < 1900 || year > 2200 || d.getUTCFullYear() !== year || d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day) throw new Error('Invalid calendar date');
  return {year, month, day, encoded: year * 10000 + month * 100 + day};
}

export function publicPolicy(policy = POLICY) {
  const date = parseDate(policy.referenceDate);
  if (!Number.isInteger(policy.minimumAge) || policy.minimumAge < 1 || policy.minimumAge > 120) throw new Error('Invalid age threshold');
  const year = date.year - policy.minimumAge;
  // Birthdays on 29 February mature on 1 March in non-leap years.
  const lastDay = new Date(Date.UTC(year, date.month, 0)).getUTCDate();
  const cutoffDate = year * 10000 + date.month * 100 + Math.min(date.day, lastDay);
  return {referenceDate: String(date.encoded), minimumAge: String(policy.minimumAge), cutoffDate: String(cutoffDate)};
}

export function canonicalField(value) {
  return typeof value === 'string' && /^(0|[1-9]\d*)$/.test(value) && value.length <= 77 && BigInt(value) < FIELD;
}
