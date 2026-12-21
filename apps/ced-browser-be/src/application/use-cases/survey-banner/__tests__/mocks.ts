import { ok } from "neverthrow";
import { vi } from "vitest";

import type { SurveyBannerDismissalRepository } from "../../../../domain/ports/outbound/persistence/survey-banner-dismissal.repository.js";

export const createMockSurveyBannerDismissalRepository = (
  overrides: Partial<SurveyBannerDismissalRepository> = {},
): SurveyBannerDismissalRepository => ({
  getDismissedAt: vi.fn().mockResolvedValue(ok(undefined)),
  saveDismissedAt: vi.fn().mockResolvedValue(ok(undefined)),
  ...overrides,
});
