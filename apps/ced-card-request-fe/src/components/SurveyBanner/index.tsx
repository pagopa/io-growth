import { FeedbackOutlined } from '@mui/icons-material';
import { Box, type SxProps, type Theme } from '@mui/material';
import { Banner } from '@pagopa/mui-italia';
import { useState } from 'react';
import { CARD_REQUEST_SURVEY_URL } from '../../externalLinks';

const singleHeaderRowSx: SxProps<Theme> = {
  '& section > div > .MuiStack-root': {
    display: 'grid',
    gridTemplateColumns: 'auto 1fr auto',
    alignItems: 'center',
    gap: 1,
  },
  '& .MuiStack-root .MuiStack-root': { display: 'contents' },
  '& p, & a': { gridColumn: 2, justifySelf: 'start' },
  '& .MuiIconButton-root': { gridArea: '1 / 3', p: '2px' },
};

type SurveyBannerProps = {
  onClose?: () => void;
};

export const SurveyBanner = ({ onClose }: SurveyBannerProps) => {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <Box sx={singleHeaderRowSx}>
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
