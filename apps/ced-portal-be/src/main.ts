// Side-effect import: must stay FIRST so tracing instrumentation is installed
// before any instrumented library (Fastify, PostgreSQL, Redis, fetch) loads.
import "./telemetry.js";

import { createBlobRepository } from "@pagopa/io-core-adapter-azure-blob-storage";
import {
  createAuthenticationPreHandler,
  getSessionFromRequest,
  multipart,
} from "@pagopa/io-core-adapter-fastify";
import { createOneMailClient } from "@pagopa/io-core-adapter-one-mail";
import { createResilientRedisClient } from "@pagopa/io-core-adapter-redis";
import {
  emitCustomEvent,
  tracingPlugin,
} from "@pagopa/io-core-adapter-tracing";
import Fastify from "fastify";

import { SessionSchema } from "./adapters/inbound/fastify/auth/session.js";
import {
  mountAcsHandler,
  mountAdminApproveOpportunityHandler,
  mountAdminCancelScheduledSuspensionHandler,
  mountAdminCompleteOnboardingHandler,
  mountAdminGetContractSignedHandler,
  mountAdminGetOnboardingHandler,
  mountAdminGetOpportunityHandler,
  mountAdminListOpportunitiesHandler,
  mountAdminListPendingOnboardingsHandler,
  mountAdminRejectOnboardingHandler,
  mountAdminRejectOpportunityRepublishHandler,
  mountAdminRepublishOpportunityHandler,
  mountAdminRequestOpportunityChangesHandler,
  mountAdminRevokeOperatorHandler,
  mountAdminSuspendOpportunityHandler,
  mountAuthorizeHandler,
  mountInfoReadinessHandler,
  mountInfoStartupHandler,
  mountLogoutHandler,
  mountOperatorCancelScheduledSuspensionHandler,
  mountOperatorCreateOpportunityHandler,
  mountOperatorCreatePlaceHandler,
  mountOperatorCreateProfileHandler,
  mountOperatorDeleteOpportunityHandler,
  mountOperatorDeletePlaceHandler,
  mountOperatorGetOpportunityHandler,
  mountOperatorGetPlaceHandler,
  mountOperatorGetProfileHandler,
  mountOperatorListOpportunitiesHandler,
  mountOperatorListOpportunityCategoriesHandler,
  mountOperatorListPlacesHandler,
  mountOperatorPublishOpportunityHandler,
  mountOperatorRepublishOpportunityHandler,
  mountOperatorRequestOpportunityRepublishHandler,
  mountOperatorRequestOpportunityTestHandler,
  mountOperatorSuspendOpportunityHandler,
  mountOperatorUpdateOpportunityHandler,
  mountOperatorUpdateProfileHandler,
} from "./adapters/inbound/fastify/index.js";
import { createArOnboardingRepository } from "./adapters/outbound/ar/ar-onboarding.repository.js";
import { createAzureProfileAssetsRepository } from "./adapters/outbound/blob/azure-profile-assets.repository.js";
import { createDrizzleHealthCheckRepository } from "./adapters/outbound/drizzle/drizzle-health-check.repository.js";
import { createDrizzleMaterializedViewRepository } from "./adapters/outbound/drizzle/drizzle-materialized-view.repository.js";
import { createDrizzleOperatorRepository } from "./adapters/outbound/drizzle/drizzle-operator.repository.js";
import { createDrizzleOpportunityCategoryRepository } from "./adapters/outbound/drizzle/drizzle-opportunity-category.repository.js";
import { createDrizzleOpportunityRepository } from "./adapters/outbound/drizzle/drizzle-opportunity.repository.js";
import { createDrizzlePlaceRepository } from "./adapters/outbound/drizzle/drizzle-place.repository.js";
import { createDrizzleProfileRepository } from "./adapters/outbound/drizzle/drizzle-profile.repository.js";
import { createJoseArTokenRepository } from "./adapters/outbound/jose/jose-ar-token.repository.js";
import { createOneMailEmailRepository } from "./adapters/outbound/one-mail/one-mail-email.repository.js";
import { createRedisHealthCheckRepository } from "./adapters/outbound/redis/redis-health-check.repository.js";
import { createRedisSessionRepository } from "./adapters/outbound/redis/redis-session.repository.js";
import { createIoCoreTracingRepository } from "./adapters/outbound/tracing/io-core-tracing.repository.js";
import { makeAcsUseCase } from "./application/use-cases/auth/acs.use-case.js";
import { makeAuthorizeUseCase } from "./application/use-cases/auth/authorize.use-case.js";
import { makeLogoutUseCase } from "./application/use-cases/auth/logout.use-case.js";
import { makeAdminCompleteOnboardingUseCase } from "./application/use-cases/department/admin-complete-onboarding.use-case.js";
import { makeAdminGetContractSignedUseCase } from "./application/use-cases/department/admin-get-contract-signed.use-case.js";
import { makeAdminGetOnboardingUseCase } from "./application/use-cases/department/admin-get-onboarding.use-case.js";
import { makeAdminListPendingOnboardingsUseCase } from "./application/use-cases/department/admin-list-pending-onboardings.use-case.js";
import { makeAdminRejectOnboardingUseCase } from "./application/use-cases/department/admin-reject-onboarding.use-case.js";
import { makeAdminRevokeOperatorUseCase } from "./application/use-cases/department/admin-revoke-operator.use-case.js";
import { makeInfoReadinessUseCase } from "./application/use-cases/health/info-readiness.use-case.js";
import { makeInfoStartupUseCase } from "./application/use-cases/health/info-startup.use-case.js";
import { makeAdminApproveOpportunityUseCase } from "./application/use-cases/opportunities/admin-approve-opportunity.use-case.js";
import { makeAdminCancelScheduledSuspensionUseCase } from "./application/use-cases/opportunities/admin-cancel-scheduled-suspension.use-case.js";
import { makeAdminGetOpportunityUseCase } from "./application/use-cases/opportunities/admin-get-opportunity.use-case.js";
import { makeAdminListOpportunitiesUseCase } from "./application/use-cases/opportunities/admin-list-opportunities.use-case.js";
import { makeAdminRejectOpportunityRepublishUseCase } from "./application/use-cases/opportunities/admin-reject-opportunity-republish.use-case.js";
import { makeAdminRepublishOpportunityUseCase } from "./application/use-cases/opportunities/admin-republish-opportunity.use-case.js";
import { makeAdminRequestOpportunityChangesUseCase } from "./application/use-cases/opportunities/admin-request-opportunity-changes.use-case.js";
import { makeAdminSuspendOpportunityUseCase } from "./application/use-cases/opportunities/admin-suspend-opportunity.use-case.js";
import { makeOperatorCancelScheduledSuspensionUseCase } from "./application/use-cases/opportunities/operator-cancel-scheduled-suspension.use-case.js";
import { makeOperatorCreateOpportunityUseCase } from "./application/use-cases/opportunities/operator-create-opportunity.use-case.js";
import { makeOperatorDeleteOpportunityUseCase } from "./application/use-cases/opportunities/operator-delete-opportunity.use-case.js";
import { makeOperatorGetOpportunityUseCase } from "./application/use-cases/opportunities/operator-get-opportunity.use-case.js";
import { makeOperatorListOpportunitiesUseCase } from "./application/use-cases/opportunities/operator-list-opportunities.use-case.js";
import { makeOperatorListOpportunityCategoriesUseCase } from "./application/use-cases/opportunities/operator-list-opportunity-categories.use-case.js";
import { makeOperatorPublishOpportunityUseCase } from "./application/use-cases/opportunities/operator-publish-opportunity.use-case.js";
import { makeOperatorRepublishOpportunityUseCase } from "./application/use-cases/opportunities/operator-republish-opportunity.use-case.js";
import { makeOperatorRequestOpportunityRepublishUseCase } from "./application/use-cases/opportunities/operator-request-opportunity-republish.use-case.js";
import { makeOperatorRequestOpportunityTestUseCase } from "./application/use-cases/opportunities/operator-request-opportunity-test.use-case.js";
import { makeOperatorSuspendOpportunityUseCase } from "./application/use-cases/opportunities/operator-suspend-opportunity.use-case.js";
import { makeOperatorUpdateOpportunityUseCase } from "./application/use-cases/opportunities/operator-update-opportunity.use-case.js";
import { makeOperatorCreatePlaceUseCase } from "./application/use-cases/places/operator-create-place.use-case.js";
import { makeOperatorDeletePlaceUseCase } from "./application/use-cases/places/operator-delete-place.use-case.js";
import { makeOperatorGetPlaceUseCase } from "./application/use-cases/places/operator-get-place.use-case.js";
import { makeOperatorListPlacesUseCase } from "./application/use-cases/places/operator-list-places.use-case.js";
import { makeOperatorCreateProfileUseCase } from "./application/use-cases/profile/operator-create-profile.use-case.js";
import { makeOperatorGetProfileUseCase } from "./application/use-cases/profile/operator-get-profile.use-case.js";
import { makeOperatorUpdateProfileUseCase } from "./application/use-cases/profile/operator-update-profile.use-case.js";
import { createSessionContextPreHandler } from "./async-local-storage-session-context.js";
import { parseConfig } from "./config.js";
import { jobsScheduler } from "./jobs-scheduler.js";
import {
  createAdminContactsRouter,
  createArRouter,
  createDbRouter,
} from "./routed-clients.js";

