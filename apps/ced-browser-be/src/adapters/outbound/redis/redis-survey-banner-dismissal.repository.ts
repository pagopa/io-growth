import type { RedisCommands } from "@pagopa/io-core-adapter-redis";
import type { GenericError } from "@pagopa/io-core-domain/errors";
import type { Result } from "neverthrow";

import { get, setEx } from "@pagopa/io-core-adapter-redis";
import { createHmac } from "node:crypto";

import type { SurveyBannerDismissalRepository } from "../../../domain/ports/outbound/persistence/survey-banner-dismissal.repository.js";

import { SURVEY_BANNER_DISMISSAL_DURATION_MS } from "../../../domain/entities/survey-banner-dismissal.js";

const KEY_PREFIX = "browser:survey-banner-dismissal:v1:";
const TTL_SECONDS = Math.ceil(SURVEY_BANNER_DISMISSAL_DURATION_MS / 1000);

const createCitizenKey = (fiscalCode: string, hashSecret: string): string =>
  createHmac("sha256", hashSecret)
    .update(`ced-browser-survey-dismissal:v1:${fiscalCode.toUpperCase()}`)
    .digest("hex");

export const createRedisSurveyBannerDismissalRepository = (
  client: RedisCommands,
  hashSecret: string,
): SurveyBannerDismissalRepository => {
  const keyFor = (fiscalCode: string) =>
    `${KEY_PREFIX}${createCitizenKey(fiscalCode, hashSecret)}`;

  return {
    getDismissedAt: async (
      fiscalCode,
    ): Promise<Result<number | undefined, GenericError>> => {
      const result = await get<number>(client, keyFor(fiscalCode));
      return result.map((value) => value ?? undefined);
    },
    saveDismissedAt: (fiscalCode, dismissedAt) =>
      setEx(client, keyFor(fiscalCode), dismissedAt, TTL_SECONDS),
  };
};
