import { FeedbackOutlined } from '@mui/icons-material';
import { Box, type SxProps, type Theme } from '@mui/material';
import { Banner } from '@pagopa/mui-italia';
import { useEffect, useRef, useState } from 'react';
import { CARD_REQUEST_SURVEY_URL } from '../../externalLinks';

const surveyBannerSx: SxProps<Theme> = {
  '& section': { position: 'relative' },
  '& section > div > .MuiStack-root': {
    display: 'grid',
    gridTemplateColumns: 'auto 1fr auto',
    alignItems: 'center',
    gap: 1,
  },
  '& .MuiStack-root .MuiStack-root': { display: 'contents' },
  '& p, & a': { gridColumn: 2, justifySelf: 'start' },
  '& .MuiIconButton-root': { gridArea: '1 / 3', p: '2px' },
  '& a': {
    position: 'static',
    '&::after': { content: '""', position: 'absolute', inset: 0 },
  },
};

type SurveyBannerProps = {
  onClose?: () => void;
};

export const SurveyBanner = ({ onClose }: SurveyBannerProps) => {
  const [visible, setVisible] = useState(true);
  const bannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const banner = bannerRef.current;
    banner?.querySelector('section')?.removeAttribute('aria-labelledby');
    const link = banner?.querySelector('a');
    link?.removeAttribute('aria-labelledby');
    link?.setAttribute(
      'aria-label',
      'Vai al sondaggio. Puoi dirci com’è andata? Raccontaci la tua esperienza con la richiesta della Carta Europea della Disabilità e aiutaci a migliorare.',
    );
    banner
      ?.querySelectorAll('h6, p')
      .forEach((element) => element.setAttribute('aria-hidden', 'true'));
  }, [visible]);

  if (!visible) return null;

  return (
    <Box ref={bannerRef} sx={surveyBannerSx}>
      <Banner
        variant="tertiary"
        icon={
          <FeedbackOutlined
            fontSize="small"
            sx={{ display: 'block', color: 'common.decorativeIcon' }}
          />
        }
        title="Puoi dirci com’è andata?"
        message="Raccontaci la tua esperienza con la richiesta della Carta Europea della Disabilità e aiutaci a migliorare."
        cta={{
          label: 'Vai al sondaggio',
          href: CARD_REQUEST_SURVEY_URL,
        }}
        onClose={() => {
          setVisible(false);
          onClose?.();
        }}
        closeAriaLabel="Chiudi"
      />
    </Box>
  );
};
