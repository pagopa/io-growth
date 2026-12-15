import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { CompanionAvailabilityRadioGroup } from '../CompanionAvailabilityRadioGroup';

vi.mock('../../../../../hooks', () => ({
  useAppDispatch: () => vi.fn(),
  useAppSelector: () => () => null,
}));

describe('CompanionAvailabilityRadioGroup', () => {
  it('makes the validation message focusable', () => {
    const markup = renderToStaticMarkup(
      <CompanionAvailabilityRadioGroup
        error
        helperText="* Campo obbligatorio"
      />,
    );

    expect(markup).toContain('id="companion-availability-error"');
    expect(markup).toContain('tabindex="-1"');
  });
});
