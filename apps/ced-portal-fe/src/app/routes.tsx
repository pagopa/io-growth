import { Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { PublicLayout } from '../layouts/PublicLayout';
import { ProtectedRoute } from '../core/auth/ProtectedRoute';
import { PageLoader } from '../components/PageLoader';
import {
  APP_ROUTES,
  CreateBenefitPage,
  HomePage,
  OverviewCompleteDataPage,
  OverviewPage,
  NotFoundPage,
  OpportunitiesPage,
  OpportunityDetailPage,
  UnauthorizedPage,
  AcsPage,
  AuthorizePage,
  EntitiesPage,
  EntityDetailPage,
  EntityOpportunityDetailPage,
  LocationsPage,
  LocationDetailPage,
  CreateLocationPage,
  UserDataPage,
  PrivacyPolicyPage,
  TermsOfServicePage,
} from './routeConfig';

export function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path={APP_ROUTES.OVERVIEW} element={<OverviewPage />} />
          <Route
            path={APP_ROUTES.OVERVIEW_COMPLETE_DATA}
            element={<OverviewCompleteDataPage />}
          />
          <Route path={APP_ROUTES.LOCATIONS} element={<LocationsPage />} />
          <Route
            path={APP_ROUTES.CREATE_LOCATION}
            element={<CreateLocationPage />}
          />
          <Route
            path={APP_ROUTES.LOCATION_DETAIL}
            element={<LocationDetailPage />}
          />
          <Route path={APP_ROUTES.HOME} element={<HomePage />} />
          <Route
            path={APP_ROUTES.CREATE_BENEFIT}
            element={<CreateBenefitPage />}
          />
          <Route
            path={APP_ROUTES.OPPORTUNITIES}
            element={<OpportunitiesPage />}
          />
          <Route
            path={APP_ROUTES.OPPORTUNITY_DETAIL}
            element={<OpportunityDetailPage />}
          />
          <Route
            path={APP_ROUTES.ENTITY_OPPORTUNITY_DETAIL}
            element={<EntityOpportunityDetailPage />}
          />
          <Route path={APP_ROUTES.ENTITIES} element={<EntitiesPage />} />
          <Route
            path={APP_ROUTES.ENTITY_DETAIL}
            element={<EntityDetailPage />}
          />
          <Route path={APP_ROUTES.USER_DATA} element={<UserDataPage />} />
          <Route element={<ProtectedRoute />}>
            <Route
              path="/app"
              element={<div style={{ padding: 24 }}>App area</div>}
            />
          </Route>
          <Route path={APP_ROUTES.NOT_FOUND} element={<NotFoundPage />} />
        </Route>
        <Route path={APP_ROUTES.ACS} element={<AcsPage />} />
        <Route path={APP_ROUTES.AUTHORIZE} element={<AuthorizePage />} />
        <Route
          element={
            <PublicLayout bgcolor="background.default" showFooterLinks />
          }
        >
          <Route
            path={APP_ROUTES.UNAUTHORIZED}
            element={<UnauthorizedPage />}
          />
        </Route>
        <Route element={<PublicLayout />}>
          <Route
            path={APP_ROUTES.PRIVACY_POLICY}
            element={<PrivacyPolicyPage />}
          />
          <Route
            path={APP_ROUTES.TERMS_OF_SERVICE}
            element={<TermsOfServicePage />}
          />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route
            path="/app"
            element={<div style={{ padding: 24 }}>App area</div>}
          />
        </Route>
        <Route path={APP_ROUTES.NOT_FOUND} element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
