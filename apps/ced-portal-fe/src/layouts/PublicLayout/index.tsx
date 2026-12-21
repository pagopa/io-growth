import { HeaderAccount, HeaderProduct } from '@pagopa/mui-italia';
import { Box, Container } from '@mui/material';
import { Outlet } from 'react-router-dom';
import { Footer, LegalFooter } from '../../components';
import { productsList } from '../../components/PageHeader/constants';
import { accountRootLink } from '../../components/TopUtilityBar/constants';

interface PublicLayoutProps {
  bgcolor?: string;
  showFooterLinks?: boolean;
}

export function PublicLayout({
  bgcolor = 'background.paper',
  showFooterLinks = false,
}: Readonly<PublicLayoutProps>) {
  return (
    <Box
      sx={{
        height: '100dvh',
        overflowY: 'auto',
        bgcolor,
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
      {showFooterLinks ? <Footer /> : <LegalFooter />}
    </Box>
  );
}
