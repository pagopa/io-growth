import type { UseCase } from "@pagopa/io-core-domain";
import type { BaseError } from "@pagopa/io-core-domain/errors";

import { ResultAsync } from "neverthrow";
import { z } from "zod";

import type { SessionRepository } from "../../../domain/ports/outbound/persistence/session.repository.js";

import { validateUseCaseInput } from "../utils/validate-use-case-input.js";

const LogoutInputSchema = z.object({
  sessionToken: z.string().min(1),
});

export type LogoutInput = z.infer<typeof LogoutInputSchema>;

export type LogoutUseCase = UseCase<LogoutInput, void, BaseError>;

export const makeLogoutUseCase =
  (sessionRepository: SessionRepository): LogoutUseCase =>
  async (input) =>
    validateUseCaseInput(LogoutInputSchema, input).andThen(
      ({ sessionToken }) =>
        new ResultAsync(sessionRepository.deleteSession(sessionToken)),
    );
