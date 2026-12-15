import { Box, type SxProps, type Theme } from '@mui/material';
import { Banner, IllusMIFirma } from '@pagopa/mui-italia';
import { useEffect, useRef, useState } from 'react';

const ENTITY_DETAIL_SURVEY_URL =
  'https://pagopa.qualtrics.com/jfe/form/SV_bw7dpQYxx6h89zU';

const SURVEY_BANNER_DISMISSED_AT_KEY = 'survey_banner_dismissed_at';
const SURVEY_BANNER_HIDDEN_MS = 30 * 24 * 60 * 60 * 1000;

const isSurveyBannerHidden = () => {
  try {
    const dismissedAt = Number(
      localStorage.getItem(SURVEY_BANNER_DISMISSED_AT_KEY),
    );
    return (
      dismissedAt > 0 && Date.now() - dismissedAt < SURVEY_BANNER_HIDDEN_MS
    );
  } catch {
    return false;
  }
};

const saveSurveyBannerDismissal = () => {
  try {
    localStorage.setItem(SURVEY_BANNER_DISMISSED_AT_KEY, String(Date.now()));
  } catch {
    return;
  }
};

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
  const [visible, setVisible] = useState(() => !isSurveyBannerHidden());
  const bannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const link = bannerRef.current?.querySelector('a');
    link?.removeAttribute('aria-labelledby');
    link?.setAttribute(
      'aria-label',
      'Vai al sondaggio. Raccontaci la tua esperienza con la Carta Europea della Disabilità e aiutaci a migliorare.',
    );
    bannerRef.current?.querySelector('p')?.setAttribute('aria-hidden', 'true');
  }, [visible]);

  if (!visible) return null;

  return (
    <Box sx={sx}>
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
          onClose={() => {
            saveSurveyBannerDismissal();
            setVisible(false);
          }}
          closeAriaLabel="Chiudi"
        />
      </Box>
    </Box>
  );
}
