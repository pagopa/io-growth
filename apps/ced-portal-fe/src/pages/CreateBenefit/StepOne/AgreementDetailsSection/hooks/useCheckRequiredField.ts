type Params = {
  value: string | number | null | undefined;
  required?: boolean;
  attempted?: boolean;
};

export const useCheckRequiredField = ({
  value,
  required,
  attempted,
}: Params) => {
  if (!required || !attempted) return { error: false, helperText: undefined };
  const isEmpty = typeof value === 'number' ? !value : !value?.trim();
  return {
    error: isEmpty,
    helperText: isEmpty ? 'Campo obbligatorio' : undefined,
  };
};
