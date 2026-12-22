import { PriorityHigh } from '@mui/icons-material';
import { Button } from '@mui/material';
import { Body, VSpacer } from '@pagopa/io-core-ui';
import { useLocation } from 'react-router-dom';
import { FlowNotice } from '../../components/FlowNotice';
import { useAppSelector } from '../../hooks';
import { trackCardRequestEvent } from '../../mixpanel/trackEvent';
import { useTrackErrorEvent } from '../../mixpanel/useTrackErrorEvent';

const Unauthorized = () => {
  const { state } = useLocation();
  const sessionExpired = useAppSelector((store) => store.auth.sessionExpired);
  const fimsSessionExpired = (state as { fimsSessionExpired?: boolean } | null)
    ?.fimsSessionExpired;

  useTrackErrorEvent(
    'CED_REQUEST_FIMS_SESSION_EXPIRED',
    Boolean(sessionExpired || fimsSessionExpired),
    { event_category: 'KO' },
  );

  return (
    <FlowNotice
      icon={PriorityHigh}
      title="È passato troppo tempo"
      description={
        <>
          <Body>
            I dati inseriti nell&apos;ultimo passaggio potrebbero non essere
            stati salvati.
          </Body>
          <VSpacer size={16} />
          <Body>
            Chiudi l’app e accedi di nuovo per continuare la richiesta.
          </Body>
        </>
      }
    >
      <Button
        variant="contained"
        onClick={() =>
          trackCardRequestEvent('CED_REQUEST_EXIT', { event_type: 'tap' }, () =>
            window.location.replace('iossoapi://cancel'),
          )
        }
      >
        Chiudi
      </Button>
    </FlowNotice>
  );
};

export default Unauthorized;
