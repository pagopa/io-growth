import LinkRoundedIcon from '@mui/icons-material/LinkRounded';
import { Paper, Stack, Typography } from '@mui/material';
import { useAppDispatch, useAppSelector } from '../../../../hooks';
import { getAgreementCopy } from '../../../../constants';
import {
  selectActiveFormLanguage,
  selectUrl,
} from '../../../../features/opportunityCreation/selectors';
import { setField } from '../../../../features/opportunityCreation/opportunityCreationSlice';
import { isValidHttpsUrl } from '../../../../utils';
import { AppTextField } from '../../../../components';
import { useCallback } from 'react';

export function AgreementLinkSection() {
  const dispatch = useAppDispatch();
  const activeLanguage = useAppSelector(selectActiveFormLanguage);
  const benefitUrl = useAppSelector(selectUrl);
  const copy = getAgreementCopy(activeLanguage).additionalSections.link;

  const isValidUrl = isValidHttpsUrl(benefitUrl);

  const handleOnChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      dispatch(
        setField({
          field: 'url',
          value: event.target.value.trim() ?? undefined,
        }),
      );
    },
    [dispatch],
  );

  return (
    <Paper elevation={0} sx={{ borderRadius: 2.5, p: { xs: 2, md: 3 } }}>
      <Stack spacing={1.25}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <LinkRoundedIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
          <Typography sx={{ fontWeight: 600 }}>{copy.title}</Typography>
        </Stack>

        <AppTextField
          fullWidth
          label={copy.benefitUrlLabel}
          error={!isValidUrl}
          helperText={
            !isValidUrl && !!benefitUrl
              ? 'Inserisci un URL valido (es. https://...)'
              : ''
          }
          FormHelperTextProps={{
            sx: {
              mx: 0,
              mt: 0.5,
              fontSize: 12,
              fontWeight: 'fontWeightRegular',
              letterSpacing: 0,
              '&, &.Mui-error': { color: 'text.secondary' },
            },
          }}
          disabled={activeLanguage !== 'it'}
          value={benefitUrl}
          onChange={handleOnChange}
        />
      </Stack>
    </Paper>
  );
}
