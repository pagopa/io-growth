import { BenefitRequest } from '../../../generated/model';
import {
  baseSelectOpportunityForm,
  selectEnabledCaregiver,
  selectHasEndDate,
} from '../../../features/opportunityCreation/selectors';
import { useAppSelector } from '../../../hooks';
import { isValidHttpsUrl } from '../../../utils';
import { isPercentageDiscountOutOfRange } from '../utils/benefitValue';

export const useGetFirstStepValidation = () => {
  const opportunityForm = useAppSelector(baseSelectOpportunityForm);
  const caregiverEnabled = useAppSelector(selectEnabledCaregiver);
  const hasEndDate = useAppSelector(selectHasEndDate);

  const {
    localizedMetadata,
    beneficiaryBenefit,
    caregiverBenefit,
    dateFrom,
    dateTo,
    categoryId,
    url,
  } = opportunityForm;

  const validateLocalizedMetadata = Object.entries(localizedMetadata).every(
    ([lang, metadata]) => {
      const name = metadata?.name?.trim();
      const description = metadata?.description?.trim();
      const filledCount = [name, description].filter(Boolean).length;

      if (lang === 'it') {
        return filledCount === 2;
      }

      return filledCount === 0 || filledCount === 2;
    },
  );

  const getValidateBenefits = (benefit: BenefitRequest | null | undefined) => {
    if (!benefit) return false;
    const { type } = benefit;
    switch (type) {
      case 'discount':
        return (
          !!benefit.value &&
          !!benefit.discountType &&
          !isPercentageDiscountOutOfRange(benefit.discountType, benefit.value)
        );
      case 'reduced_fixed_price':
        return !!benefit.value;
      case 'other':
        return !!benefit.description?.trim();
      case 'free':
      case 'priority':
        return true;
      default:
        return false;
    }
  };

  const validateBenefits = getValidateBenefits(beneficiaryBenefit);

  const caregiverBenefitValid = caregiverEnabled
    ? getValidateBenefits(caregiverBenefit)
    : true;

  const validateDates =
    !!dateFrom && !!dateTo
      ? new Date(dateFrom) < new Date(dateTo)
      : !!dateFrom && !hasEndDate;

  const validateUrl = !url || isValidHttpsUrl(url);

  return (
    validateUrl &&
    validateBenefits &&
    caregiverBenefitValid &&
    validateLocalizedMetadata &&
    validateDates &&
    !!categoryId
  );
};
