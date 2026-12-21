import type { RedisCommands } from "@pagopa/io-core-adapter-redis";

import { ok } from "neverthrow";
import { describe, expect, it, vi } from "vitest";

import { SURVEY_BANNER_DISMISSAL_DURATION_MS } from "../../../../domain/entities/survey-banner-dismissal.js";
import { createRedisSurveyBannerDismissalRepository } from "../redis-survey-banner-dismissal.repository.js";

const makeRedisClient = (getValue: null | string = null) => {
  const getCalls: string[] = [];
  const setExCalls: [string, number, string][] = [];
  const get = vi.fn(async (key: string) => {
    getCalls.push(key);
    return getValue;
  });
  const setEx = vi.fn(async (key: string, ttl: number, value: string) => {
    setExCalls.push([key, ttl, value]);
    return "OK";
  });
  const client = {
    del: vi.fn(async () => 0),
    get,
    ping: vi.fn(async () => "PONG"),
    set: vi.fn(async () => "OK"),
    setEx,
  } satisfies RedisCommands;

  return { client, get, getCalls, setEx, setExCalls };
};

describe("createRedisSurveyBannerDismissalRepository", () => {
  it("stores dismissal time for 30 days under a pseudonymous citizen key", async () => {
    const { client, setExCalls } = makeRedisClient();
    const repository = createRedisSurveyBannerDismissalRepository(
      client,
      "server-secret",
    );
    const fiscalCode = "BNCLCU00A01H501X";
    const dismissedAt = 1_800_000_000_000;

    const result = await repository.saveDismissedAt(fiscalCode, dismissedAt);

    expect(result.isOk()).toBe(true);
    expect(setExCalls[0]).toEqual([
      expect.stringMatching(
        /^browser:survey-banner-dismissal:v1:[a-f0-9]{64}$/,
      ),
      SURVEY_BANNER_DISMISSAL_DURATION_MS / 1000,
      JSON.stringify(dismissedAt),
    ]);
    expect(setExCalls[0]?.[0]).not.toContain(fiscalCode);
  });

  it("returns the stored timestamp and normalizes fiscal-code casing", async () => {
    const { client, getCalls, setExCalls } = makeRedisClient(
      JSON.stringify(1_800_000_000_000),
    );
    const repository = createRedisSurveyBannerDismissalRepository(
      client,
      "server-secret",
    );

    await repository.saveDismissedAt("BNCLCU00A01H501X", 1_800_000_000_000);
    const result = await repository.getDismissedAt("bnclcu00a01h501x");

    expect(result).toEqual(ok(1_800_000_000_000));
    expect(getCalls[0]).toBe(setExCalls[0]?.[0]);
    expect(getCalls[0]).toMatch(
      /^browser:survey-banner-dismissal:v1:[a-f0-9]{64}$/,
    );
    expect(getCalls[0]).not.toContain("bnclcu00a01h501x");
  });

  it("returns undefined when no dismissal exists", async () => {
    const { client } = makeRedisClient();
    const repository = createRedisSurveyBannerDismissalRepository(
      client,
      "server-secret",
    );

    const result = await repository.getDismissedAt("BNCLCU00A01H501X");

    expect(result.isOk() && result.value).toBeUndefined();
  });
});
