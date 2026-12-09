import { Box, Button, useTheme } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { APP_ROUTES } from '../../app/routeConfig';
import { trackCardRequestEvent } from '../../mixpanel/trackEvent';
import { useTrackLandedInPage } from '../../mixpanel/useTrackLandedInPage';
import { getRequestInfoLinkTapped } from '../../mixpanel/requestInfoEvent';
import { MarkdownRenderer } from '../../components/Typography/MarkdownRender';
import { CED_INFORMATION_URL, ELIGIBILITY_HELP_URL } from '../../externalLinks';
import CED_hero from '../../../public/CED_hero.png';
import CED_frame1 from '../../../public/CED_frame1.png';
import CED_frame2 from '../../../public/CED_frame2.png';

const REQUEST_CARD_URL = 'https://www.google.com/';
const PRIVACY_URL = REQUEST_CARD_URL;
const TERMS_URL = REQUEST_CARD_URL;

export default function CardRequestInfoPage() {
  const navigate = useNavigate();
  const theme = useTheme();

  useTrackLandedInPage('CED_CARD_REQUEST_INFO');
  useTrackLandedInPage('CED_REQUEST_HOMEPAGE');

  const handleContinue = () => {
    trackCardRequestEvent('CED_CARD_REQUEST_START', { event_type: 'tap' });
    trackCardRequestEvent('CED_REQUEST_START', { event_type: 'tap' });
    navigate(APP_ROUTES.CONSENT);
  };

  const handleInfoLinkClick = (label: string, href: string) => {
    const linkTapped = getRequestInfoLinkTapped(label, href);

    if (linkTapped) {
      trackCardRequestEvent('CED_REQUEST_INFO', {
        event_type: 'tap',
        link_tapped: linkTapped,
      });
    }
  };

  const markdownContent = `
  \n![](${CED_hero})
  ## Carta Europea della Disabilità: cos’è e come funziona\n
  La Carta Europea della Disabilità è il documento che permette alle persone con disabilità di accedere a diverse opportunità su beni e servizi, pubblici o privati, in Italia e in Europa.
  \nLa richiesta della carta è **gratuita** e non ci sono limiti di utilizzo.
  \n![](${CED_frame2})
  ##### Chi può richiederla?
  Le **persone con disabilità** in possesso di un documento ufficiale che attesti la propria condizione.
  \n[Consulta le categorie di aventi diritto](${ELIGIBILITY_HELP_URL}).
  \n
  ##### Cosa serve
  Ti basta premere su "Richiedi la Carta" e in pochi passaggi puoi inviare la richiesta all'INPS.
  \nTi servirà **una tua foto in primo piano**. \nPotrebbe esserti richiesto anche **il documento che attesta l’invalidità**.
  \nDopo il rilascio, potrai anche aggiungere la versione digitale della carta al Portafoglio.
  \n
  ![](${CED_frame1})
  ##### Come si usa
  **Nei punti di accesso fisici e online** dei partner, mostra la tua carta per usufruire delle opportunità su trasporti, spettacoli, attività culturali e molto altro.
  \nPer saperne di più, [vai al sito della Carta Europea della Disabilità](${CED_INFORMATION_URL}).\n
  ^^Continuando dichiari di aver letto e compreso [l’Informativa sul trattamento dei dati personali](${PRIVACY_URL}) e i [Termini e condizioni](${TERMS_URL}) del servizio.^^
  `;

  return (
    <Box
      sx={{
        minHeight: '100dvh',
        bgcolor: theme.palette.common.neutralGray,
      }}
    >
      <Box
        sx={{
          px: 3,
          pt: 4,
          pb: 'calc(200px + env(safe-area-inset-bottom, 0px))',
        }}
      >
        <MarkdownRenderer
          content={markdownContent}
          onLinkClick={handleInfoLinkClick}
        />
      </Box>
      <Box
        sx={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 10,
          bgcolor: theme.palette.common.neutralGray,
          borderTop: `1px solid ${theme.palette.divider}`,
          maxWidth: '100%',
          px: 3,
          pt: 2,
          pb: 'calc(12px + env(safe-area-inset-bottom, 0px))',
        }}
      >
        <Button
          fullWidth
          variant="contained"
          onClick={handleContinue}
          sx={{
            height: 52,
            borderRadius: '10px',
            bgcolor: theme.palette.common.primaryButton,
          }}
        >
          Richiedi la Carta
        </Button>

        <Button
          fullWidth
          variant="text"
          onClick={() => {
            trackCardRequestEvent('CED_REQUEST_EXIT', { event_type: 'tap' });
            window.location.replace('iossoapi://cancel');
          }}
          sx={{
            mt: 1,
            color: theme.palette.common.primaryButton,
          }}
        >
          Annulla
        </Button>
      </Box>
    </Box>
  );
}
