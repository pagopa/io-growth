// @vitest-environment jsdom

import { render, screen } from '@testing-library/react';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns as AdapterDateFnsV3 } from '@mui/x-date-pickers/AdapterDateFnsV3';
import { describe, expect, it, vi } from 'vitest';
import { AppDatePicker } from '../index';

describe('AppDatePicker', () => {
  it('marks the input invalid when validation fails', () => {
    render(
      <LocalizationProvider dateAdapter={AdapterDateFnsV3}>
        <AppDatePicker
          label="Data di rilascio"
          value=""
          onChange={vi.fn()}
          error
          helperText="Campo obbligatorio"
        />
      </LocalizationProvider>,
    );

    const input = screen.getByRole('textbox');
    expect(input.getAttribute('data-invalid')).toBe('true');
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });
});