const config = parseConfig();

const dbRouter = createDbRouter(config);
const arClientRouter = createArRouter(config);
const dbClient = dbRouter.getInstance();
const arClient = arClientRouter.getInstance();
const oneMailClient = createOneMailClient({
  apiKey: config.ONE_MAIL_API_KEY,
  baseUrl: config.ONE_MAIL_BASE_URL,
  onEmailError: (event) => {
    emitCustomEvent("email.failed", {
      caller: "OneMailClient",
      data: { event },
    })("OneMailClient");
  },
  onEmailSent: (event) => {
    emitCustomEvent("email.sent", {
      caller: "OneMailClient",
      data: { event },
    })("OneMailClient");
  },
});

const redisClient = await createResilientRedisClient({
  endpoint: config.REDIS_ENDPOINT,
  entraId: config.AZURE_CLIENT_ID
    ? { clientId: config.AZURE_CLIENT_ID }
    : undefined,
  onError: (error) => {
    emitCustomEvent("redis.connection.error", {
      caller: "RedisClient",
      data: { message: error instanceof Error ? error.message : String(error) },
    })("RedisClient");
  },
  tls: config.REDIS_TLS,
});

const dbHealthCheckRepository = createDrizzleHealthCheckRepository(dbClient);
const redisHealthCheckRepository =
  createRedisHealthCheckRepository(redisClient);
