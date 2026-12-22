// @vitest-environment jsdom

import { act, render, screen } from '@testing-library/react';
import { createRef, type ReactNode } from 'react';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { describe, expect, it, vi } from 'vitest';
import type { StepRef } from '../../../types';
import { getInvalidFocusTarget } from '../../../utils/getInvalidFocusTarget';
import { PhotoUploadStep } from '../index';

const theme = createTheme({
  palette: {
    common: {
      neutralGray: '#f4f5f8',
      neutralBlack: '#0e0f13',
      primaryButton: '#0b3ee3',
    },
  },
});

vi.mock('../../../../../hooks', () => ({
  useAppDispatch: () => vi.fn(),
  useAppSelector: () => undefined,
}));

vi.mock('@pagopa/mui-italia', () => ({
  MIButton: ({ children }: { children: ReactNode }) => (
    <button>{children}</button>
  ),
}));

vi.mock('../../../../../mixpanel/trackEvent', () => ({
  trackCardRequestEvent: vi.fn(),
}));

vi.mock('../PhotoGuidelinesModal', () => ({
  PhotoGuidelinesModal: () => null,
}));

describe('PhotoUploadStep', () => {
  it('marks and focuses photo upload when continuing without a photo', async () => {
    const stepRef = createRef<StepRef>();
    render(
      <ThemeProvider theme={theme}>
        <PhotoUploadStep ref={stepRef} />
      </ThemeProvider>,
    );

    await act(async () => {
      expect(await stepRef.current?.validate()).toBe(false);
    });

    const uploadButton = screen.getByRole('button', {
      name: /^Aggiungi$/,
    });
    const errorId = uploadButton.getAttribute('aria-describedby') ?? '';

    expect(uploadButton.getAttribute('data-invalid')).toBe('true');
    expect(uploadButton.getAttribute('aria-invalid')).toBe('true');
    expect(errorId).not.toBe('');
    expect(document.getElementById(errorId)?.textContent).toContain(
      'Devi caricare una foto per continuare',
    );

    const focusTarget = getInvalidFocusTarget(document.body);
    expect(focusTarget).toBe(uploadButton);
    focusTarget?.focus();
    expect(document.activeElement).toBe(uploadButton);
  });
});
