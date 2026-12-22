import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import {
  Box,
  Checkbox,
  FormControlLabel,
  Paper,
  Stack,
  Switch,
  Typography,
} from '@mui/material';
import { useCallback, useEffect, useMemo } from 'react';

import { useAppDispatch, useAppSelector } from '../../../../hooks';
import { BenefitDetailsSection } from './components/BenefitDetailsSection';
import { getAgreementCopy } from '../../../../constants';
import {
  selectActiveFormLanguage,
  selectBeneficiaryBenefit,
  selectEnabledCaregiver,
  selectIsSameConditionsCaregiver,
} from '../../../../features/opportunityCreation/selectors';
import {
  cloneOwnerBenefitToCompanion,
  setCaregiverEnabled,
  setCaregiverHasSameConditions,
} from '../../../../features/opportunityCreation/opportunityCreationSlice';

export const AgreementCompanionSection = ({
  attempted,
}: {
  attempted?: boolean;
}) => {
  const dispatch = useAppDispatch();
  const activeLanguage = useAppSelector(selectActiveFormLanguage);

  const disabledNotLocalizedField = useMemo(
    () => activeLanguage !== 'it',
    [activeLanguage],
  );

  const isSameAsOwner = useAppSelector(selectIsSameConditionsCaregiver);
  const companionCopy =
    getAgreementCopy(activeLanguage).additionalSections.companion;

  const isEnabled = useAppSelector(selectEnabledCaregiver);
  const beneficiaryBenefit = useAppSelector(selectBeneficiaryBenefit);

  const handleToggleCompanionBenefit = useCallback(
    (checked: boolean) => {
      dispatch(setCaregiverEnabled(checked));
    },
    [dispatch],
  );

  useEffect(() => {
    if (isEnabled && isSameAsOwner) {
      dispatch(cloneOwnerBenefitToCompanion());
    }
  }, [dispatch, isEnabled, isSameAsOwner, beneficiaryBenefit]);

  return (
    <Paper elevation={0} sx={{ borderRadius: 2.5, p: { xs: 2, md: 3 } }}>
      <Stack spacing={3}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <GroupsRoundedIcon sx={{ color: 'text.secondary', fontSize: 19 }} />
          <Typography sx={{ fontWeight: 600 }}>
            {companionCopy.title}
          </Typography>
          <Box sx={{ flex: 1 }} />
          <Switch
            checked={isEnabled}
            disabled={disabledNotLocalizedField}
            onChange={(_, checked) => handleToggleCompanionBenefit(checked)}
            inputProps={{
              'aria-label': companionCopy.toggleAriaLabel,
            }}
          />
        </Stack>
        {isEnabled && (
          <>
            <FormControlLabel
              sx={{ alignItems: 'center', ml: -0.75 }}
              disabled={disabledNotLocalizedField}
              control={
                <Checkbox
                  checked={isSameAsOwner}
                  onChange={(_, checked) => {
                    dispatch(setCaregiverHasSameConditions(checked));
                  }}
                />
              }
              label={
                <Typography sx={{ fontSize: 14 }}>
                  {companionCopy.sameConditionLabel}
                </Typography>
              }
            />
            <BenefitDetailsSection
              isSameAsOwner={isSameAsOwner}
              attempted={attempted}
            />
          </>
        )}
      </Stack>
    </Paper>
  );
};
