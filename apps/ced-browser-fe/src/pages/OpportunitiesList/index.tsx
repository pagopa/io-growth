import { Box } from '@mui/material';
import { ListSkeleton, WarningBanner } from '@pagopa/io-core-ui';
import { useEffect, useRef, type UIEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { toOpportunityDetailRoute } from '../../app/routeConfig';
import { DiscoveryListItem, PageHeader } from '../../components';
import { theme } from '../../core/theme';
import { useGetOpportunitiesListInfiniteQuery } from '../../features/opportunities/api';
import { generateDiscoveryItemsConfig } from '../Home/constants';
import { useTrackLandedInPage } from '../../mixpanel/useTrackLandedInPage';
import { useTrackErrorEvent } from '../../mixpanel/useTrackErrorEvent';
import { trackBrowserEvent } from '../../mixpanel/trackEvent';

const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
} as const;

export default function OpportunitiesList() {
  const navigate = useNavigate();
  const nextPageRef = useRef<HTMLDivElement>(null);

  const {
    data,
    isFetching,
    isFetchingNextPage,
    isError,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useGetOpportunitiesListInfiniteQuery();

  const isLoading = isFetching && !data;

  const items = generateDiscoveryItemsConfig(
    data?.pages.flatMap((page) => page.items),
  );

  const handleScroll = ({ currentTarget }: UIEvent<HTMLElement>) => {
    const { scrollHeight, scrollTop, clientHeight } = currentTarget;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 100;

    if (isAtBottom && hasNextPage && !isFetchingNextPage && !isError) {
      void fetchNextPage();
    }
  };

  useEffect(() => {
    if (isFetchingNextPage) trackBrowserEvent('CED_OPPORTUNITY_LIST_SCROLL');
  }, [isFetchingNextPage]);

  useTrackLandedInPage('CED_OPPORTUNITY_LIST');
  useTrackErrorEvent('CED_OPPORTUNITY_LIST_ERROR', isError);
  useTrackErrorEvent(
    'CED_OPPORTUNITY_LIST_EMPTY',
    !isError && !isLoading && (!items || items.length === 0),
  );

  const handleItemClick = (
    item: ReturnType<typeof generateDiscoveryItemsConfig>[number],
  ) => {
    trackBrowserEvent('CED_OPPORTUNITY_SELECTED', {
      event_type: 'tap',
      opportunity_name: item.title,
      organization_name: item?.operatorName,
      organization_fiscal_code: item?.operatorFiscalCode,
      location_name: '',
    });
    navigate(toOpportunityDetailRoute(item.id), {
      state: { source: 'opportunity_list' },
    });
  };

  const handleRetryNextPage = () => {
    const lastItem = nextPageRef.current?.previousElementSibling;
    if (lastItem instanceof HTMLElement) lastItem.focus();
    void fetchNextPage();
  };

  const getNextPageMessage = () => {
    if (isFetchingNextPage) return 'Caricamento di altre opportunità';
    if (!isError && data && data.pages.length > 1)
      return 'Altre opportunità caricate';
    return '';
  };

  const renderContent = () => {
    if (isError && !data) {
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
      return <ListSkeleton length={10} includeMargin />;
    }

    if (!items || items.length === 0) {
      return <WarningBanner title="Non ci sono opportunità da mostrare." />;
    }

    return (
      <>
        {items.map((item, index, list) => (
          <DiscoveryListItem
            key={`${item.id}-${index}`}
            sx={{ backgroundColor: theme.palette.background.paper }}
            divider={index < list.length - 1}
            onClick={() => handleItemClick(item)}
            {...item}
          />
        ))}
        <Box ref={nextPageRef} aria-live="polite" sx={{ position: 'relative' }}>
          <Box component="span" sx={visuallyHidden}>
            {getNextPageMessage()}
          </Box>
          {isFetchingNextPage && <ListSkeleton length={3} includeMargin />}
          {isError && (
            <WarningBanner
              title="C’è stato un problema nel caricamento delle opportunità."
              action={{
                label: 'Ricarica',
                onClick: handleRetryNextPage,
              }}
            />
          )}
        </Box>
      </>
    );
  };

  return (
    <Box
      onScroll={handleScroll}
      sx={{
        bgcolor: 'background.paper',
        height: '100dvh',
        overflowY: 'auto',
        pb: 'calc(48px + env(safe-area-inset-bottom, 0px))',
      }}
    >
      <PageHeader
        title="Nuove opportunità"
        subtitle="Ecco le ultime opportunità pubblicate dai partner."
      />
      {renderContent()}
    </Box>
  );
}
