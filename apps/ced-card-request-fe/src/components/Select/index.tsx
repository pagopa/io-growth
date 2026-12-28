import { useCallback, useId, useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import {
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  type SelectProps,
} from '@mui/material';

interface AppSelectProps extends Omit<
  SelectProps<string | string[]>,
  'children' | 'label'
> {
  label?: string;
  options?: Array<{ value: string; label: string }>;
  emptyOptionLabel?: string;
  helperText?: string;
  fullWidth?: boolean;
  children?: ReactNode;
  renderCustomOptions?: (params: {
    value: string;
    label: string;
    lastElement: boolean;
  }) => ReactNode;
}

export const AppSelect = ({
  label,
  options,
  helperText,
  sx,
  value,
  defaultValue = '',
  error,
  fullWidth = true,
  onOpen,
  onClose,
  renderCustomOptions,
  labelId,
  'aria-describedby': describedBy,
  SelectDisplayProps,
  ...props
}: AppSelectProps) => {
  const id = useId();
  const fieldLabelId = labelId ?? `${id}-label`;
  const helperId = `${id}-helper`;
  const [open, setOpen] = useState(false);
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : defaultValue;
  const hasValue = Array.isArray(currentValue)
    ? currentValue.length > 0
    : currentValue !== '';
  const shrink = open || hasValue;
  const invalidSelectDisplayProps: HTMLAttributes<HTMLDivElement> & {
    'data-invalid'?: boolean;
    'aria-invalid'?: boolean;
  } = {
    ...SelectDisplayProps,
    'data-invalid': error || undefined,
    'aria-invalid': error || undefined,
  };

  const renderOptions = useCallback(() => {
    const renderItem = (params: {
      value: string;
      label: string;
      lastElement: boolean;
    }) => (renderCustomOptions ? renderCustomOptions(params) : params.label);

    return options?.map(({ label, value }, index) => (
      <MenuItem
        key={value}
        value={value}
        sx={{
          whiteSpace: 'normal',
          height: 'auto',
          paddingY: 1,
          '&:hover': {
            backgroundColor: 'transparent',
          },
          '&.Mui-focusVisible': {
            backgroundColor: 'transparent',
          },
        }}
      >
        {renderItem({
          label,
          value,
          lastElement: index === options.length - 1,
        })}
      </MenuItem>
    ));
  }, [options, renderCustomOptions]);

  return (
    <FormControl
      error={error}
      fullWidth={fullWidth}
      required={props.required}
      sx={sx}
    >
      <InputLabel id={fieldLabelId} shrink={shrink}>
        {label}
      </InputLabel>
      <Select
        label={label}
        labelId={fieldLabelId}
        aria-describedby={
          [describedBy, helperText ? helperId : undefined]
            .filter(Boolean)
            .join(' ') || undefined
        }
        SelectDisplayProps={{
          ...invalidSelectDisplayProps,
        }}
        value={isControlled ? value : undefined}
        defaultValue={isControlled ? undefined : defaultValue}
        open={open}
        renderValue={(selected) => {
          const selectedOpt = options?.find(
            ({ value }) => value === selected,
          )?.label;
          return selectedOpt || '';
        }}
        onOpen={(e) => {
          setOpen(true);
          onOpen?.(e);
        }}
        onClose={(e) => {
          setOpen(false);
          onClose?.(e);
        }}
        notched={shrink}
        error={error}
        MenuProps={{
          anchorOrigin: {
            vertical: 'bottom',
            horizontal: 'left',
          },
          transformOrigin: {
            vertical: 'top',
            horizontal: 'left',
          },
          PaperProps: {
            sx: {
              maxHeight: 300,
            },
          },
        }}
        {...props}
      >
        {renderOptions()}
      </Select>
      {helperText && (
        <FormHelperText
          id={helperId}
          sx={{ fontSize: '0.875rem', fontWeight: 400 }}
        >
          {helperText}
        </FormHelperText>
      )}
    </FormControl>
  );
};
