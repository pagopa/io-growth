import { Box, Button, Stack, useTheme } from '@mui/material';
import { LabelCaption, ListSkeleton, WarningBanner } from '@pagopa/io-core-ui';
import {
  APP_ROUTES,
  toOpportunityDetailRoute,
} from '../../../../app/routeConfig';
import { DiscoveryListItem } from '../../../../components';
import { useNavigate } from 'react-router-dom';
import { useGetOpportunitiesSearchQuery } from '../../../../features/opportunities/api';
import { generateDiscoveryItemsConfig } from '../../constants';
import { trackBrowserEvent } from '../../../../mixpanel/trackEvent';
import { useTrackErrorEvent } from '../../../../mixpanel/useTrackErrorEvent';

const DiscoverySection = () => {
  const navigate = useNavigate();
  const theme = useTheme();

  const { data, isLoading, isError, refetch } = useGetOpportunitiesSearchQuery({
    limit: 10,
  });

  const discoveryItems = generateDiscoveryItemsConfig(data?.items);

  useTrackErrorEvent('CED_OPPORTUNITIES_OVERVIEW_ERROR', isError);

  const handleShowAllClick = () => {
    trackBrowserEvent('CED_SHOW_OPPORTUNITY_LIST', { event_type: 'tap' });
    navigate(APP_ROUTES.OPPORTUNITIES_LIST);
  };

  const handleItemClick = (item: (typeof discoveryItems)[number]) => {
    trackBrowserEvent('CED_OPPORTUNITY_SELECTED', {
      event_type: 'tap',
      opportunity_name: item.title,
      organization_name: item.operatorName,
      organization_fiscal_code: item.operatorFiscalCode,
      location_name: '',
    });
    navigate(toOpportunityDetailRoute(item.id), {
      state: { source: 'home' },
    });
  };

  const renderList = () => {
    if (isError) {
      return (
        <WarningBanner
          title="C’è stato un problema nel caricamento delle opportunità."
          action={{
            label: 'Ricarica',
            onClick: () => void refetch(),
          }}
        />
      );
    }

    if (isLoading) {
      return <ListSkeleton length={3} includeMargin={true} />;
    }

    if (!discoveryItems || discoveryItems.length === 0) {
      return <WarningBanner title="Non ci sono opportunità da mostrare." />;
    }

    return discoveryItems?.map((item, index, list) => (
      <DiscoveryListItem
        {...item}
        key={item.id}
        sx={{ backgroundColor: theme.palette.background.paper }}
        divider={index < list.length - 1}
        onClick={() => handleItemClick(item)}
      />
    ));
  };

  return (
    <Stack direction="column">
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Box px={3} sx={{ flexShrink: 0 }}>
          <LabelCaption>NUOVE OPPORTUNITÀ</LabelCaption>
        </Box>
        <Button
          variant="text"
          sx={{ color: theme.palette.common.primaryButton }}
          onClick={handleShowAllClick}
        >
          Mostra tutte
        </Button>
      </Stack>
      {renderList()}
    </Stack>
  );
};

export default DiscoverySection;
