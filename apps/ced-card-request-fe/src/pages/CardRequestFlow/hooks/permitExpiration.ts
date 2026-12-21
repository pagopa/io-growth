/**
 * Residence-permit expiry, required only when `idCittadinanza` is 3.
 * The API field `dataScadenzaPermessoSoggiorno` is an ISO datetime or null.
 * The form collects it as three inputs. An incomplete or impossible date stays null.
 */

/**
 * Citizenship id that requires a residence-permit expiry date.
 * check on apps/ced-card-request-fe/src/pages/CardRequestFlow/hooks/usePersonalDataForm.ts
 */
export const NON_EU_CITIZENSHIP = 3;

/** Day, month, and year shown in the permit expiry inputs. */
export type PermitParts = { day: string; month: string; year: string };

/**
 * Returns the three permit inputs empty.
 *
 * @returns Blank day, month, and year.
 */
export const emptyPermitParts = (): PermitParts => ({
  day: '',
  month: '',
  year: '',
});

/**
 * Splits a stored ISO date or datetime into the three inputs.
 * Leading zeros are removed. Any other value returns empty inputs.
 *
 * @param value - `dataScadenzaPermessoSoggiorno` from the request form.
 * @returns Day, month, and year for the inputs.
 */
export const permitPartsFromIso = (
  value: string | null | undefined,
): PermitParts => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value ?? '');
  if (!match) return emptyPermitParts();
  return {
    year: match[1],
    month: String(Number(match[2])),
    day: String(Number(match[3])),
  };
};

/**
 * Joins the three inputs into an ISO datetime when they are a real calendar date.
 *
 * @param parts - Current day, month, and year input values.
 * @returns `YYYY-MM-DDT00:00:00.000Z`, or `null` when a part is missing or the date does not exist.
 */
export const permitIsoFromParts = (parts: PermitParts): string | null => {
  const { day, month, year } = parts;
  if (
    !/^\d{1,2}$/.test(day) ||
    !/^\d{1,2}$/.test(month) ||
    !/^\d{4}$/.test(year)
  ) {
    return null;
  }
  const iso = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== iso) {
    return null;
  }
  return `${iso}T00:00:00.000Z`;
};
