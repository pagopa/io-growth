import { useState } from 'react';
import { setField } from '../../../features/request-form/reducer';
import { useAppDispatch, useAppSelector } from '../../../hooks';
import { NuovaDomandaInBozzaRequest } from '../../../generated/model';
import { makeSelectRequestFormField } from '../../../features/request-form/selectors';
import {
  emptyPermitParts,
  NON_EU_CITIZENSHIP,
  permitIsoFromParts,
  permitPartsFromIso,
  type PermitParts,
} from './permitExpiration';
import type { ValidationRules } from './useStepValidation';

type PersonalDataFormType = {
  label: string;
  type: 'text' | 'select';
  field: keyof NuovaDomandaInBozzaRequest;
  options?: Array<{ value: string; label: string }>;
  rules?: ValidationRules;
};

export const NON_EU_CITIZENSHIP = 3;

const cittadinanzaOptions = [
  { label: 'Italiana', value: '0' },
  { label: 'Altro Paese UE', value: '2' },
  { label: 'Paese non UE', value: '3' },
];

const PERMIT_FIELDS = [
  { key: 'day', label: 'Giorno' },
  { key: 'month', label: 'Mese' },
  { key: 'year', label: 'Anno' },
] as const;

const PERSONAL_DATA_FORM_CONFIG: PersonalDataFormType[] = [
  {
    label: 'Nome',
    field: 'nome',
    type: 'text',
    rules: { required: true, maxLength: 50 },
  },
  {
    label: 'Cognome',
    field: 'cognome',
    type: 'text',
    rules: { required: true, maxLength: 50 },
  },
  {
    label: 'Cittadinanza',
    field: 'idCittadinanza',
    type: 'select',
    options: cittadinanzaOptions,
    rules: { required: true },
  },
];

/**
 * If cittadinanzaOptions change to 1 or 2, clean dataScadenzaPermessoSoggiorno
 */
const clearPermit = () =>
  setField({ field: 'dataScadenzaPermessoSoggiorno', value: null });

export const usePersonalDataForm = () => {
  const dispatch = useAppDispatch();
  const selectFieldValue = useAppSelector(makeSelectRequestFormField);
  const citizenship = Number(selectFieldValue('idCittadinanza'));
  const [parts, setParts] = useState<PermitParts>(() =>
    permitPartsFromIso(
      selectFieldValue('dataScadenzaPermessoSoggiorno') as string | null,
    ),
  );
  const [permitErrors, setPermitErrors] = useState<
    Partial<Record<keyof PermitParts, string>>
  >({});

  const visible = citizenship === NON_EU_CITIZENSHIP;

  const saveParts = (next: PermitParts) => {
    setParts(next);
    dispatch(
      setField({
        field: 'dataScadenzaPermessoSoggiorno',
        value: permitIsoFromParts(next),
      }),
    );
  };

  return {
    fields: PERSONAL_DATA_FORM_CONFIG.map(({ field, ...rest }) => ({
      ...rest,
      field,
      value: String(selectFieldValue(field) ?? ''),
      onChange: (e: { target: { value: unknown } }) => {
        const value = e.target.value;
        if (field !== 'idCittadinanza') {
          dispatch(setField({ field, value: String(value) }));
          return;
        }
        const nextCitizenship = Number(value);
        dispatch(setField({ field, value: nextCitizenship }));
        if (nextCitizenship !== NON_EU_CITIZENSHIP) {
          setParts(emptyPermitParts());
          setPermitErrors({});
          dispatch(clearPermit());
        }
      },
    })),
    permit: {
      visible,
      fields: PERMIT_FIELDS.map(({ key, label }) => ({
        part: key,
        label,
        value: parts[key],
        error: permitErrors[key],
        onChange: (raw: string) => {
          const next = { ...parts, [key]: raw.replace(/\D/g, '') };
          saveParts(next);
          setPermitErrors((prev) => {
            if (permitIsoFromParts(next)) return {};
            return prev[key] ? { ...prev, [key]: undefined } : prev;
          });
        },
      })),
      validate: () => {
        if (!visible) return true;
        const iso = permitIsoFromParts(parts);
        const nextErrors: Partial<Record<keyof PermitParts, string>> = {};
        for (const { key } of PERMIT_FIELDS) {
          if (!parts[key].trim()) nextErrors[key] = 'Campo obbligatorio';
          else if (!iso && Object.values(parts).every((part) => part.trim())) {
            nextErrors[key] = 'Formato non valido';
          }
        }
        setPermitErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return false;
        dispatch(
          setField({ field: 'dataScadenzaPermessoSoggiorno', value: iso }),
        );
        return true;
      },
    },
  };
};
