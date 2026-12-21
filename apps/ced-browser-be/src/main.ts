// Side-effect import: must stay FIRST so tracing instrumentation is installed
// before any instrumented library (Fastify, PostgreSQL, Redis, fetch) loads.
import "./telemetry.js";

import { DefaultAzureCredential } from "@azure/identity";
import { BlobServiceClient } from "@azure/storage-blob";
import {
  createAuthenticationPreHandler,
  getSessionFromRequest,
} from "@pagopa/io-core-adapter-fastify";
import {
  buildFimsConfig,
  createBlobAuditLogger,
  createFimsAuthFlow,
  createLollipopVerifier,
  createOidcClient,
  mountFimsHandlers,
} from "@pagopa/io-core-adapter-fims";
import { createResilientRedisClient } from "@pagopa/io-core-adapter-redis";
import {
  emitCustomEvent,
  tracingPlugin,
} from "@pagopa/io-core-adapter-tracing";
import Fastify from "fastify";

import { CitizenSessionSchema } from "./adapters/inbound/fastify/auth/session.js";
import {
  mountGetOperatorProfileHandler,
  mountGetOpportunityHandler,
  mountGetPlaceDetailHandler,
  mountInfoReadinessHandler,
  mountInfoStartupHandler,
  mountSearchOpportunitiesHandler,
  mountSearchPlacesHandler,
  mountSurveyBannerDismissalHandler,
} from "./adapters/inbound/fastify/index.js";
import { createDrizzleHealthCheckRepository } from "./adapters/outbound/drizzle/drizzle-health-check.repository.js";
import { createDrizzleOpportunityRepository } from "./adapters/outbound/drizzle/drizzle-opportunity.repository.js";
import { createDrizzlePlaceRepository } from "./adapters/outbound/drizzle/drizzle-place.repository.js";
import { createDrizzleProfileRepository } from "./adapters/outbound/drizzle/drizzle-profile.repository.js";
import { createRedisHealthCheckRepository } from "./adapters/outbound/redis/redis-health-check.repository.js";
import { createRedisSessionRepository } from "./adapters/outbound/redis/redis-session.repository.js";
import { createRedisSurveyBannerDismissalRepository } from "./adapters/outbound/redis/redis-survey-banner-dismissal.repository.js";
import { makeGetInfoReadinessUseCase } from "./application/use-cases/health/info-readiness.use-case.js";
import { makeGetInfoStartupUseCase } from "./application/use-cases/health/info-startup.use-case.js";
import { makeGetOpportunityUseCase } from "./application/use-cases/opportunities/get-opportunity.use-case.js";
import { makeSearchOpportunitiesUseCase } from "./application/use-cases/opportunities/search-opportunities.use-case.js";
import { makeGetPlaceDetailUseCase } from "./application/use-cases/places/get-place-detail.use-case.js";
import { makeSearchPlacesUseCase } from "./application/use-cases/places/search-places.use-case.js";
import { makeGetOperatorProfileUseCase } from "./application/use-cases/profiles/get-operator-profile.use-case.js";
import { makeDismissSurveyBannerUseCase } from "./application/use-cases/survey-banner/dismiss-survey-banner.use-case.js";
import { makeGetSurveyBannerDismissalUseCase } from "./application/use-cases/survey-banner/get-survey-banner-dismissal.use-case.js";
import { createSessionContextPreHandler } from "./async-local-storage-session-context.js";
import { parseConfig } from "./config.js";
import { createDbRouter } from "./routed-clients.js";

const config = parseConfig();

const { fimsFlowConfig, oidcConfig } = buildFimsConfig(config);

const dbRouter = createDbRouter(config, fimsFlowConfig.testUsers);
const dbClient = dbRouter.getInstance();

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

const redisHealthCheckRepository =
  createRedisHealthCheckRepository(redisClient);
const sessionStore = createRedisSessionRepository(redisClient);
const surveyBannerDismissalRepository =
  createRedisSurveyBannerDismissalRepository(
    redisClient,
    config.FIMS_CLIENT_SECRET,
  );
const dbHealthCheckRepository = createDrizzleHealthCheckRepository(dbClient);
const placeRepository = createDrizzlePlaceRepository(dbClient);
const opportunityRepository = createDrizzleOpportunityRepository(dbClient);
const profileRepository = createDrizzleProfileRepository(dbClient);

const blobServiceClient = config.AZURE_STORAGE_CONNECTION_STRING
  ? BlobServiceClient.fromConnectionString(
      config.AZURE_STORAGE_CONNECTION_STRING,
    )
  : new BlobServiceClient(
      config.FIMS_AUDIT_BLOB_URI,
      new DefaultAzureCredential(),
    );
const containerClient = blobServiceClient.getContainerClient(
  config.FIMS_AUDIT_CONTAINER,
);
const auditLogger = createBlobAuditLogger(containerClient);
const oidcClient = createOidcClient(oidcConfig);
const lollipopVerifier = createLollipopVerifier();
const fimsAuthFlow = createFimsAuthFlow(
  oidcClient,
  sessionStore,
  auditLogger,
  lollipopVerifier,
  fimsFlowConfig,
);

const app = Fastify({ logger: true });

await app.register(tracingPlugin);

// Inbound adapters — public routes
mountInfoStartupHandler(app, makeGetInfoStartupUseCase);
mountInfoReadinessHandler(
  app,
  makeGetInfoReadinessUseCase({
    persistenceHealthCheckRepository: dbHealthCheckRepository,
    sessionStoreHealthCheckRepository: redisHealthCheckRepository,
  }),
);

mountFimsHandlers(app, fimsAuthFlow);

// Authenticated citizen routes scope
const citizenAuthPreHandler = createAuthenticationPreHandler(
  sessionStore.getSession,
);
app.register(async (citizenApp) => {
  citizenApp.addHook("preHandler", citizenAuthPreHandler);

  citizenApp.addHook(
    "preHandler",
    createSessionContextPreHandler((req) =>
      getSessionFromRequest(req, CitizenSessionSchema),
    ),
  );

  mountSearchPlacesHandler(
    citizenApp,
    makeSearchPlacesUseCase(placeRepository),
  );
  mountGetPlaceDetailHandler(
    citizenApp,
    makeGetPlaceDetailUseCase(placeRepository),
  );
  mountGetOperatorProfileHandler(
    citizenApp,
    makeGetOperatorProfileUseCase(profileRepository),
  );
  mountSearchOpportunitiesHandler(
    citizenApp,
    makeSearchOpportunitiesUseCase(opportunityRepository),
  );
  mountGetOpportunityHandler(
    citizenApp,
    makeGetOpportunityUseCase(opportunityRepository),
  );
  mountSurveyBannerDismissalHandler(
    citizenApp,
    makeGetSurveyBannerDismissalUseCase(surveyBannerDismissalRepository),
    makeDismissSurveyBannerUseCase(surveyBannerDismissalRepository),
  );
});

app.addHook("onClose", async () => {
  await redisClient.closeConnection();
  await Promise.all(
    dbRouter.instances.map((instance) => instance.closeConnection()),
  );
});

await app.listen({ host: config.HOST, port: config.PORT });
