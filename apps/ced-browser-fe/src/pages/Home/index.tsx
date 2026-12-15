import { Box, Collapse, Stack } from '@mui/material';
import { LabelCaption, Title, VSpacer } from '@pagopa/io-core-ui';
import { Banner, IllusMIEarth } from '@pagopa/mui-italia';
import { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { APP_ROUTES, toEntityDetailRoute } from '../../app/routeConfig';
import { theme } from '../../core/theme';
import { Carousel } from './components/Carousel';
import DiscoverySection from './components/DiscoverySection';
import { EntitiesSearch } from './components/EntitiesSearch';
import { PARTNERS_CARDS_CONFIG } from './constants';
import { trackBrowserEvent } from '../../mixpanel/trackEvent';
import { useTrackLandedInPage } from '../../mixpanel/useTrackLandedInPage';

export default function HomePage() {
  const navigate = useNavigate();
  const [isSearchActive, setIsSearchActive] = useState(false);

  useTrackLandedInPage('CED_OPPORTUNITIES_HOME');

  const handleOpenEUList = useCallback(() => {
    trackBrowserEvent('CED_SHOW_EUROPE_LIST', {
      event_type: 'tap',
    });
    navigate(APP_ROUTES.EUROPEAN_OPPORTUNITIES);
  }, [navigate]);

  const partnersList = useMemo(
    () =>
      PARTNERS_CARDS_CONFIG.map((partner) => ({
        ...partner,
        onClick: partner.entityId
          ? () => {
              trackBrowserEvent('CED_ORGANIZATION_SELECTED', {
                organization_name: partner.title,
                organization_fiscal_code: '',
              });
              navigate(toEntityDetailRoute(partner.entityId), {
                state: { source: 'home' },
              });
            }
          : undefined,
      })),
    [navigate],
  );

  return (
    <Stack
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        height: '100dvh',
        width: '100%',
        overflowY: 'auto',
        overflowX: 'hidden',
        overscrollBehaviorY: 'contain',
        backgroundColor: theme.palette.background.paper,
      }}
    >
      <Stack direction="column" px={3} pt={3}>
        <Collapse in={!isSearchActive}>
          <Title text="Scopri le opportunità" variant="LG" />
          <VSpacer size={16} />
        </Collapse>
        <EntitiesSearch
          isSearchActive={isSearchActive}
          setIsSearchActive={setIsSearchActive}
        />
      </Stack>

      {!isSearchActive && (
        <>
          <Stack direction="column" gap={2}>
            <Box px={3} sx={{ flexShrink: 0 }}>
              <LabelCaption>IN PRIMO PIANO</LabelCaption>
            </Box>
            {/* TODO: after API implementation, attach banner and loading skeleton */}
            <Carousel list={partnersList} />
          </Stack>
          <DiscoverySection />
          <Box px={3} sx={{ flexShrink: 0 }}>
            <Banner
              data-home-europe-banner="true"
              color="white"
              cta={{
                label: 'Scopri dove usarla',
                onClick: handleOpenEUList,
              }}
              message="Diversi Paesi dell'Unione Europea offrono opportunità a chi ha la Carta Europea della Disabilità."
              title="Sai che la Carta vale anche in Europa?"
              variant="primary"
              illustration={<IllusMIEarth size={56} />}
            />
          </Box>
          <Box sx={{ height: '40px', flexShrink: 0 }} />
        </>
      )}
    </Stack>
  );
}
