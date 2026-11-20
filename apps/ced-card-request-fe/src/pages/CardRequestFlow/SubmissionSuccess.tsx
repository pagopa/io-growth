import { Check } from '@mui/icons-material';
import { Box, useTheme } from '@mui/material';
import { VSpacer } from '@pagopa/io-core-ui';
import { useRef } from 'react';
import { FocusedNoticeTitle } from '../../components/FlowNotice/index.js';
import { MarkdownRenderer } from '../../components/Typography/MarkdownRender';
import { CopyToClipboardButton, SurveyBanner } from '../../components';
import { useAppSelector } from '../../hooks';
import { selectNumDomus } from '../../features/status/selectors';
import { useTrackLandedInPage } from '../../mixpanel/useTrackLandedInPage';
import { trackCardRequestEvent } from '../../mixpanel/trackEvent';

export default function SubmissionSuccess() {
  const theme = useTheme();
  useTrackLandedInPage('CED_CARD_REQUEST_SUCCESS');
  useTrackLandedInPage('CED_REQUEST_UX_SUCCESS');

  const numDomus = useAppSelector(selectNumDomus);
  const headingRef = useRef<HTMLDivElement>(null);

  const markdownContent = numDomus
    ? `Riceverai un messaggio su IO con gli aggiornamenti sulla tua richiesta.
Per identificare la tua richiesta in caso di problemi, salva questo codice:
Numero Domus: **${numDomus}**.`
    : `Riceverai un messaggio su IO con gli aggiornamenti sulla tua richiesta.
Il numero identificativo della pratica non è disponibile al momento.`;

  return (
    <Box
      sx={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        overflowY: 'auto',
        backgroundColor: theme.palette.common.neutralGray,
        p: 3,
      }}
    >
      <Box
        sx={{
          mt: 'auto',
          p: { xs: 3, sm: 4 },
          textAlign: 'center',
        }}
      >
        <Box
          sx={{
            width: 72,
            height: 72,
            borderRadius: '50%',
            bgcolor: theme.palette.common.decorativeBlue,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 3,
            mx: 'auto',
          }}
        >
          <Check
            sx={{ color: theme.palette.common.primaryButton, fontSize: 32 }}
          />
        </Box>

        <Box ref={headingRef} tabIndex={-1} sx={{ outline: 'none' }}>
          <FocusedNoticeTitle text="Richiesta inviata!" />
        </Box>
        <VSpacer size={8} />
        <MarkdownRenderer content={markdownContent} />
        <VSpacer size={32} />
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2,
          }}
        >
          {numDomus && (
            <CopyToClipboardButton
              textToCopy={numDomus}
              onCopy={() =>
                trackCardRequestEvent('CED_REQUEST_UX_SUCCESS_COPY_NUMBER', {
                  event_type: 'tap',
                })
              }
              a11yMessage="Numero Domus copiato"
              size="medium"
              variant="contained"
              sx={{
                bgcolor: theme.palette.common.primaryButton,
                textTransform: 'none',
                borderRadius: 2,
                '& .MuiButton-startIcon': { color: 'inherit' },
              }}
              aria-label="Copia numero domus"
            />
          )}
        </Box>
      </Box>
      <Box sx={{ mb: 'auto' }}>
        <SurveyBanner onClose={() => headingRef.current?.focus()} />
      </Box>
    </Box>
  );
}
