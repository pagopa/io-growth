import EuroRoundedIcon from '@mui/icons-material/EuroRounded';
import { Divider, Paper, Stack, Typography } from '@mui/material';
import { useAppDispatch, useAppSelector } from '../../../../hooks';
import {
  setField,
  setLocalizedValue,
  setBenefit,
  OpportunityCreationForm,
} from '../../../../features/opportunityCreation/opportunityCreationSlice';
import {
  selectActiveFormLanguage,
  selectBeneficiaryBenefit,
} from '../../../../features/opportunityCreation/selectors';
import { AgreementLanguageTabs } from './components/AgreementLanguageTabs';
import { useCallback, useMemo } from 'react';
import { AgreementDetailHeading } from './components/AgreementDetailHeading';
import { AppSelect, AppTextField } from '../../../../components';
import { DiscountBenefitFields } from './components/DiscountBenefitFields';
import { DetailFormField } from './components/DetailFormField';
import {
  getLocalizedOptions,
  getAgreementCopy,
  getOpportunityCategory,
} from '../../../../constants';
import {
  BenefitDiscountDiscountType,
  BenefitOtherType,
  BenefitReducedFixedPriceType,
  BenefitRequest,
  OpportunityCreateRequest,
} from '../../../../generated/model';
import { FieldWithIcon } from './components/FieldWithIcon';
import { benefitTypeMap } from '../../../../constants/formOptions/types';
import { useGetOpportunityCategoriesQuery } from '../../../../features/opportunities/api';
import { isIntegerInput } from '../../utils/benefitValue';
import { useCheckRequiredField } from './hooks/useCheckRequiredField';

