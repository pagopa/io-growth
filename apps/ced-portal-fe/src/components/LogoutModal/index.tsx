import {
  Button,
  Dialog,
  DialogContent,
  Stack,
  Typography,
} from '@mui/material';
import { useId } from 'react';

interface LogoutModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function LogoutModal({
  open,
  onClose,
  onConfirm,
}: Readonly<LogoutModalProps>) {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <Dialog
      open={open}
      onClose={(_, reason) => {
        if (reason !== 'backdropClick') {
          onClose();
        }
      }}
      fullWidth
      maxWidth="sm"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      PaperProps={{ sx: { borderRadius: 4 } }}
    >
      <DialogContent sx={{ p: 3 }}>
        <Stack spacing={3}>
          <Stack spacing={1}>
            <Typography
              id={titleId}
              component="h2"
              variant="h6"
              fontWeight={700}
              color="common.neutralBlack"
            >
              Vuoi uscire da Area Riservata?
            </Typography>
            <Typography
              id={descriptionId}
              variant="body2"
              color="common.neutralDarkGray"
            >
              Esci per disconnetterti dal portale.
            </Typography>
          </Stack>

          <Stack direction="row" justifyContent="flex-end">
            <Button
              variant="text"
              onClick={onClose}
              sx={{ px: 2, color: 'common.primaryButton' }}
            >
              Annulla
            </Button>
            <Button
              variant="contained"
              onClick={onConfirm}
              sx={{ borderRadius: 2 }}
            >
              Esci
            </Button>
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
