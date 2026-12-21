import { Box, ButtonBase, Stack, useTheme } from '@mui/material';
import { useMemo } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ContactsSection } from '../../components/ContactsSection/index.js';
import { ItemsSection } from '../../components/ItemsSection/index.js';
import {
  EntityLogo,
  PageCover,
  PageHeader,
  QueryGuard,
  SurveyBanner,
} from '../../components/index.js';
import { toEntityDetailRoute } from '../../app/routeConfig.js';
import { useGetAccessPointDetailQuery } from '../../features/places/api.js';
import { formatBadgeLabel } from '../../utils';
import { formatAddress } from '../../utils/formatAddress.js';
import { PageErrorType } from '../../components/QueryGuard/ErrorScreen/types.js';
import { useTrackLandedInPage } from '../../mixpanel/useTrackLandedInPage.js';
import { useOperatorLogo } from '../../hooks/useOperatorImages.js';
import {
  EntityOpportunityItems,
  PlaceDetailItems,
} from '../../components/ItemsSection/types.js';
import { EntityPlaceholderIcon } from '../EntityDetail/components/EntityPlaceholderIcon';

export default function AccessPointDetailPage() {
  const location = useLocation();

  const source =
    (location.state as { source?: string } | null)?.source ?? 'direct';

  const { accessPointId } = useParams<{
    accessPointId: string;
  }>();
  const navigate = useNavigate();
  const theme = useTheme();
  const { data, isLoading, isError, error, refetch } =
    useGetAccessPointDetailQuery(
      { accessPointId: accessPointId ?? '' },
      { skip: !accessPointId },
    );
  const logo = useOperatorLogo(data?.operatorId);

  const renderCover = () => {
    if (data?.address) {
      return (
        <PageCover
          coverPlaceholder="/assets/point-access-cover-placeholder.png"
          rounded
        />
      );
    } else {
      return undefined;
    }
  };

  const opportunities: EntityOpportunityItems[] = useMemo(
    () =>
      data?.opportunities.map(({ id, title, benefit }) => ({
        id,
        title,
        badgeLabel: formatBadgeLabel(benefit),
        organization_name: data?.operatorName,
        organization_fiscal_code: data?.operatorFiscalCode,
        location_name: data?.title,
      })) ?? [],
    [data],
  );

  const relatedAccessPoints: PlaceDetailItems[] = useMemo(
    () =>
      data?.relatedPlaces.map(({ id, title, address }) => ({
        id,
        title,
        subtitle: formatAddress(address),
        organization_name: data?.operatorName,
        organization_fiscal_code: data?.operatorFiscalCode,
        location_name: data?.title,
      })) ?? [],
    [data],
  );

  const trackExtraProperties = useMemo(
    () => ({
      location_name: data?.title ?? '',
      organization_name: data?.operatorName ?? '',
      organization_fiscal_code: data?.operatorFiscalCode ?? '',
    }),
    [data],
  );

  useTrackLandedInPage(
    'CED_LOCATION_DETAIL',
    {
      ...trackExtraProperties,
      source,
    },
    !!data,
  );

  return (
    <QueryGuard
      isLoading={isLoading}
      isError={isError}
      error={error}
      data={data}
      errorType={PageErrorType.ACCESS_POINT_NOT_FOUND}
      firstAction={{
        label: 'Riprova',
        onClick: () => refetch(),
      }}
    >
      {(resolvedData) => (
        <Box
          sx={{
            pb: 'calc(48px + env(safe-area-inset-bottom, 0px))',
            bgcolor: 'background.paper',
          }}
        >
          <PageHeader
            title={resolvedData.title}
            leadingContent={renderCover()}
          />

          <Stack
            direction="row"
            alignItems="center"
            spacing={1.5}
            sx={{ px: 3 }}
          >
            <Box
              aria-hidden="true"
              sx={{
                display: 'flex',
                '& > .MuiBox-root': { width: 44, height: 44 },
                '& .MuiSvgIcon-root': { fontSize: 28 },
              }}
            >
              <EntityLogo
                logoUrl={logo?.src}
                hasError={!!logo?.error}
                fallback={<EntityPlaceholderIcon />}
              />
            </Box>
            <ButtonBase
              onClick={() =>
                navigate(toEntityDetailRoute(resolvedData.entityId), {
                  state: { source: 'location_detail' },
                })
              }
              sx={{
                fontSize: 16,
                fontWeight: 600,
                color: theme.palette.common.primaryButton,
                textDecoration: 'underline',
              }}
            >
              {resolvedData.entityName}
            </ButtonBase>
          </Stack>

          <Stack spacing={2} sx={{ mt: 2, mb: 4 }}>
            <ItemsSection
              variant="opportunity"
              entityId={data?.entityId ?? ''}
              items={opportunities}
              hideEyebrow
            />
            <SurveyBanner sx={{ px: '44px' }} />
            <ContactsSection
              contacts={{
                ...resolvedData.contacts,
                address: formatAddress(resolvedData.address),
              }}
              trackEventName="CED_LOCATION_CONTACT"
              trackExtraProperties={trackExtraProperties}
            />
            <ItemsSection
              variant="access-point"
              entityId={data?.entityId ?? ''}
              items={relatedAccessPoints}
              sectionLabel="Potrebbero interessarti"
            />
          </Stack>
        </Box>
      )}
    </QueryGuard>
  );
}
