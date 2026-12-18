import { describe, expect, it } from 'vitest';
import { getFieldError } from '../useStepValidation';

const tribunalProvince = {
  required: true,
  maxLength: 2,
  pattern: /^[A-Za-z]{2}$/,
  patternMessage: 'Inserisci la sigla di 2 lettere (es. RM)',
};

const addressProvince = {
  required: true,
  maxLength: 3,
  pattern: /^[A-Za-z]{2,3}$/,
  patternMessage: 'Inserisci la sigla di 2 o 3 lettere (es. RM)',
};

describe('getFieldError', () => {
  it('rejects a non-letter province code with that field pattern message', () => {
    expect(getFieldError({ value: '01', rules: tribunalProvince })).toBe(
      'Inserisci la sigla di 2 lettere (es. RM)',
    );
    expect(getFieldError({ value: '01', rules: addressProvince })).toBe(
      'Inserisci la sigla di 2 o 3 lettere (es. RM)',
    );
  });

  it('accepts a letter code that matches the field rule', () => {
    expect(
      getFieldError({ value: 'RM', rules: tribunalProvince }),
    ).toBeUndefined();
    expect(
      getFieldError({ value: 'ROM', rules: addressProvince }),
    ).toBeUndefined();
  });

  it('uses the length message when the code is longer than maxLength', () => {
    expect(getFieldError({ value: 'ROM', rules: tribunalProvince })).toBe(
      'Massimo 2 caratteri',
    );
  });
});
