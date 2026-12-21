import { useAppSelector } from '../../../hooks';
import { selectOpportunityForm } from '../../../features/opportunityCreation/selectors';
import { OpportunityCreationForm } from '../../../features/opportunityCreation/opportunityCreationSlice';
import {
  BenefitRequest,
  OpportunityCreateRequest,
} from '../../../generated/model';
import type { OpportunityUpdatePayload } from '../../../features/opportunities/types';
import {
  useCreateOpportunityMutation,
  useUpdateOpportunityMutation,
} from '../../../features/opportunities/api';
import { useToast } from '../../../contexts';
import { useCallback } from 'react';
import {
  selectAccessPoint,
  selectSelectedLocationIds,
  selectSelectedWebsiteIds,
} from '../../../features/places/selectors';
import { hasStatus } from '../../../core/api/baseApi';
import { getPlacesPayload } from '../utils/getPlacesPayload';

type UpsertOptions = {
  isDraft?: boolean;
  sourceOpportunityId?: string | null;
  sourceOpportunityUpdatedAt?: string;
  showSuccessToast?: boolean;
};

const typedObjectEntries = <T extends Record<PropertyKey, unknown>>(
  object: T,
): Array<[keyof T, T[keyof T]]> =>
  Object.entries(object) as Array<[keyof T, T[keyof T]]>;

export const getApiErrorMessage = (error: unknown) => {
  if (hasStatus(error, 409)) {
    return 'È già in corso una modifica dell’opportunità. Riprova più tardi.';
  }

  if (hasStatus(error, 412)) {
    return "L'opportunità non è modificabile in questo stato.";
  }

  if (hasStatus(error, 404)) {
    return 'Opportunità non trovata.';
  }

  return null;
};

const getSaveSuccessMessage = ({
  isDraft,
  isUpdate,
}: {
  isDraft: boolean;
  isUpdate: boolean;
}) => {
  if (isDraft) {
    return 'Bozza salvata con successo';
  }

  return isUpdate
    ? 'Modifiche salvate con successo'
    : 'Fatto! Opportunità creata con successo';
};

const getSaveErrorMessage = ({
  isDraft,
  isUpdate,
}: {
  isDraft: boolean;
  isUpdate: boolean;
}) => {
  if (isDraft) {
    return 'Errore durante il salvataggio della bozza';
  }

  return isUpdate
    ? "Errore durante il salvataggio delle modifiche dell'opportunità"
    : "Errore durante la creazione dell'opportunità";
};

const trimOtherDescription = (benefit: BenefitRequest): BenefitRequest =>
  benefit.type === 'other'
    ? { ...benefit, description: benefit.description.trim() }
    : benefit;

export const useCreateOpportunity = () => {
  const [createOpportunity, { isLoading }] = useCreateOpportunityMutation();
  const [updateOpportunity, { isLoading: isUpdating }] =
    useUpdateOpportunityMutation();
  const opportunity: OpportunityCreationForm = useAppSelector(
    selectOpportunityForm,
  );

  const locationsIds = useAppSelector(selectSelectedLocationIds);
  const websiteIds = useAppSelector(selectSelectedWebsiteIds);
  const accessPoint = useAppSelector(selectAccessPoint);

  const { showToast } = useToast();

  const handleCreation = useCallback(
    async (options?: UpsertOptions) => {
      const {
        isDraft = false,
        sourceOpportunityId,
        sourceOpportunityUpdatedAt,
        showSuccessToast = true,
      } = options ?? {};
      const isUpdate = Boolean(sourceOpportunityId);
      const localizedMetadata = typedObjectEntries(
        opportunity.localizedMetadata,
      ).reduce<OpportunityCreateRequest['localizedMetadata']>(
        (acc, [language, record]) => {
          const entries = typedObjectEntries(record).filter(
            ([, value]) => value.trim() !== '',
          );

          return [
            ...acc,
            ...entries.map(([key, value]) => ({
              key,
              language,
              value: value.trim(),
            })),
          ];
        },
        [],
      );

      const normalizedUrl = opportunity.url?.trim() || undefined;

      try {
        const { placeIds, nationalTerritory } = getPlacesPayload({
          accessPoint,
          nationalTerritory: opportunity.nationalTerritory,
          locationIds: locationsIds,
          websiteIds,
        });

        const payload: OpportunityCreateRequest = {
          ...opportunity,
          url: normalizedUrl,
          beneficiaryBenefit: trimOtherDescription(
            opportunity.beneficiaryBenefit,
          ),
          caregiverBenefit:
            opportunity.caregiverBenefit &&
            trimOtherDescription(opportunity.caregiverBenefit),
          nationalTerritory,
          placeIds,
          localizedMetadata,
        };

        if (!sourceOpportunityId) {
          const data = await createOpportunity(payload).unwrap();

          if (showSuccessToast) {
            showToast(getSaveSuccessMessage({ isDraft, isUpdate }), 'success');
          }

          return data;
        }

        if (!sourceOpportunityUpdatedAt) {
          showToast(
            "Errore durante il salvataggio delle modifiche dell'opportunità",
            'error',
          );
          return undefined;
        }

        const updatePayload: OpportunityUpdatePayload = {
          ...payload,
          url: normalizedUrl,
          nationalTerritory: nationalTerritory ?? false,
          placeIds,
          updatedAt: sourceOpportunityUpdatedAt,
        };

        await updateOpportunity({
          id: sourceOpportunityId,
          payload: updatePayload,
        }).unwrap();

        if (showSuccessToast) {
          showToast(getSaveSuccessMessage({ isDraft, isUpdate }), 'success');
        }

        return { id: sourceOpportunityId };
      } catch (error) {
        const apiErrorMessage = getApiErrorMessage(error);

        showToast(
          apiErrorMessage ?? getSaveErrorMessage({ isDraft, isUpdate }),
          'error',
        );
        return undefined;
      }
    },
    [
      accessPoint,
      createOpportunity,
      locationsIds,
      opportunity,
      showToast,
      updateOpportunity,
      websiteIds,
    ],
  );

  return [handleCreation, { isLoading: isLoading || isUpdating }] as const;
};