const sessionRepository = createRedisSessionRepository(redisClient);
const operatorRepository = createDrizzleOperatorRepository(dbClient);
const opportunityCategoryRepository =
  createDrizzleOpportunityCategoryRepository(dbClient);
const opportunityRepository = createDrizzleOpportunityRepository(dbClient);
const materializedViewRepository =
  createDrizzleMaterializedViewRepository(dbClient);
const placeRepository = createDrizzlePlaceRepository(dbClient);
const profileRepository = createDrizzleProfileRepository(dbClient);
const profileAssetsRepository = createAzureProfileAssetsRepository({
  imagesRepository: createBlobRepository({
    clientId: config.AZURE_CLIENT_ID,
    connectionString: config.ASSETS_STORAGE_CONNECTION_STRING,
    containerName: config.ASSETS_STORAGE_CONTAINER_IMAGES,
    endpoint: config.ASSETS_STORAGE_BLOB_ENDPOINT,
  }),
  logosRepository: createBlobRepository({
    clientId: config.AZURE_CLIENT_ID,
    connectionString: config.ASSETS_STORAGE_CONNECTION_STRING,
    containerName: config.ASSETS_STORAGE_CONTAINER_LOGOS,
    endpoint: config.ASSETS_STORAGE_BLOB_ENDPOINT,
  }),
});
const arTokenRepository = createJoseArTokenRepository(config.SELFCARE_ISSUERS);
const arOnboardingRepository = createArOnboardingRepository(arClient);
const emailRepository = createOneMailEmailRepository(
  oneMailClient.emailClient,
  { fromAddress: config.EMAIL_FROM_ADDRESS },
);
const tracingRepository = createIoCoreTracingRepository();

const infoReadinessUseCase = makeInfoReadinessUseCase({
  persistenceHealthCheckRepository: dbHealthCheckRepository,
  sessionStoreHealthCheckRepository: redisHealthCheckRepository,
});

