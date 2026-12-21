import { Alert, Box, Button, type SxProps, type Theme } from '@mui/material';
import { Banner, IllusMIFirma } from '@pagopa/mui-italia';
import { useEffect, useRef, useState } from 'react';
import {
  useDismissSurveyBannerMutation,
  useGetSurveyBannerDismissalQuery,
} from '../../features/surveyBanner/api.js';

const ENTITY_DETAIL_SURVEY_URL =
  'https://pagopa.qualtrics.com/jfe/form/SV_bw7dpQYxx6h89zU';

const surveyBannerSx: SxProps<Theme> = {
  '& section': { position: 'relative', bgcolor: 'common.neutralGray' },
  '& h6': { display: 'none' },
  '& a': {
    position: 'static',
    '&::after': { content: '""', position: 'absolute', inset: 0 },
  },
};

type SurveyBannerProps = {
  sx?: SxProps<Theme>;
};

export function SurveyBanner({ sx }: SurveyBannerProps) {
  const {
    data: dismissal,
    isError: isDismissalLoadError,
    isLoading,
    refetch,
  } = useGetSurveyBannerDismissalQuery();
  const [dismissSurveyBanner, { isLoading: isSaving }] =
    useDismissSurveyBannerMutation();
  const [dismissedAfterSave, setDismissedAfterSave] = useState(false);
  const [hasSaveError, setHasSaveError] = useState(false);
  const bannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const link = bannerRef.current?.querySelector('a');
    link?.removeAttribute('aria-labelledby');
    link?.setAttribute(
      'aria-label',
      'Vai al sondaggio. Raccontaci la tua esperienza con la Carta Europea della Disabilità e aiutaci a migliorare.',
    );
    bannerRef.current?.querySelector('p')?.setAttribute('aria-hidden', 'true');
  }, [dismissal?.isDismissed, dismissedAfterSave]);

  if (isLoading && dismissal === undefined) return null;

  const isVisible = !dismissal?.isDismissed && !dismissedAfterSave;
  const hasLoadError = isDismissalLoadError && dismissal === undefined;

  const handleClose = () => {
    if (isSaving) return;

    setHasSaveError(false);
    void dismissSurveyBanner()
      .unwrap()
      .then(
        () => setDismissedAfterSave(true),
        () => setHasSaveError(true),
      );
  };

  return (
    <Box sx={sx}>
      {(hasLoadError || hasSaveError) && (
        <Alert
          action={
            hasLoadError ? (
              <Button
                color="inherit"
                onClick={() => void refetch()}
                size="small"
              >
                Riprova
              </Button>
            ) : undefined
          }
          severity="error"
        >
          {hasLoadError
            ? 'Non è stato possibile verificare se hai già chiuso il banner.'
            : 'Non è stato possibile salvare la chiusura del banner. Riprova.'}
        </Alert>
      )}
      {isVisible && (
        <Box ref={bannerRef} sx={surveyBannerSx}>
          <Banner
            variant="tertiary"
            icon={<IllusMIFirma size={40} title="" />}
            title=""
            message="Raccontaci la tua esperienza con la Carta Europea della Disabilità e aiutaci a migliorare."
            cta={{
              label: 'Vai al sondaggio',
              href: ENTITY_DETAIL_SURVEY_URL,
            }}
            onClose={handleClose}
            closeAriaLabel="Chiudi"
          />
        </Box>
      )}
    </Box>
  );
}
