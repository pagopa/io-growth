import type { UseCase } from "@pagopa/io-core-domain";
import type {
  GenericError,
  ValidationError,
} from "@pagopa/io-core-domain/errors";

import { err, ok } from "neverthrow";
import { z } from "zod";

import type { SurveyBannerDismissalRepository } from "../../../domain/ports/outbound/persistence/survey-banner-dismissal.repository.js";

import { isSurveyBannerDismissalActive } from "../../../domain/entities/survey-banner-dismissal.js";
import { validateUseCaseInput } from "../utils/validate-use-case-input.js";

const GetSurveyBannerDismissalInputSchema = z.object({
  fiscalCode: z.string().min(1),
});

export type GetSurveyBannerDismissalInput = z.input<
  typeof GetSurveyBannerDismissalInputSchema
>;

export type GetSurveyBannerDismissalUseCase = UseCase<
  GetSurveyBannerDismissalInput,
  { isDismissed: boolean },
  GenericError | ValidationError
>;

export const makeGetSurveyBannerDismissalUseCase =
  (
    repository: SurveyBannerDismissalRepository,
    now: () => number = Date.now,
  ): GetSurveyBannerDismissalUseCase =>
  async (input) => {
    const validatedInput = await validateUseCaseInput(
      GetSurveyBannerDismissalInputSchema,
      input,
    );
    if (validatedInput.isErr()) return err(validatedInput.error);

    const dismissedAtResult = await repository.getDismissedAt(
      validatedInput.value.fiscalCode,
    );
    if (dismissedAtResult.isErr()) return err(dismissedAtResult.error);

    return ok({
      isDismissed: isSurveyBannerDismissalActive(
        dismissedAtResult.value,
        now(),
      ),
    });
  };
