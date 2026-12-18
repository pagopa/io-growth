import { Box, type SxProps, type Theme } from '@mui/material';
import { MISpinner } from '@pagopa/mui-italia';

const SPINNER_THICKNESS = '3px';
const SPINNER_MASK = `radial-gradient(farthest-side, transparent calc(100% - ${SPINNER_THICKNESS}), black calc(100% - ${SPINNER_THICKNESS}))`;

interface PageLoaderProps {
  sx?: SxProps<Theme>;
}

export const PageLoader = ({ sx }: Readonly<PageLoaderProps>) => (
  <Box
    sx={[
      {
        minHeight: '100dvh',
        bgcolor: 'common.neutralGray',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    <MISpinner
      size={48}
      aria-label="Caricamento in corso"
      style={{
        maskImage: SPINNER_MASK,
        WebkitMaskImage: SPINNER_MASK,
        background: `radial-gradient(circle closest-side, currentColor calc(100% - 0.5px), transparent 100%) 50% 0 / ${SPINNER_THICKNESS} ${SPINNER_THICKNESS} no-repeat, conic-gradient(from 0deg, transparent 0%, currentColor 30%, currentColor 100%)`,
      }}
    />
  </Box>
);
