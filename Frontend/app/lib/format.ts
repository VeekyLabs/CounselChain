type DateInput = string | number | Date | null | undefined;

const DATE_FORMATTER = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
});

const DATE_TIME_FORMATTER = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

/** Shared parser/formatter that tolerates missing or invalid date values. */
function format(
  value: DateInput,
  formatter: Intl.DateTimeFormat,
  fallback: string,
): string {
  if (value === null || value === undefined || value === "") return fallback;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return formatter.format(date);
}

export function formatDate(value: DateInput, fallback = "-"): string {
  return format(value, DATE_FORMATTER, fallback);
}

export function formatDateTime(value: DateInput, fallback = "-"): string {
  return format(value, DATE_TIME_FORMATTER, fallback);
}
