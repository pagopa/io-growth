import EventRoundedIcon from '@mui/icons-material/EventRounded';
import {
  Box,
  Paper,
  Switch,
  TextField,
  Typography,
  Stack,
} from '@mui/material';
import { addDays, format } from 'date-fns';
import { useCallback, useEffect, useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '../../../../hooks';
import { getAgreementCopy } from '../../../../constants';
import {
  selectActiveFormLanguage,
  selectDateFrom,
  selectDateTo,
  selectHasEndDate,
} from '../../../../features/opportunityCreation/selectors';
import {
  setField,
  setHasEndDate,
} from '../../../../features/opportunityCreation/opportunityCreationSlice';

export function AgreementValiditySection({
  attempted,
  isStartDateDisabled = false,
}: Readonly<{ attempted: boolean; isStartDateDisabled?: boolean }>) {
  const dispatch = useAppDispatch();
  const dateFrom = useAppSelector(selectDateFrom);
  const dateTo = useAppSelector(selectDateTo);
  const hasEndDate = useAppSelector(selectHasEndDate);

  useEffect(() => {
    if (dateTo) {
      dispatch(setHasEndDate(true));
    }
  }, [dateTo, dispatch, hasEndDate]);

  const activeLanguage = useAppSelector(selectActiveFormLanguage);
  const copy = getAgreementCopy(activeLanguage).additionalSections.validity;
  const disabledNotLocalizedField = useMemo(
    () => activeLanguage !== 'it',
    [activeLanguage],
  );

  const startDateError = attempted && !dateFrom.trim();
  const endDateError = attempted && hasEndDate && !dateTo.trim();
  const minimumDate = format(addDays(new Date(), 1), 'yyyy-MM-dd');

  const handleEndDateToggle = useCallback(
    (checked: boolean) => {
      dispatch(setHasEndDate(checked));
      if (!checked) {
        dispatch(setField({ field: 'dateTo', value: undefined }));
      }
    },
    [dispatch],
  );

  const renderEndDateField = useCallback(() => {
    if (!hasEndDate) {
      return <Box sx={{ display: { xs: 'none', sm: 'block' } }} />;
    }

    return (
      <Box sx={{ width: '100%' }}>
        <TextField
          type="date"
          inputProps={{ min: minimumDate }}
          disabled={disabledNotLocalizedField}
          fullWidth
          label={copy.endDateLabel}
          required
          error={endDateError}
          helperText={endDateError ? 'Campo obbligatorio' : copy.dateHelperText}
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
          value={dateTo}
          onChange={(event) =>
            dispatch(
              setField({
                field: 'dateTo',
                value: event.target.value,
              }),
            )
          }
          InputLabelProps={{ shrink: true }}
        />
      </Box>
    );
  }, [
    copy.dateHelperText,
    copy.endDateLabel,
    dateTo,
    disabledNotLocalizedField,
    dispatch,
    endDateError,
    hasEndDate,
    minimumDate,
  ]);

  return (
    <Paper elevation={0} sx={{ borderRadius: 2.5, p: { xs: 2, md: 3 } }}>
      <Stack spacing={2}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <EventRoundedIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
          <Typography sx={{ fontWeight: 600 }}>{copy.title}</Typography>
        </Stack>

        <Stack direction="row" alignItems="center" spacing={1}>
          <Switch
            checked={hasEndDate}
            disabled={disabledNotLocalizedField}
            onChange={(_, checked) => handleEndDateToggle(checked)}
            inputProps={{ 'aria-label': copy.setEndDateAriaLabel }}
          />
          <Typography sx={{ fontWeight: 600 }}>
            {copy.setEndDateLabel}
          </Typography>
        </Stack>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
            gap: 2,
          }}
        >
          <Box sx={{ width: '100%' }}>
            <TextField
              type="date"
              fullWidth
              label={copy.startDateLabel}
              disabled={disabledNotLocalizedField || isStartDateDisabled}
              required
              error={startDateError}
              helperText={
                startDateError ? 'Campo obbligatorio' : copy.dateHelperText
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
              value={dateFrom}
              onChange={(event) =>
                dispatch(
                  setField({
                    field: 'dateFrom',
                    value: event.target.value,
                  }),
                )
              }
              InputLabelProps={{ shrink: true }}
            />
          </Box>

          {renderEndDateField()}
        </Box>
      </Stack>
    </Paper>
  );
}
