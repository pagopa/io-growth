export const SURVEY_BANNER_DISMISSAL_DURATION_MS = 30 * 24 * 60 * 60 * 1000;

export const isSurveyBannerDismissalActive = (
  dismissedAt: number | undefined,
  now: number,
): boolean =>
  dismissedAt !== undefined &&
  Number.isFinite(dismissedAt) &&
  dismissedAt > 0 &&
  dismissedAt <= now &&
  now - dismissedAt < SURVEY_BANNER_DISMISSAL_DURATION_MS;
