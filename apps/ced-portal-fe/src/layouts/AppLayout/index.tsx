import { italia, MISpinner } from '@pagopa/mui-italia';
import { Box } from '@mui/material';
import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { APP_ROUTES } from '../../app/routeConfig';
import {
  Footer,
  PageHeader,
  SideNavigation,
  TopUtilityBar,
} from '../../components';

// Suspends only the page content while a lazy page loads, so the header (and
// its open menus) is never hidden by the Suspense boundary in routes.tsx.
const pageFallback = (
  <Box
    sx={{
      minHeight: '100%',
      bgcolor: 'common.neutralGray',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <MISpinner size={48} aria-label="Caricamento in corso" />
  </Box>
);

export function AppLayout() {
  const { pathname } = useLocation();
  const showSideNavigation =
    pathname === APP_ROUTES.HOME ||
    pathname === APP_ROUTES.OVERVIEW ||
    pathname === APP_ROUTES.OPPORTUNITIES ||
    pathname === APP_ROUTES.ENTITIES ||
    pathname === APP_ROUTES.LOCATIONS ||
    pathname === APP_ROUTES.USER_DATA;

  const pageContent = (
    <Box sx={{ flex: 1, minWidth: 0, minHeight: 0, overflowY: 'auto' }}>
      <Suspense fallback={pageFallback}>
        <Outlet />
      </Suspense>
      <Box
        sx={{
          bgcolor: 'background.paper',
          borderTop: (theme) => `1px solid ${theme.palette.divider}`,
        }}
      >
        <Footer />
      </Box>
    </Box>
  );

  return (
    <Box
      sx={{
        height: '100dvh',
        bgcolor: italia[50],
        color: 'text.primary',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box sx={{ bgcolor: 'background.paper', flexShrink: 0 }}>
        <TopUtilityBar />
        <PageHeader />
      </Box>
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          minHeight: 0,
          overflow: 'hidden',
        }}
      >
        {showSideNavigation ? (
          <>
            <Box sx={{ flexShrink: 0, minHeight: 0 }}>
              <SideNavigation />
            </Box>
            {pageContent}
          </>
        ) : (
          pageContent
        )}
      </Box>
    </Box>
  );
}
