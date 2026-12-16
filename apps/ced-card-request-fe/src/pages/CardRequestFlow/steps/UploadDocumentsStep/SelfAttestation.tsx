import { Body, Title, VSpacer } from '@pagopa/io-core-ui';
import { StepCard } from '../../StepCard';
import { Box, FormControl } from '@mui/material';
import { forwardRef, useImperativeHandle, useState } from 'react';
import { CompanionAvailabilityRadioGroup } from './CompanionAvailabilityRadioGroup';
import { AppDatePicker, AppSelect, AppTextField } from '../../../../components';
import { useAttestationDataForm, validateAttestationField } from './constants';
import type { StepRef } from '../../types';
import { useToast } from '../../../../contexts';
import {
  ConfirmationFormState,
  makeSelectConfirmationField,
} from '../../../../features/confirmation/reducer';
import { useAppSelector } from '../../../../hooks';
import { trackCardRequestEvent } from '../../../../mixpanel/trackEvent';

export const SelfAttestation = forwardRef<StepRef>(
  function SelfAttestation(_, ref) {
    const attestationForm = useAttestationDataForm();
    const { showToast } = useToast();
    const selectedCompanionValue = useAppSelector(makeSelectConfirmationField)(
      'dirittoAccompagnatore',
    );
    const [companionError, setCompanionError] = useState<string>();
    const [fieldErrors, setFieldErrors] = useState<
      Partial<Record<keyof ConfirmationFormState, string>>
    >({});

    useImperativeHandle(ref, () => ({
      validate: () => {
        const nextErrors: Partial<Record<keyof ConfirmationFormState, string>> =
          {};

        for (const item of attestationForm) {
          const error = validateAttestationField(
            item.value,
            item.field,
            item.rules,
          );
          if (error) nextErrors[item.field] = error;
        }

        setFieldErrors(nextErrors);

        const companionMissing =
          selectedCompanionValue === null ||
          selectedCompanionValue === undefined;
        setCompanionError(
          companionMissing ? '* Campo obbligatorio' : undefined,
        );

        if (Object.keys(nextErrors).length > 0 || companionMissing) {
          showToast('Completa le informazioni per continuare', 'error');
          trackCardRequestEvent('CED_REQUEST_DOCUMENT_REQUIRED_ERROR', {
            event_category: 'KO',
            event_type: 'screen_view',
          });
          return false;
        }

        return true;
      },
    }));

    return (
      <>
        <StepCard>
          <Title variant="SM" text="Inserisci i dati della sentenza" />
          <VSpacer />
          <Body>
            Riporta le informazioni del provvedimento emesso dal tribunale.
          </Body>
          <VSpacer />
          <Box sx={{ display: 'grid', gap: 2.25 }}>
            {attestationForm.map(
              ({ field, type, rules, onChange, ...rest }) => {
                const error = fieldErrors[field];
                const handleChange = (e: { target: { value: unknown } }) => {
                  onChange(e);
                  setFieldErrors((prev) =>
                    prev[field] ? { ...prev, [field]: undefined } : prev,
                  );
                };
                if (type === 'date') {
                  return (
                    <AppDatePicker
                      key={field}
                      required={rules?.required}
                      onChange={(value) => handleChange({ target: { value } })}
                      error={!!error}
                      helperText={error}
                      {...rest}
                    />
                  );
                }
                if (type === 'select') {
                  return (
                    <AppSelect
                      key={field}
                      required={rules?.required}
                      onChange={handleChange}
                      error={!!error}
                      helperText={error}
                      {...rest}
                    />
                  );
                }
                return (
                  <AppTextField
                    key={field}
                    required={rules?.required}
                    onChange={handleChange}
                    error={!!error}
                    helperText={error}
                    {...rest}
                    {...(rules?.maxLength !== undefined && {
                      inputProps: { maxLength: rules.maxLength },
                    })}
                  />
                );
              },
            )}
          </Box>
        </StepCard>
        <VSpacer size={16} />
        <StepCard>
          <Title text="Hai diritto all'accompagnatore?" variant="SM" />

          <Body>
            Devi essere in possesso di una certificazione che lo conferma.
          </Body>

          <FormControl sx={{ mt: 3, width: '100%', bgcolor: 'transparent' }}>
            <CompanionAvailabilityRadioGroup
              error={!!companionError}
              helperText={companionError}
            />
          </FormControl>
        </StepCard>
      </>
    );
  },
);
