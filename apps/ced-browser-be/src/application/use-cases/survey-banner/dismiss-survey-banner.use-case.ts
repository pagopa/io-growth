import type { UseCase } from "@pagopa/io-core-domain";
import type {
  GenericError,
  ValidationError,
} from "@pagopa/io-core-domain/errors";

import { err } from "neverthrow";
import { z } from "zod";

import type { SurveyBannerDismissalRepository } from "../../../domain/ports/outbound/persistence/survey-banner-dismissal.repository.js";

import { validateUseCaseInput } from "../utils/validate-use-case-input.js";

const DismissSurveyBannerInputSchema = z.object({
  fiscalCode: z.string().min(1),
});

export type DismissSurveyBannerInput = z.input<
  typeof DismissSurveyBannerInputSchema
>;

export type DismissSurveyBannerUseCase = UseCase<
  DismissSurveyBannerInput,
  { isDismissed: boolean },
  GenericError | ValidationError
>;

export const makeDismissSurveyBannerUseCase =
  (
    repository: SurveyBannerDismissalRepository,
    now: () => number = Date.now,
  ): DismissSurveyBannerUseCase =>
  async (input) => {
    const validatedInput = await validateUseCaseInput(
      DismissSurveyBannerInputSchema,
      input,
    );
    if (validatedInput.isErr()) return err(validatedInput.error);

    const result = await repository.saveDismissedAt(
      validatedInput.value.fiscalCode,
      now(),
    );
    if (result.isErr()) return err(result.error);

    return result.map(() => ({ isDismissed: true }));
  };
