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
        titleId="companion-title"
        errorId="companion-error"
      />,
    );

    expect(markup).toContain('aria-labelledby="companion-title"');
    expect(markup).toContain('id="companion-error"');
    expect(markup).toContain('aria-describedby="companion-error"');
    expect(markup).toContain('tabindex="-1"');
  });
});
