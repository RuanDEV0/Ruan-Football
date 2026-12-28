const MONTHS = [
  'jan.',
  'fev.',
  'mar.',
  'abr.',
  'mai.',
  'jun.',
  'jul.',
  'ago.',
  'set.',
  'out.',
  'nov.',
  'dez.',
] as const;

/** Aceita `AAAA-MM` ou, quando o mês não foi informado, `AAAA`. */
export function formatYearMonth(value: string): string {
  const [year = '', month] = value.split('-');
  return month ? `${MONTHS[Number(month) - 1] ?? ''} ${year}` : year;
}

export function formatPeriod({
  start,
  end,
}: {
  readonly start?: string | undefined;
  readonly end?: string | undefined;
}): string {
  if (!start) return end ? `concluído em ${formatYearMonth(end)}` : '';
  if (start === end) return formatYearMonth(start);
  return `${formatYearMonth(start)} – ${end ? formatYearMonth(end) : 'atual'}`;
}
