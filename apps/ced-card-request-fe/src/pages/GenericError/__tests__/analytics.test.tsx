// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { ThemeProvider } from '@mui/material';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '../../../contexts';
import { appTheme } from '../../../core/theme/createAppTheme';
import { trackCardRequestEvent } from '../../../mixpanel/trackEvent';
import GenericError from '../index';

vi.mock('../../../mixpanel/trackEvent', () => ({
  trackCardRequestEvent: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('error analytics', () => {
  it.each([
    [[904], 'CED_REQUEST_PHOTO_ERROR', '904'],
    [[904, 905], 'CED_REQUEST_PHOTO_MULTIERROR', '904,905'],
    [[200], 'CED_REQUEST_ADDRESS_ERROR', '200'],
    [[200, 201], 'CED_REQUEST_ADDRESS_MULTIERROR', '200,201'],
    [[212, 213], 'CED_REQUEST_RESIDENTIAL_ADDRESS_ERROR', '212,213'],
    [['904', '905'], 'CED_REQUEST_PHOTO_MULTIERROR', '904,905'],
    [[107], 'CED_REQUEST_PERSON_DECEASED', '107'],
    [[500], 'CED_REQUEST_NOT_AVAILABLE', '500'],
    [[700], 'CED_REQUEST_CARD_ALREADY_ISSUED', '700'],
    [[701], 'CED_REQUEST_ON_EVALUATION', '701'],
    [[702], 'CED_REQUEST_INPS_ALREADY_OPEN', '702'],
  ] as const)(
    'tracks the specific event with codes %s in reason',
    (codes, eventName, reason) => {
      render(
        <ThemeProvider theme={appTheme}>
          <ToastProvider>
            <MemoryRouter>
              <GenericError errorCode={[...codes]} />
            </MemoryRouter>
          </ToastProvider>
        </ThemeProvider>,
      );

      expect(trackCardRequestEvent).toHaveBeenCalledWith(
        eventName,
        expect.objectContaining({
          event_category: 'KO',
          event_type: 'screen_view',
          reason,
        }),
      );
      expect(trackCardRequestEvent).not.toHaveBeenCalledWith(
        'CED_REQUEST_ERROR',
        expect.anything(),
      );
    },
  );

  it.each<[number | number[] | undefined, string]>([
    [undefined, ''],
    [999, '999'],
    [[904, 999], '904,999'],
  ])(
    'tracks the generic event when codes %s have no specific event',
    (codes, errorCodes) => {
      render(
        <ThemeProvider theme={appTheme}>
          <ToastProvider>
            <MemoryRouter>
              <GenericError
                errorCode={codes}
                fallbackRequestErrorEventName="CED_REQUEST_PHOTO_SAVING_ERROR"
              />
            </MemoryRouter>
          </ToastProvider>
        </ThemeProvider>,
      );

      expect(trackCardRequestEvent).toHaveBeenCalledWith('CED_REQUEST_ERROR', {
        event_type: 'error',
        event_category: 'KO',
        reason: errorCodes,
      });
      expect(trackCardRequestEvent).toHaveBeenCalledWith(
        'CED_REQUEST_PHOTO_SAVING_ERROR',
        {
          event_type: 'screen_view',
          event_category: 'KO',
          ...(errorCodes ? { reason: errorCodes } : {}),
        },
      );
    },
  );
});
