import { err } from "neverthrow";

import type {
  StepInfo,
  SupportRecord,
} from "../../../domain/entities/support-record.js";
import type { CardApplicationUpstreamError } from "../../../domain/errors/card-application-upstream.error.js";
import type { SupportRecordRepository } from "../../../domain/ports/outbound/persistence/support-record.repository.js";

export const recordUpstreamFailure = async (
  repository: SupportRecordRepository,
  intent: SupportRecord,
  step: keyof SupportRecord["steps"],
  pendingStep: StepInfo,
  error: CardApplicationUpstreamError,
) => {
  // An HTTP 500 does not tell us whether INPS applied the change.
  const saved = await repository.save({
    ...intent,
    steps: {
      ...intent.steps,
      [step]: { ...pendingStep, lastErrorCode: error.code },
    },
    updatedAt: new Date().toISOString(),
  });
  if (saved.isErr()) error.cause = saved.error;
  return err(error);
};
