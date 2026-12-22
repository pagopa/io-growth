import EuroRoundedIcon from '@mui/icons-material/EuroRounded';
import PercentRoundedIcon from '@mui/icons-material/PercentRounded';
import { FormControlLabel, Radio, RadioGroup, Stack } from '@mui/material';
import { useAppDispatch, useAppSelector } from '../../../../../hooks';
import { useCallback, useMemo } from 'react';
import { getAgreementCopy } from '../../../../../constants';
import {
  BenefitDiscount,
  BenefitDiscountDiscountType,
  BenefitDiscountType,
} from '../../../../../generated/model';
import { selectActiveFormLanguage } from '../../../../../features/opportunityCreation/selectors';
import { setBenefit } from '../../../../../features/opportunityCreation/opportunityCreationSlice';
import {
  isIntegerInput,
  isPercentageDiscountOutOfRange,
} from '../../../utils/benefitValue';
import { useCheckRequiredField } from '../../AgreementDetailsSection/hooks/useCheckRequiredField';
import { FieldWithIcon } from '../../AgreementDetailsSection/components/FieldWithIcon';

type DiscountFieldsProps = {
  sameValues?: boolean;
  benefit: BenefitDiscount;
  attempted?: boolean;
};
export const DiscountFields = ({
  sameValues,
  benefit,
  attempted,
}: DiscountFieldsProps) => {
  const dispatch = useAppDispatch();
  const activeLanguage = useAppSelector(selectActiveFormLanguage);
  const disabledNotLocalizedField = useMemo(
    () => activeLanguage !== 'it',
    [activeLanguage],
  );

  const copy = getAgreementCopy(activeLanguage).additionalSections.companion;

  const companionDiscountValueType = useMemo(
    () => benefit?.discountType,
    [benefit],
  );

  const companionDiscountValue = useMemo(() => benefit?.value, [benefit]);
  const valueOutOfRange = isPercentageDiscountOutOfRange(
    companionDiscountValueType,
    companionDiscountValue,
  );
  const discountValueError =
    getAgreementCopy(activeLanguage).detailsForm.discountValueError;
  const requiredField = useCheckRequiredField({
    value: companionDiscountValue,
    required: true,
    attempted,
  });

  const discountIcon = useMemo(
    () =>
      companionDiscountValueType === 'percentage' ? (
        <PercentRoundedIcon sx={{ fontSize: 18 }} />
      ) : (
        <EuroRoundedIcon sx={{ fontSize: 18 }} />
      ),
    [companionDiscountValueType],
  );

  const handleChange = useCallback(
    (value: number) => {
      dispatch(
        setBenefit({
          which: 'caregiverBenefit',
          value: {
            ...benefit,
            value,
          },
        }),
      );
    },
    [benefit, dispatch],
  );

  const handleBenefitTypeChange = useCallback(
    (value: BenefitDiscountDiscountType) => {
      dispatch(
        setBenefit({
          which: 'caregiverBenefit',
          value: {
            type: BenefitDiscountType.discount,
            discountType: value,
            value: 0,
          },
        }),
      );
    },
    [dispatch],
  );

  if (sameValues) {
    return (
      <Stack spacing={1.25} sx={{ mt: 1.25 }}>
        <RadioGroup
          row
          value={companionDiscountValueType}
          sx={{ flexWrap: 'nowrap' }}
        >
          <FormControlLabel
            value="percentage"
            disabled
            control={<Radio />}
            label={copy.discountTypeOptions.percentage}
          />
          <FormControlLabel
            value="fixed_amount"
            disabled
            control={<Radio />}
            label={copy.discountTypeOptions.fixed}
          />
        </RadioGroup>

        <FieldWithIcon
          icon={discountIcon}
          disabled
          label={copy.discountValueLabel[companionDiscountValueType]}
          value={companionDiscountValue}
        />
      </Stack>
    );
  }

  return (
    <Stack spacing={1.25} sx={{ mt: 1.25 }}>
      <RadioGroup
        sx={{ flexWrap: 'nowrap' }}
        row
        value={companionDiscountValueType}
        onChange={(event) =>
          handleBenefitTypeChange(
            event.target.value as BenefitDiscountDiscountType,
          )
        }
      >
        <FormControlLabel
          value="percentage"
          control={<Radio />}
          disabled={disabledNotLocalizedField}
          label={copy.discountTypeOptions.percentage}
        />
        <FormControlLabel
          value="fixed_amount"
          control={<Radio />}
          disabled={disabledNotLocalizedField}
          label={copy.discountTypeOptions.fixed}
        />
      </RadioGroup>

      <FieldWithIcon
        icon={discountIcon}
        value={companionDiscountValue}
        label={copy.discountValueLabel[companionDiscountValueType]}
        required
        error={valueOutOfRange || requiredField.error}
        errorMessage={
          valueOutOfRange ? discountValueError : requiredField.helperText
        }
        disabled={disabledNotLocalizedField}
        onChange={(event) => {
          if (isIntegerInput(event.target.value)) {
            handleChange(Number(event.target.value));
          }
        }}
      />
    </Stack>
  );
};
