import { PriorityHigh } from '@mui/icons-material';
import { Button, Link } from '@mui/material';
import { Body } from '@pagopa/io-core-ui';
import { FlowNotice } from '../../components/FlowNotice';
import { ELIGIBILITY_HELP_URL } from '../../externalLinks';
import { useTrackLandedInPage } from '../../mixpanel/useTrackLandedInPage';

export function MissingItalianDocument({
  onClose,
  onBack,
}: {
  onClose: () => void;
  onBack: () => void;
}) {
  useTrackLandedInPage('CED_REQUEST_DOCUMENT_MISSING', {
    event_category: 'KO',
  });

  return (
    <FlowNotice
      icon={PriorityHigh}
      title="Devi avere un documento che attesta l'invalidità per continuare"
      description={
        <Body>
          La Carta Europea della Disabilità può essere rilasciata solo a chi ha
          una condizione di disabilità ufficialmente riconosciuta in Italia.{' '}
          <Link
            href={ELIGIBILITY_HELP_URL}
            onClick={(event) => {
              event.preventDefault();
              window.location.replace(ELIGIBILITY_HELP_URL);
            }}
          >
            Scopri di più
          </Link>
        </Body>
      }
    >
      <Button variant="contained" onClick={onClose}>
        Ok, chiudi
      </Button>
      <Button variant="text" onClick={onBack}>
        Torna indietro
      </Button>
    </FlowNotice>
  );
}
