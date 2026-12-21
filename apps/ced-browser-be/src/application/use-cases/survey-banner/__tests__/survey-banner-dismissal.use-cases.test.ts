import { GenericError } from "@pagopa/io-core-domain/errors";
import { err, ok } from "neverthrow";
import { describe, expect, it, vi } from "vitest";

import { SURVEY_BANNER_DISMISSAL_DURATION_MS } from "../../../../domain/entities/survey-banner-dismissal.js";
import { makeDismissSurveyBannerUseCase } from "../dismiss-survey-banner.use-case.js";
import { makeGetSurveyBannerDismissalUseCase } from "../get-survey-banner-dismissal.use-case.js";
import { createMockSurveyBannerDismissalRepository } from "./mocks.js";

const fiscalCode = "BNCLCU00A01H501X";
const now = 1_800_000_000_000;

describe("survey banner dismissal use cases", () => {
  it("reports an active dismissal as hidden", async () => {
    const repository = createMockSurveyBannerDismissalRepository({
      getDismissedAt: vi
        .fn()
        .mockResolvedValue(ok(now - SURVEY_BANNER_DISMISSAL_DURATION_MS + 1)),
    });

    const result = await makeGetSurveyBannerDismissalUseCase(
      repository,
      () => now,
    )({ fiscalCode });

    expect(result).toEqual(ok({ isDismissed: true }));
  });

  it("shows the banner at the 30-day boundary", async () => {
    const repository = createMockSurveyBannerDismissalRepository({
      getDismissedAt: vi
        .fn()
        .mockResolvedValue(ok(now - SURVEY_BANNER_DISMISSAL_DURATION_MS)),
    });

    const result = await makeGetSurveyBannerDismissalUseCase(
      repository,
      () => now,
    )({ fiscalCode });

    expect(result).toEqual(ok({ isDismissed: false }));
  });

  it("does not treat a future timestamp as an active dismissal", async () => {
    const repository = createMockSurveyBannerDismissalRepository({
      getDismissedAt: vi.fn().mockResolvedValue(ok(now + 1)),
    });

    const result = await makeGetSurveyBannerDismissalUseCase(
      repository,
      () => now,
    )({ fiscalCode });

    expect(result).toEqual(ok({ isDismissed: false }));
  });

  it("saves the server timestamp when dismissing", async () => {
    const repository = createMockSurveyBannerDismissalRepository();

    const result = await makeDismissSurveyBannerUseCase(
      repository,
      () => now,
    )({ fiscalCode });

    expect(result).toEqual(ok({ isDismissed: true }));
    expect(repository.saveDismissedAt).toHaveBeenCalledWith(fiscalCode, now);
  });

  it("propagates repository failures", async () => {
    const repositoryError = new GenericError("Redis unavailable");
    const repository = createMockSurveyBannerDismissalRepository({
      getDismissedAt: vi.fn().mockResolvedValue(err(repositoryError)),
    });

    const result = await makeGetSurveyBannerDismissalUseCase(
      repository,
      () => now,
    )({ fiscalCode });

    expect(result).toEqual(err(repositoryError));
  });
});
