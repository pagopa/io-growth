import { Box, Stack } from '@mui/material';
import { useLocation, useParams } from 'react-router-dom';
import {
  PageCover,
  PageHeader,
  QueryGuard,
  SurveyBanner,
} from '../../components';
import { ContactsSection } from '../../components/ContactsSection';
import { ItemsSection } from '../../components/ItemsSection/index';
import { useGetEntityDetailQuery } from '../../features/entities/api';
import type { EntityContacts } from '../../features/entities/types.js';
import { formatAddress } from '../../utils/formatAddress.js';
import { formatBadgeLabel } from '../../utils/formatBadgeLabel.js';
import { EntityPlaceholderIcon } from './components/EntityPlaceholderIcon';
import { PageErrorType } from '../../components/QueryGuard/ErrorScreen/types.js';
import { useTrackLandedInPage } from '../../mixpanel/useTrackLandedInPage.js';
import {
  useOperatorCover,
  useOperatorLogo,
} from '../../hooks/useOperatorImages';
import { useMemo } from 'react';
import {
  EntityOpportunityItems,
  PlaceDetailItems,
} from '../../components/ItemsSection/types.js';

export default function EntityDetailPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const source =
    (location.state as { source?: string } | null)?.source ?? 'direct';

  const { data, isLoading, isError, error, refetch } = useGetEntityDetailQuery(
    id ?? '',
  );
  const coverUrl = useOperatorCover(data?.operatorId);
  const logo = useOperatorLogo(data?.operatorId);

  useTrackLandedInPage(
    'CED_ORGANIZATION_DETAIL',
    {
      organization_name: data?.operatorName ?? '',
      organization_fiscal_code: data?.operatorFiscalCode ?? '',
      has_locations: !!data?.place.address ? 'yes' : 'no',
      source,
    },
    !!data,
  );

  const trackExtraProperties = useMemo(
    () => ({
      organization_name: data?.operatorName ?? '',
      organization_fiscal_code: data?.operatorFiscalCode ?? '',
    }),
    [data],
  );

  return (
    <QueryGuard
      isLoading={isLoading}
      isError={isError}
      error={error}
      data={data}
      errorType={PageErrorType.ENTITY_NOT_FOUND}
      firstAction={{
        label: 'Riprova',
        onClick: () => refetch(),
      }}
    >
      {(resolvedData) => {
        const opportunities: EntityOpportunityItems[] =
          resolvedData.recentOpportunities.map((opp) => ({
            id: opp.id,
            title: opp.name,
            badgeLabel: formatBadgeLabel(opp.beneficiaryBenefit),
            organization_fiscal_code: resolvedData.operatorFiscalCode,
            organization_name: resolvedData.operatorName,
          }));

        const accessPoints: PlaceDetailItems[] = resolvedData.recentPlaces.map(
          (place) => {
            const address =
              place.street && place.city
                ? {
                    street: place.street,
                    city: place.city,
                    state: place.state ?? '',
                    postalCode: place.postalCode ?? '',
                  }
                : undefined;

            return {
              organization_fiscal_code: resolvedData.operatorFiscalCode,
              organization_name: resolvedData.operatorName,
              id: place.id,
              title: place.name,
              address,
              subtitle: formatAddress(address),
            };
          },
        );
        const contacts: EntityContacts = {
          phone: resolvedData.place.supportContacts.find(
            (c) => c.type === 'phone',
          )?.value,
          website:
            resolvedData.place.supportContacts.find((c) => c.type === 'website')
              ?.value ??
            resolvedData.place.website ??
            undefined,
          address: resolvedData.place.address
            ? `${resolvedData.place.address.street}, ${resolvedData.place.address.city}`
            : undefined,
          privacyUrl: resolvedData.privacyUrl,
          termsUrl: resolvedData.tosUrl,
        };

        return (
          <Box
            sx={{
              bgcolor: 'background.paper',
            }}
          >
            <PageHeader
              title={resolvedData.displayName}
              leadingContent={
                <PageCover
                  coverUrl={coverUrl?.src}
                  logoUrl={logo?.src}
                  hasLogoError={!!logo?.error}
                  coverPlaceholder="/assets/entity-cover-placeholder.png"
                  logoPlaceholder={<EntityPlaceholderIcon />}
                />
              }
            />

            <Stack spacing={2} sx={{ mt: 2, mb: 4 }}>
              <ItemsSection
                variant="opportunity"
                entityId={id ?? ''}
                items={opportunities}
                hideEyebrow
              />
              <SurveyBanner sx={{ px: '44px' }} />
              <ItemsSection
                variant="access-point"
                entityId={id ?? ''}
                items={accessPoints}
              />
              <ContactsSection
                contacts={contacts}
                trackEventName="CED_ORGANIZATION_CONTACT"
                trackExtraProperties={trackExtraProperties}
              />
            </Stack>
          </Box>
        );
      }}
    </QueryGuard>
  );
}
