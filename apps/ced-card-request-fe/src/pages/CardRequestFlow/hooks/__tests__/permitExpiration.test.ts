import { describe, expect, it } from 'vitest';
import { permitIsoFromParts, permitPartsFromIso } from '../permitExpiration';

describe('permitExpiration', () => {
  it('stores a calendar date as an ISO datetime', () => {
    expect(permitIsoFromParts({ day: '31', month: '12', year: '2037' })).toBe(
      '2037-12-31T00:00:00.000Z',
    );
  });

  it('reads the calendar date back from an ISO datetime', () => {
    expect(permitPartsFromIso('2037-12-31T00:00:00.000Z')).toEqual({
      day: '31',
      month: '12',
      year: '2037',
    });
  });

  it('returns null for an incomplete or impossible date', () => {
    expect(
      permitIsoFromParts({ day: '31', month: '2', year: '2037' }),
    ).toBeNull();
    expect(
      permitIsoFromParts({ day: '', month: '12', year: '2037' }),
    ).toBeNull();
  });
});
