import { Box } from '@mui/material';
import { MobileDatePicker } from '@mui/x-date-pickers/MobileDatePicker';
import { itIT } from '@mui/x-date-pickers/locales';
import { Body, Title, VSpacer } from '@pagopa/io-core-ui';
import { format, parseISO } from 'date-fns';
import { forwardRef, Fragment, useImperativeHandle, useState } from 'react';
import { AppSelect, AppTextField } from '../../../components';
import { toApiDateTime } from '../../../features/request-form/date';
import { setField } from '../../../features/request-form/reducer';
import { selectStatusUser } from '../../../features/status/selectors';
import { useAppDispatch, useAppSelector } from '../../../hooks';
import { StepCard } from '../StepCard';
import type { StepRef } from '../types';
import {
  NON_EU_CITIZENSHIP,
  usePersonalDataForm,
} from '../hooks/usePersonalDataForm';
import { useStepValidation } from '../hooks/useStepValidation';

export const ApplicantDataStep = forwardRef<StepRef>(
  function ApplicantDataStep(_, ref) {
    const { fields: personalData, permit } = usePersonalDataForm();
    const user = useAppSelector(selectStatusUser);
    const dispatch = useAppDispatch();
    const { idCittadinanza, dataScadenzaPermessoSoggiorno } = useAppSelector(
      (state) => state.request,
    );
    const requiresPermit = idCittadinanza === NON_EU_CITIZENSHIP;
    const [permitPickerOpen, setPermitPickerOpen] = useState(false);

    const { errors, validate, resetFieldError } = useStepValidation(
      requiresPermit
        ? [
            ...personalData,
            {
              field: 'dataScadenzaPermessoSoggiorno',
              value: dataScadenzaPermessoSoggiorno ?? '',
              rules: { required: true },
            },
          ]
        : personalData,
    );

    useImperativeHandle(ref, () => ({
      validate: () => validate() && permit.validate(),
    }));

    return (
      <Fragment>
        <StepCard
          sx={{
            '& > p:not([role="heading"])': {
              fontSize: 18,
              lineHeight: '28px',
            },
            '& .MuiOutlinedInput-root, & .MuiInputBase-input': { height: 52 },
            '& .MuiOutlinedInput-root.Mui-disabled': {
              bgcolor: 'common.neutralGray',
            },
            '& .MuiInputBase-input.Mui-disabled': {
              bgcolor: 'transparent',
            },
          }}
        >
          <Title
            text="Conferma i tuoi dati anagrafici"
            variant="MD"
            fontWeight={700}
          />
          <VSpacer />
          <Body>Ecco a chi verrà assegnata la carta.</Body>
          <Box sx={{ mt: 4, display: 'grid', gap: 2.25 }}>
            {personalData
              .filter(({ field }) => field !== 'idCittadinanza')
              .map(({ field, onChange, rules, type: _type, ...rest }) => {
                const error = errors[field];
                return (
                  <AppTextField
                    key={field}
                    onChange={(e) => {
                      onChange(e);
                      resetFieldError(field);
                    }}
                    error={!!error}
                    helperText={error}
                    required={rules?.required}
                    {...rest}
                  />
                );
              })}
            <AppTextField
              label="Codice Fiscale"
              value={user?.fiscalCode ?? ''}
              disabled
              InputLabelProps={{ shrink: true }}
            />
          </Box>
        </StepCard>
        <StepCard
          sx={{
            mt: 3,
            '& > p:not([role="heading"])': {
              fontSize: 18,
              lineHeight: '28px',
            },
          }}
        >
          <Title
            text="Indica la tua cittadinanza"
            variant="MD"
            fontWeight={700}
          />
          <VSpacer />
          <Body>Seleziona un’opzione</Body>
          <Box sx={{ mt: 3 }}>
            {personalData
              .filter(({ field }) => field === 'idCittadinanza')
              .map(({ field, onChange, rules, type: _type, ...rest }) => {
                const error = errors[field];
                return (
                  <AppSelect
                    key={field}
                    sx={{
                      '& .MuiOutlinedInput-root': { height: 52 },
                      '& .MuiInputLabel-root:not(.MuiInputLabel-shrink)': {
                        top: 26,
                        transform: 'translate(14px, -50%)',
                      },
                    }}
                    onChange={(e) => {
                      onChange(e);
                      resetFieldError(field);
                      resetFieldError('dataScadenzaPermessoSoggiorno');
                      setPermitPickerOpen(
                        Number(e.target.value) === NON_EU_CITIZENSHIP,
                      );
                    }}
                    error={!!error}
                    helperText={error}
                    required={rules?.required}
                    {...rest}
                  />
                );
              })}
            {requiresPermit && (
              <MobileDatePicker
                label="Scadenza del permesso di soggiorno"
                format="dd/MM/yyyy"
                localeText={{
                  ...itIT.components.MuiLocalizationProvider.defaultProps
                    .localeText,
                  toolbarTitle: 'Scadenza del permesso di soggiorno',
                  cancelButtonLabel: 'Annulla',
                  okButtonLabel: 'Conferma',
                }}
                open={permitPickerOpen}
                onOpen={() => setPermitPickerOpen(true)}
                onClose={() => setPermitPickerOpen(false)}
                value={
                  dataScadenzaPermessoSoggiorno
                    ? parseISO(dataScadenzaPermessoSoggiorno.split('T')[0])
                    : null
                }
                onAccept={(date) => {
                  if (date) {
                    dispatch(
                      setField({
                        field: 'dataScadenzaPermessoSoggiorno',
                        value: toApiDateTime(format(date, 'dd/MM/yyyy')),
                      }),
                    );
                    resetFieldError('dataScadenzaPermessoSoggiorno');
                  }
                }}
                slotProps={{
                  textField: {
                    required: true,
                    fullWidth: true,
                    sx: { mt: 2 },
                    error: !!errors.dataScadenzaPermessoSoggiorno,
                    helperText: errors.dataScadenzaPermessoSoggiorno,
                  },
                }}
              />
            )}
          </Box>
        </StepCard>
        {permit.visible && (
          <StepCard
            sx={{
              mt: 3,
              '& > p:not([role="heading"])': {
                fontSize: 18,
                lineHeight: '28px',
              },
              '& .MuiOutlinedInput-root, & .MuiInputBase-input': { height: 52 },
            }}
          >
            <Title
              text="Indica la scadenza del tuo permesso di soggiorno"
              variant="MD"
              fontWeight={700}
            />
            <VSpacer />
            <Body>Inserisci giorno, mese e anno in numeri. Es. 31 01 2029</Body>
            <Box sx={{ mt: 3, display: 'grid', gap: 2.25 }}>
              {permit.fields.map((field) => (
                <AppTextField
                  key={field.part}
                  label={field.label}
                  value={field.value}
                  required
                  error={!!field.error}
                  helperText={field.error}
                  inputProps={{ inputMode: 'numeric' }}
                  onChange={(e) => field.onChange(e.target.value)}
                />
              ))}
            </Box>
          </StepCard>
        )}
      </Fragment>
    );
  },
);
