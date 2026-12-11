import { HeaderAccount, HeaderProduct } from '@pagopa/mui-italia';
import { Box, Container } from '@mui/material';
import { Outlet } from 'react-router-dom';
import { LegalFooter } from '../../components';
import { productsList } from '../../components/PageHeader/constants';
import { accountRootLink } from '../../components/TopUtilityBar/constants';

export function PublicLayout() {
  return (
    <Box
      sx={{
        height: '100dvh',
        overflowY: 'auto',
        bgcolor: 'background.paper',
        color: 'text.primary',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <HeaderAccount
        rootLink={accountRootLink}
        enableLogin={false}
        enableAssistanceButton={false}
        onAssistanceClick={() => undefined}
      />
      <Box sx={{ '& .MuiContainer-root': { px: { xs: 2, md: 3 } } }}>
        <HeaderProduct productsList={productsList} />
      </Box>
      <Container component="main" maxWidth="lg" sx={{ flex: 1, py: 4 }}>
        <Outlet />
      </Container>
      <LegalFooter />
    </Box>
  );
}
