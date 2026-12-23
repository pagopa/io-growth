import { useCallback, useId, useState } from 'react';
import type { ReactNode } from 'react';
import {
  Fade,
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
    index: number;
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
  onOpen,
  onClose,
  renderCustomOptions,
  disabled,
  ...props
}: AppSelectProps) => {
  const [open, setOpen] = useState(false);
  const labelId = useId();
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : defaultValue;
  const hasValue = Array.isArray(currentValue)
    ? currentValue.length > 0
    : currentValue !== '';
  const shrink = open || hasValue;

  const renderOptions = useCallback(() => {
    const renderItem = (params: {
      value: string;
      label: string;
      lastElement: boolean;
      index: number;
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
            backgroundColor: 'action.hover',
          },
          '&.Mui-focusVisible': {
            backgroundColor: 'action.hover',
          },
        }}
      >
        {renderItem({
          label,
          value,
          lastElement: index === options.length - 1,
          index,
        })}
      </MenuItem>
    ));
  }, [options, renderCustomOptions]);

  return (
    <FormControl
      error={error}
      disabled={disabled}
      sx={sx}
      required={props.required}
    >
      <InputLabel
        id={labelId}
        shrink={shrink}
        sx={{
          ...(disabled && {
            color: 'text.disabled',
          }),
        }}
      >
        {label}
      </InputLabel>
      <Select
        label={label}
        labelId={label ? labelId : undefined}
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
        disabled={disabled}
        MenuProps={{
          TransitionComponent: Fade,
          disableAutoFocusItem: props.multiple || !hasValue,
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
        <FormHelperText sx={{ fontSize: '0.75rem', fontWeight: 600 }}>
          {helperText}
        </FormHelperText>
      )}
    </FormControl>
  );
};
