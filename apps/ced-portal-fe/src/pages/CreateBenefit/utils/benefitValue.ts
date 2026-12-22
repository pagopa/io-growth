import { BenefitDiscountDiscountType } from '../../../generated/model';

const MIN_PERCENTAGE_DISCOUNT = 10;
const MAX_PERCENTAGE_DISCOUNT = 100;

export const isPercentageDiscountOutOfRange = (
  discountType: BenefitDiscountDiscountType | undefined,
  value: number | undefined,
) =>
  discountType === BenefitDiscountDiscountType.percentage &&
  !!value &&
  (value < MIN_PERCENTAGE_DISCOUNT || value > MAX_PERCENTAGE_DISCOUNT);

export const isIntegerInput = (input: string) => /^\d{0,9}$/.test(input);
