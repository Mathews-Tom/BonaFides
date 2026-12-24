// SPDX-License-Identifier: MIT OR Apache-2.0
/** First and last day covered by YYYY, YYYY-MM or YYYY-MM-DD as comparable numbers; null when it is not a real date. */
export function dateBounds(value: string): [number, number] | null {
  if (!/^\d{4}(-\d{2}(-\d{2})?)?$/.test(value)) return null;
  const parts = value.split('-').map(Number);
  const year = parts[0]!;
  const month = parts[1] ?? 1;
  const day = parts[2] ?? 1;
  const days = [31, year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (!year || month < 1 || month > 12 || day < 1 || day > days[month - 1]!) return null;
  const lastMonth = parts.length > 1 ? month : 12;
  const lastDay = parts.length > 2 ? day : days[lastMonth - 1]!;
  return [year * 10000 + month * 100 + day, year * 10000 + lastMonth * 100 + lastDay];
}
