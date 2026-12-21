import type { GenericError } from "@pagopa/io-core-domain/errors";
import type { Result } from "neverthrow";

export interface SurveyBannerDismissalRepository {
  readonly getDismissedAt: (
    fiscalCode: string,
  ) => Promise<Result<number | undefined, GenericError>>;
  readonly saveDismissedAt: (
    fiscalCode: string,
    dismissedAt: number,
  ) => Promise<Result<void, GenericError>>;
}
