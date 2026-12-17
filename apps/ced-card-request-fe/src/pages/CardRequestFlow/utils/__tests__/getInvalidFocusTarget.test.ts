// @vitest-environment jsdom

import { describe, expect, it } from 'vitest';
import { getInvalidFocusTarget } from '../getInvalidFocusTarget';

describe('getInvalidFocusTarget', () => {
  it('focuses the title of an invalid radio group', () => {
    const stepFields = document.createElement('div');
    stepFields.innerHTML = `
      <h3 id="question" tabindex="-1" aria-describedby="error">
        Ti è stato rilasciato in una provincia o regione autonoma?
      </h3>
      <div
        role="radiogroup"
        aria-invalid="true"
        aria-labelledby="question"
        aria-describedby="error"
      >
        <label><input type="radio" name="province" value="yes" /> Sì</label>
        <label><input type="radio" name="province" value="no" /> No</label>
        <div id="error">Campo obbligatorio</div>
      </div>
    `;
    document.body.append(stepFields);

    const title = stepFields.querySelector('#question');
    const focusTarget = getInvalidFocusTarget(stepFields);
    expect(focusTarget).toBe(title);
    focusTarget?.focus();
    expect(document.activeElement).toBe(title);
    stepFields.remove();
  });

  it('keeps focus on a non-radio invalid field', () => {
    const stepFields = document.createElement('div');
    stepFields.innerHTML = '<input aria-invalid="true" />';
    const invalidField = stepFields.querySelector('input');

    expect(getInvalidFocusTarget(stepFields)).toBe(invalidField);
  });
});
