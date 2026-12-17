import {
  ConfirmationFormState,
  makeSelectConfirmationField,
  setField,
} from '../../../../features/confirmation/reducer';
import { useAppDispatch, useAppSelector } from '../../../../hooks';
import type { ValidationRules } from '../../hooks/useStepValidation';

type AttestationFormField = {
  label: string;
  field: keyof ConfirmationFormState;
  type: 'text' | 'date' | 'select';
  rules?: ValidationRules;
};

export const ATTESTATION_FORM_CONFIG: AttestationFormField[] = [
  {
    label: 'Provincia',
    field: 'siglaProvinciaTribunale',
    type: 'text',
    rules: {
      required: true,
      maxLength: 2,
      pattern: /^[A-Za-z]{2}$/,
      patternMessage: 'Inserisci la sigla di 2 lettere (es. RM)',
    },
  },
  {
    label: 'Comune',
    field: 'descrizioneComuneTribunale',
    type: 'text',
    rules: { required: true, maxLength: 60 },
  },
  {
    label: 'Data di rilascio',
    field: 'dataSentenza',
    type: 'date',
    rules: { required: true },
  },
];

export const useAttestationDataForm = () => {
  const dispatch = useAppDispatch();
  const selectFieldValue = useAppSelector(makeSelectConfirmationField);

  return ATTESTATION_FORM_CONFIG.map(({ field, ...rest }) => ({
    ...rest,
    field,
    value: String(selectFieldValue(field) ?? ''),
    onChange: (e: { target: { value: unknown } }) =>
      dispatch(
        setField({
          field,
          value: String(e.target.value),
        }),
      ),
  }));
};
