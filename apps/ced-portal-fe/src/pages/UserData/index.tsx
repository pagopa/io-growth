import { Box, Stack, Typography, useTheme } from '@mui/material';
import { SectionCard } from '../../components';
import { selectUser } from '../../core/auth/authSelectors';
import { useAppSelector } from '../../hooks';

export default function UserDataPage() {
  const theme = useTheme();
  const user = useAppSelector(selectUser);

  const rows = [
    { label: 'Nome', value: user?.first_name },
    { label: 'Cognome', value: user?.last_name },
    // TODO: add "Codice fiscale" once the BE exposes it in AuthorizeResponse
  ];

  return (
    <Box
      sx={{
        minHeight: '100%',
        px: { xs: 2, md: 3.5 },
        py: { xs: 3, md: 4.5 },
      }}
      bgcolor={theme.palette.common.neutralGray}
    >
      <Stack spacing={3}>
        <Box>
          <Typography
            variant="h2"
            sx={{ fontSize: { xs: 36, md: 44 }, fontWeight: 700 }}
          >
            I tuoi dati
          </Typography>
          <Typography sx={{ mt: 0.5, color: 'text.secondary', fontSize: 18 }}>
            Questi dati vengono ricavati dal tuo SPID o CIE e non sono
            modificabili.
          </Typography>
        </Box>

        <SectionCard sx={{ borderRadius: 2, p: { xs: 2, sm: 3 } }}>
          <Box>
            {rows.map(({ label, value }, index) => (
              <Box
                key={label}
                sx={{
                  py: 1.5,
                  borderTop: index > 0 ? '1px solid' : 'none',
                  borderColor: 'divider',
                }}
              >
                <Typography fontSize={14} color="common.neutralDarkGray">
                  {label}
                </Typography>
                <Typography
                  fontSize={16}
                  fontWeight={600}
                  color="common.neutralBlack"
                >
                  {value}
                </Typography>
              </Box>
            ))}
          </Box>
        </SectionCard>
      </Stack>
    </Box>
  );
}
