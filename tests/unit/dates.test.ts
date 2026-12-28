import { expect, it } from 'vitest';
import { formatPeriod, formatYearMonth } from '@/lib/dates';

it('formats months and years in Portuguese without inventing the missing month', () => {
  expect(formatYearMonth('2025-11')).toBe('nov. 2025');
  expect(formatYearMonth('2023')).toBe('2023');
});

it('formats open, closed and single periods', () => {
  expect(formatPeriod({ start: '2025-11' })).toBe('nov. 2025 – atual');
  expect(formatPeriod({ start: '2025-02', end: '2025-07' })).toBe('fev. 2025 – jul. 2025');
  expect(formatPeriod({ start: '2025-05', end: '2025-05' })).toBe('mai. 2025');
  expect(formatPeriod({ end: '2026-02' })).toBe('concluído em fev. 2026');
});
