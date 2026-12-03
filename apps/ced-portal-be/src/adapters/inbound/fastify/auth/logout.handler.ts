import type { FastifyInstance } from "fastify";

import {
  createHttpHandler,
  createHttpRequestValidator,
} from "@pagopa/io-core-adapter-fastify";
import { z as zod } from "zod";

import type { LogoutUseCase } from "../../../../application/use-cases/auth/logout.use-case.js";

const logoutSchema = zod
  .object({
    headers: zod.object({
      authorization: zod
        .string()
        .regex(/^Bearer\s+.+$/i)
        .transform((value) => value.replace(/^Bearer\s+/i, "")),
    }),
  })
  .transform(({ headers }) => ({
    sessionToken: headers.authorization,
  }));

export const mountLogoutHandler = (
  fastify: FastifyInstance,
  useCase: LogoutUseCase,
) => {
  fastify.post(
    "/api/logout",
    createHttpHandler(useCase, createHttpRequestValidator(logoutSchema), {
      successCode: 204,
    }),
  );
};
