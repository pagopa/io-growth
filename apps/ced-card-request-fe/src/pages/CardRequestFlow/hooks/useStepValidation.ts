import { useState } from 'react';

export type ValidationRules = {
  required?: boolean;
  maxLength?: number;
  pattern?: RegExp;
  patternMessage?: string;
};

export type ValidatableField<Field extends string = string> = {
  field: Field;
  value: string;
  rules?: ValidationRules;
};

export type FieldErrors<Field extends string = string> = Partial<
  Record<Field, string>
>;

export const getFieldError = ({
  value,
  rules,
}: {
  value: string;
  rules?: ValidationRules;
}) => {
  const { required, maxLength, pattern, patternMessage } = rules ?? {};
  const trimmed = value.trim();

  if (!trimmed) return required ? 'Campo obbligatorio' : undefined;
  if (maxLength && trimmed.length > maxLength) {
    return `Massimo ${maxLength} caratteri`;
  }
  if (pattern && !pattern.test(trimmed)) {
    return patternMessage ?? 'Formato non valido';
  }

  return undefined;
};

export const useStepValidation = <Field extends string>(
  fields: readonly ValidatableField<Field>[],
) => {
  const [errors, setErrors] = useState<FieldErrors<Field>>({});

  const resetFieldError = (field: Field) => {
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  };

  const validate = () => {
    const newErrors: FieldErrors<Field> = {};

    for (const item of fields) {
      const error = getFieldError(item);
      if (error) {
        newErrors[item.field] = error;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  return { errors, validate, resetFieldError };
};
