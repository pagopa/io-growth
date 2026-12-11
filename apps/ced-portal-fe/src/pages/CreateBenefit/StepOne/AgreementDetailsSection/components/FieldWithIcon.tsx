import { useId } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { AppTextField } from '../../../../../components';

type FieldWithIconProps = {
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  icon: React.ReactNode;
  label: string;
  value?: string | number;
  error?: boolean;
  errorMessage?: string;
  disabled?: boolean;
  required?: boolean;
};

export const FieldWithIcon = ({
  icon,
  value,
  label,
  error,
  errorMessage,
  onChange,
  disabled,
  required,
}: FieldWithIconProps) => {
  const helperTextId = useId();
  const helperText = error ? errorMessage : undefined;

  return (
    <Box>
      <Stack direction="row" spacing={1} alignItems="stretch">
        <Box
          sx={{
            width: 56,
            minHeight: 56,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 1,
            display: 'grid',
            placeItems: 'center',
            color: 'text.secondary',
            fontSize: 16,
            flexShrink: 0,
          }}
        >
          {icon}
        </Box>
        <AppTextField
          label={label}
          value={value || ''}
          error={error}
          onChange={onChange}
          fullWidth
          disabled={disabled}
          required={required}
          inputProps={{
            'aria-describedby': helperText ? helperTextId : undefined,
          }}
        />
      </Stack>
      {helperText && (
        <Typography
          id={helperTextId}
          sx={{ mt: 0.5, ml: '64px', fontSize: 12, color: 'text.secondary' }}
        >
          {helperText}
        </Typography>
      )}
    </Box>
  );
};
