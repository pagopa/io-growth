import type { FastifyInstance } from "fastify";

import {
  createHttpHandler,
  createHttpRequestValidator,
  createHttpResponseFormatter,
  withSession,
} from "@pagopa/io-core-adapter-fastify";
import { z } from "zod";

import type { DismissSurveyBannerUseCase } from "../../../../application/use-cases/survey-banner/dismiss-survey-banner.use-case.js";
import type { GetSurveyBannerDismissalUseCase } from "../../../../application/use-cases/survey-banner/get-survey-banner-dismissal.use-case.js";

import { CitizenSessionSchema } from "../auth/session.js";
import {
  DismissSurveyBannerResponse,
  GetSurveyBannerDismissalResponse,
} from "../contracts/survey-banner/survey-banner.js";

const requestSchema = z.object({
  body: z.object({}).optional(),
});

const getDismissalValidator = withSession(
  CitizenSessionSchema,
  createHttpRequestValidator(requestSchema),
  (session) => ({ fiscalCode: session.fiscalCode }),
);

const dismissValidator = withSession(
  CitizenSessionSchema,
  createHttpRequestValidator(requestSchema),
  (session) => ({ fiscalCode: session.fiscalCode }),
);

const getDismissalFormatter = createHttpResponseFormatter(
  GetSurveyBannerDismissalResponse,
);

const dismissFormatter = createHttpResponseFormatter(
  DismissSurveyBannerResponse,
);

export const mountSurveyBannerDismissalHandler = (
  fastify: FastifyInstance,
  getDismissal: GetSurveyBannerDismissalUseCase,
  dismiss: DismissSurveyBannerUseCase,
) => {
  fastify.get(
    "/api/survey-banner/dismissal",
    createHttpHandler(
      async (input) => getDismissal(input),
      getDismissalValidator,
      { successCode: 200 },
      getDismissalFormatter,
    ),
  );

  fastify.patch(
    "/api/survey-banner/dismissal",
    createHttpHandler(
      async (input) => dismiss(input),
      dismissValidator,
      { successCode: 200 },
      dismissFormatter,
    ),
  );
};
