import { Box } from '@mui/material';
import { Body, Title, VSpacer } from '@pagopa/io-core-ui';
import { forwardRef, useImperativeHandle } from 'react';
import { AppSelect, AppTextField } from '../../../components';
import { StepCard } from '../StepCard';
import type { StepRef } from '../types';
import { useAddressDataForm } from '../hooks/useAddressDataForm';
import { useStepValidation } from '../hooks/useStepValidation';
import { trackCardRequestEvent } from '../../../mixpanel/trackEvent';

export const AddressStep = forwardRef<StepRef>(function AddressStep(_, ref) {
  const addressFields = useAddressDataForm();

  const { errors, validate, resetFieldError } =
    useStepValidation(addressFields);

  useImperativeHandle(ref, () => ({
    validate() {
      const isValid = validate();
      const addressField = addressFields.find(
        ({ field }) => field === 'indirizzoRec',
      );

      if (
        addressField?.rules?.maxLength !== undefined &&
        addressField.value.trim().length > addressField.rules.maxLength
      ) {
        trackCardRequestEvent('CED_REQUEST_ADDRESS_EXCEEDED', {
          event_category: 'KO',
          event_type: 'screen_view',
        });
      }

      return isValid;
    },
  }));

  return (
    <StepCard>
      <Title variant="SM" text="Conferma l'indirizzo di spedizione" />
      <VSpacer />
      <Body>
        Ecco dove spediremo la carta. Puoi indicare un altro indirizzo se vuoi.
      </Body>

      <Box sx={{ mt: 3, display: 'grid', gap: 2.25 }}>
        {addressFields.map(
          ({ field, type, onChange, rules, hint, ...rest }) => {
            const error = errors[field];
            const handleChange = (e: { target: { value: unknown } }) => {
              onChange(e);
              resetFieldError(field);
            };

            if (type === 'select') {
              return (
                <AppSelect
                  key={field}
                  error={!!error}
                  helperText={error ?? hint}
                  required={rules?.required}
                  onChange={handleChange}
                  {...rest}
                />
              );
            }
            return (
              <AppTextField
                key={field}
                error={!!error}
                helperText={error ?? hint}
                required={rules?.required}
                onChange={handleChange}
                {...rest}
                {...(rules?.maxLength !== undefined && {
                  inputProps: {
                    ...rest.inputProps,
                    maxLength: rules.maxLength,
                  },
                })}
              />
            );
          },
        )}
      </Box>
    </StepCard>
  );
});