// jobs scheduler
const emailLinks = {
  runbookUrl: config.RUNBOOK_URL,
  selfcareUrl: config.SELFCARE_URL,
  supportUrl: config.SUPPORT_URL,
};
const mailingConfig = {
  adminContacts: createAdminContactsRouter(config).getInstance(),
  emailLinks,
};
const scheduler = jobsScheduler(config, {
  emailLinks,
  emailRepository,
  infoReadinessUseCase,
  tracingRepository,
});

// web application instance
const app = Fastify();

// Register telemetry plugin to auto-track every endpoint result and exception.
await app.register(tracingPlugin);

await app.register(multipart);

// Inbound adapters — public routes
mountInfoStartupHandler(app, makeInfoStartupUseCase);
mountInfoReadinessHandler(app, infoReadinessUseCase);
mountAcsHandler(
  app,
  makeAcsUseCase(
    arTokenRepository,
    sessionRepository,
    operatorRepository,
    tracingRepository,
    config,
  ),
);
mountAuthorizeHandler(app, makeAuthorizeUseCase(sessionRepository));

// Authenticated routes scope
const authPreHandler = createAuthenticationPreHandler(
  sessionRepository.getSession,
);

// eslint-disable-next-line max-lines-per-function
app.register(async (app) => {
  app.addHook("preHandler", authPreHandler);

  // Populate per-request session context in ALS for cross-cutting concerns
  app.addHook(
    "preHandler",
    createSessionContextPreHandler((req) =>
      getSessionFromRequest(req, SessionSchema),
    ),
  );

  // Mount authenticated route handlers here
  mountLogoutHandler(app, makeLogoutUseCase(sessionRepository));
  mountOperatorGetProfileHandler(
    app,
    makeOperatorGetProfileUseCase(profileRepository),
  );
  mountOperatorCreateProfileHandler(
    app,
    makeOperatorCreateProfileUseCase(
      profileRepository,
      profileAssetsRepository,
    ),
  );
  mountOperatorUpdateProfileHandler(
    app,
    makeOperatorUpdateProfileUseCase(
      profileRepository,
      profileAssetsRepository,
      materializedViewRepository,
    ),
  );
  mountOperatorListPlacesHandler(
    app,
    makeOperatorListPlacesUseCase(placeRepository),
  );
  mountOperatorCreatePlaceHandler(
    app,
    makeOperatorCreatePlaceUseCase(placeRepository),
  );
  mountOperatorGetPlaceHandler(
    app,
    makeOperatorGetPlaceUseCase(placeRepository),
  );
  mountOperatorDeletePlaceHandler(
    app,
    makeOperatorDeletePlaceUseCase(
      placeRepository,
      materializedViewRepository,
      opportunityRepository,
    ),
  );
  mountOperatorCreateOpportunityHandler(
    app,
    makeOperatorCreateOpportunityUseCase({
      operatorRepository,
      opportunityCategoryRepository,
      opportunityRepository,
      placeRepository,
    }),
  );
  mountOperatorUpdateOpportunityHandler(
    app,
    makeOperatorUpdateOpportunityUseCase({
      materializedViewRepository,
      operatorRepository,
      opportunityCategoryRepository,
      opportunityRepository,
      placeRepository,
    }),
  );
  mountOperatorGetOpportunityHandler(
    app,
    makeOperatorGetOpportunityUseCase(opportunityRepository),
  );
  mountAdminListOpportunitiesHandler(
    app,
    makeAdminListOpportunitiesUseCase(opportunityRepository),
  );
  mountOperatorListOpportunitiesHandler(
    app,
    makeOperatorListOpportunitiesUseCase(opportunityRepository),
  );
  mountOperatorListOpportunityCategoriesHandler(
    app,
    makeOperatorListOpportunityCategoriesUseCase(opportunityCategoryRepository),
  );
  mountOperatorRequestOpportunityTestHandler(
    app,
    makeOperatorRequestOpportunityTestUseCase(
      opportunityRepository,
      profileRepository,
      mailingConfig,
    ),
  );
  mountOperatorPublishOpportunityHandler(
    app,
    makeOperatorPublishOpportunityUseCase(
      opportunityRepository,
      materializedViewRepository,
      profileRepository,
    ),
  );
  mountOperatorDeleteOpportunityHandler(
    app,
    makeOperatorDeleteOpportunityUseCase(
      opportunityRepository,
      profileRepository,
      mailingConfig,
    ),
  );
  mountOperatorSuspendOpportunityHandler(
    app,
    makeOperatorSuspendOpportunityUseCase(
      opportunityRepository,
      materializedViewRepository,
      profileRepository,
      mailingConfig,
    ),
  );
  mountOperatorCancelScheduledSuspensionHandler(
    app,
    makeOperatorCancelScheduledSuspensionUseCase(
      opportunityRepository,
      profileRepository,
      mailingConfig,
    ),
  );
  mountAdminListPendingOnboardingsHandler(
    app,
    makeAdminListPendingOnboardingsUseCase(
      arOnboardingRepository,
      opportunityRepository,
      config.CED_PRODUCT_ID,
    ),
  );
  mountAdminCompleteOnboardingHandler(
    app,
    makeAdminCompleteOnboardingUseCase(arOnboardingRepository),
  );
  mountAdminRevokeOperatorHandler(
    app,
    makeAdminRevokeOperatorUseCase({
      arOnboardingRepository,
      materializedViewRepository,
      operatorRepository,
      sessionRepository,
    }),
  );
  mountAdminGetContractSignedHandler(
    app,
    makeAdminGetContractSignedUseCase(arOnboardingRepository),
  );
  mountAdminGetOnboardingHandler(
    app,
    makeAdminGetOnboardingUseCase(arOnboardingRepository),
  );
  mountAdminRejectOnboardingHandler(
    app,
    makeAdminRejectOnboardingUseCase(arOnboardingRepository),
  );
  mountAdminGetOpportunityHandler(
    app,
    makeAdminGetOpportunityUseCase(opportunityRepository),
  );
  mountAdminApproveOpportunityHandler(
    app,
    makeAdminApproveOpportunityUseCase(
      opportunityRepository,
      materializedViewRepository,
      profileRepository,
      emailLinks,
    ),
  );
  mountAdminRequestOpportunityChangesHandler(
    app,
    makeAdminRequestOpportunityChangesUseCase(
      opportunityRepository,
      profileRepository,
      emailLinks,
    ),
  );
  mountAdminSuspendOpportunityHandler(
    app,
    makeAdminSuspendOpportunityUseCase(
      opportunityRepository,
      materializedViewRepository,
      profileRepository,
      emailLinks,
    ),
  );
  mountAdminRejectOpportunityRepublishHandler(
    app,
    makeAdminRejectOpportunityRepublishUseCase(
      opportunityRepository,
      profileRepository,
      emailLinks,
    ),
  );
  mountAdminRepublishOpportunityHandler(
    app,
    makeAdminRepublishOpportunityUseCase(
      opportunityRepository,
      materializedViewRepository,
      profileRepository,
      emailLinks,
    ),
  );
  mountOperatorRequestOpportunityRepublishHandler(
    app,
    makeOperatorRequestOpportunityRepublishUseCase(
      opportunityRepository,
      profileRepository,
      mailingConfig,
    ),
  );
  mountOperatorRepublishOpportunityHandler(
    app,
    makeOperatorRepublishOpportunityUseCase(
      opportunityRepository,
      materializedViewRepository,
      profileRepository,
      mailingConfig,
    ),
  );
  mountAdminCancelScheduledSuspensionHandler(
    app,
    makeAdminCancelScheduledSuspensionUseCase(
      opportunityRepository,
      profileRepository,
      emailLinks,
    ),
  );
});

app.addHook("onClose", async () => {
  await scheduler.stop();
  await redisClient.closeConnection();
  await Promise.all(
    dbRouter.instances.map((instance) => instance.closeConnection()),
  );
});

await app.listen({ host: config.HOST, port: config.PORT });

console.log(`Server listening on http://${config.HOST}:${config.PORT}`);

let shuttingDown = false;
const shutdown = async (signal: string): Promise<void> => {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;
  console.log(`Received ${signal}, shutting down`);
  // Stays under the Container Apps termination grace period.
  setTimeout(
    () => process.exit(1),
    (config.SCHEDULER_STOP_TIMEOUT_SECONDS + 3) * 1000,
  ).unref();
  try {
    await app.close();
    process.exit(0);
  } catch (error) {
    console.error("Graceful shutdown failed", error);
    process.exit(1);
  }
};
process.once("SIGTERM", () => void shutdown("SIGTERM"));
process.once("SIGINT", () => void shutdown("SIGINT"));

// Takes job ownership only once this revision is serving and ready, so a
// revision that fails to boot never takes the jobs from the working one.
await scheduler.start();