export function AgreementDetailsSection({
  attempted,
}: Readonly<{ attempted: boolean }>) {
  const dispatch = useAppDispatch();

  const { data: categories = [] } = useGetOpportunityCategoriesQuery();

  const activeLanguage = useAppSelector(selectActiveFormLanguage);

  const disabledNotLocalizedField = activeLanguage !== 'it';

  const copy = getAgreementCopy(activeLanguage);

  const benefitType = useAppSelector(selectBeneficiaryBenefit);

  const fixedPriceRequired = useCheckRequiredField({
    value:
      benefitType?.type === BenefitReducedFixedPriceType.reduced_fixed_price
        ? benefitType.value
        : undefined,
    required: true,
    attempted,
  });

  const categoriesOptions = useMemo(
    () =>
      categories.map(({ id, label }) => ({
        value: id,
        label: getOpportunityCategory(label, activeLanguage).title,
      })),
    [categories, activeLanguage],
  );

  const benefitTypeOptions = useMemo(
    () => getLocalizedOptions(activeLanguage, 'benefit'),
    [activeLanguage],
  );

  const handleLocalizedFieldChange = useCallback(
    (
      field: OpportunityCreateRequest['localizedMetadata'][number]['key'],
      value: string | number,
    ) => {
      dispatch(
        setLocalizedValue({
          language: activeLanguage,
          key: field,
          value: String(value),
        }),
      );
    },
    [dispatch, activeLanguage],
  );

  const handleFieldChange = useCallback(
    (
      field: keyof OpportunityCreationForm,
      value: OpportunityCreationForm[keyof OpportunityCreationForm],
    ) => {
      dispatch(setField({ field, value }));
    },
    [dispatch],
  );

  const handleBenefitTypeChange = useCallback(
    (type: BenefitRequest['type']) => {
      switch (type) {
        case 'discount':
          dispatch(
            setBenefit({
              which: 'beneficiaryBenefit',
              value: {
                type,
                discountType: BenefitDiscountDiscountType.percentage,
                value: 0,
              },
            }),
          );
          break;
        case 'reduced_fixed_price':
          dispatch(
            setBenefit({
              which: 'beneficiaryBenefit',
              value: {
                type,
                value: 0,
              },
            }),
          );
          break;
        case 'other':
          dispatch(
            setBenefit({
              which: 'beneficiaryBenefit',
              value: {
                type,
                description: '',
              },
            }),
          );
          break;
        default:
          dispatch(
            setBenefit({
              which: 'beneficiaryBenefit',
              value: { type },
            }),
          );
      }
    },
    [dispatch],
  );

  return (
    <Paper elevation={0} sx={{ borderRadius: 2.5, p: { xs: 2, md: 3 } }}>
      <Stack spacing={2}>
        <AgreementDetailHeading
          sectionTitle={copy.detailsForm.sectionTitle}
          sectionDescription={copy.detailsForm.sectionDescription}
        />

        <AgreementLanguageTabs />

        <Stack spacing={2}>
          <DetailFormField
            name={'name'}
            path={`localizedMetadata.${activeLanguage}.name`}
            required
            attempted={attempted}
            onChange={(event) =>
              handleLocalizedFieldChange('name', event.target.value)
            }
          >
            <AppTextField fullWidth inputProps={{ maxLength: 50 }} />
          </DetailFormField>

          <DetailFormField
            name={'benefitType'}
            path={'beneficiaryBenefit.type'}
            disabled={disabledNotLocalizedField}
            required
            attempted={attempted}
            onChange={(event) =>
              handleBenefitTypeChange(
                event.target.value as BenefitRequest['type'],
              )
            }
          >
            <AppSelect options={benefitTypeOptions} />
          </DetailFormField>

          <DiscountBenefitFields attempted={attempted} />

          <DetailFormField
            hide={
              benefitTypeMap[activeLanguage][benefitType?.type] !==
              benefitTypeMap[activeLanguage].reduced_fixed_price
            }
            disabled={disabledNotLocalizedField}
            name={'fixedPrice'}
            path={'beneficiaryBenefit.value'}
            required
            error={fixedPriceRequired.error}
            onChange={(event) => {
              if (isIntegerInput(event.target.value)) {
                handleFieldChange('beneficiaryBenefit', {
                  type: BenefitReducedFixedPriceType.reduced_fixed_price,
                  value: Number(event.target.value),
                });
              }
            }}
          >
            <FieldWithIcon
              icon={<EuroRoundedIcon sx={{ fontSize: 18 }} />}
              label={copy.detailsForm.fixedPriceLabel}
              errorMessage={fixedPriceRequired.helperText}
            />
          </DetailFormField>

          <DetailFormField
            hide={
              benefitTypeMap[activeLanguage][benefitType?.type] !==
              benefitTypeMap[activeLanguage].other
            }
            name={'otherBenefitTypeDescription'}
            disabled={disabledNotLocalizedField}
            path={'beneficiaryBenefit.description'}
            required
            error={
              attempted &&
              benefitType?.type === BenefitOtherType.other &&
              !benefitType.description
            }
            onChange={(event) =>
              handleFieldChange('beneficiaryBenefit', {
                type: BenefitOtherType.other,
                description: event.target.value,
              })
            }
          >
            <AppTextField fullWidth />
          </DetailFormField>

          <DetailFormField
            name={'description'}
            path={`localizedMetadata.${activeLanguage}.description`}
            required
            attempted={attempted}
            onChange={(event) =>
              handleLocalizedFieldChange('description', event.target.value)
            }
          >
            <AppTextField fullWidth inputProps={{ maxLength: 500 }} />
          </DetailFormField>

          <DetailFormField
            name={'category'}
            path={'categoryId'}
            disabled={disabledNotLocalizedField}
            required
            attempted={attempted}
            onChange={(event) =>
              handleFieldChange('categoryId', event.target.value)
            }
          >
            <AppSelect
              options={categoriesOptions}
              renderCustomOptions={({ label, lastElement, index }) => (
                <Stack
                  direction="column"
                  spacing={0.5}
                  alignItems="flex-start"
                  width={'100%'}
                >
                  <Typography variant="body1" component="span">
                    {label}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    component="span"
                  >
                    {
                      getOpportunityCategory(
                        categories[index]?.label,
                        activeLanguage,
                      ).description
                    }
                  </Typography>
                  {!lastElement && <Divider sx={{ width: '100%' }} />}
                </Stack>
              )}
            />
          </DetailFormField>

          <DetailFormField
            name={'conditions'}
            path={`localizedMetadata.${activeLanguage}.condition`}
            onChange={(event) =>
              handleLocalizedFieldChange('condition', event.target.value)
            }
          >
            <AppTextField fullWidth inputProps={{ maxLength: 500 }} />
          </DetailFormField>
        </Stack>
      </Stack>
    </Paper>
  );
}
