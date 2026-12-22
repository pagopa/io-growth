import type { TextFieldProps } from '@mui/material';
import { setField } from '../../../features/request-form/reducer';
import { useAppDispatch, useAppSelector } from '../../../hooks';
import { NuovaDomandaInBozzaRequest } from '../../../generated/model';
import { makeSelectRequestFormField } from '../../../features/request-form/selectors';
import type { ValidationRules } from './useStepValidation';

type AddressDataFormType = {
  label: string;
  type: 'text' | 'select';
  field: keyof NuovaDomandaInBozzaRequest;
  options?: Array<{ value: string; label: string }>;
  inputProps?: TextFieldProps['inputProps'];
  autoComplete?: TextFieldProps['autoComplete'];
  hint?: string;
  rules?: ValidationRules;
};

const ADDRESS_DATA_FORM_CONFIG: AddressDataFormType[] = [
  {
    label: 'Indirizzo',
    field: 'indirizzoRec',
    type: 'text',
    rules: { required: true, maxLength: 30 },
  },
  {
    label: 'Civico',
    field: 'civicoRec',
    type: 'text',
    rules: { required: true, maxLength: 10 },
  },
  {
    label: 'Comune',
    field: 'descrizioneComuneRec',
    type: 'text',
    autoComplete: 'address-level2',
    inputProps: { spellCheck: false },
    rules: { required: true, maxLength: 60 },
  },
  {
    label: 'Provincia',
    field: 'siglaProvinciaRec',
    type: 'text',
    autoComplete: 'address-level1',
    inputProps: { spellCheck: false },
    rules: {
      required: true,
      maxLength: 2,
      pattern: /^[A-Za-z]{2}$/,
      patternMessage: 'Inserisci la sigla di 2 lettere (es. RM)',
    },
  },
  {
    label: 'CAP',
    field: 'capRec',
    type: 'text',
    autoComplete: 'postal-code',
    inputProps: { inputMode: 'numeric', spellCheck: false },
    rules: { required: true, maxLength: 5 },
  },
  {
    label: 'Nome sul citofono',
    field: 'pressoDenominazione',
    type: 'text',
    hint: 'Se diverso dal nome del titolare',
    rules: { maxLength: 40 },
  },
  {
    label: 'Altri dettagli',
    field: 'datiAggiuntiviRec',
    type: 'text',
    rules: { maxLength: 45 },
  },
];

export const useAddressDataForm = () => {
  const dispatch = useAppDispatch();
  const selectFieldValue = useAppSelector(makeSelectRequestFormField);

  return ADDRESS_DATA_FORM_CONFIG.map(({ field, ...rest }) => ({
    ...rest,
    field,
    value: String(selectFieldValue(field) ?? ''),
    onChange: (e: { target: { value: unknown } }) =>
      dispatch(setField({ field, value: String(e.target.value) })),
  }));
};
