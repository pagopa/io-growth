export const toApiDateTime = (formDate: string | undefined): string => {
  if (!formDate) return '';
  const [day, month, year] = formDate.split('/');

  if (!day || !month || !year) return '';

  return new Date(Date.UTC(+year, +month - 1, +day)).toISOString();
};

/** Accepts `YYYY-MM-DD` or an ISO datetime. Empty stays null. */
export const toIsoDateTime = (
  value: string | null | undefined,
): string | null => {
  if (!value) return null;
  if (value.includes('T')) return value;
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00.000Z` : value;
};

export const toFormDate = (dateTime: string): string => {
  const [date] = dateTime.split('T');
  const [year, month, day] = date.split('-');

  return day && month && year ? `${day}/${month}/${year}` : dateTime;
};
