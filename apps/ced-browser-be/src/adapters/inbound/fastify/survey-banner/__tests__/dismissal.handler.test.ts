import { createAuthenticationPreHandler } from "@pagopa/io-core-adapter-fastify";
import Fastify from "fastify";
import { ok } from "neverthrow";
import { describe, expect, it, vi } from "vitest";

import type { SurveyBannerDismissalRepository } from "../../../../../domain/ports/outbound/persistence/survey-banner-dismissal.repository.js";

import { makeDismissSurveyBannerUseCase } from "../../../../../application/use-cases/survey-banner/dismiss-survey-banner.use-case.js";
import { makeGetSurveyBannerDismissalUseCase } from "../../../../../application/use-cases/survey-banner/get-survey-banner-dismissal.use-case.js";
import { mountSurveyBannerDismissalHandler } from "../dismissal.handler.js";

describe("mountSurveyBannerDismissalHandler", () => {
  it("persists a dismissal across authenticated sessions", async () => {
    const dismissalByFiscalCode = new Map<string, number>();
    const repository: SurveyBannerDismissalRepository = {
      getDismissedAt: vi.fn(async (fiscalCode) =>
        ok(dismissalByFiscalCode.get(fiscalCode)),
      ),
      saveDismissedAt: vi.fn(async (fiscalCode, dismissedAt) => {
        dismissalByFiscalCode.set(fiscalCode, dismissedAt);
        return ok(undefined);
      }),
    };
    const app = Fastify();
    app.addHook(
      "preHandler",
      createAuthenticationPreHandler(
        vi.fn().mockResolvedValue(
          ok({
            familyName: "Bianchi",
            fiscalCode: "BNCLCU00A01H501X",
            givenName: "Luca",
          }),
        ),
      ),
    );
    mountSurveyBannerDismissalHandler(
      app,
      makeGetSurveyBannerDismissalUseCase(repository),
      makeDismissSurveyBannerUseCase(repository),
    );

    const initialResponse = await app.inject({
      headers: { authorization: "Bearer token-1" },
      method: "GET",
      url: "/api/survey-banner/dismissal",
    });
    const dismissResponse = await app.inject({
      headers: { authorization: "Bearer token-1" },
      method: "PATCH",
      url: "/api/survey-banner/dismissal",
    });
    const reopenedResponse = await app.inject({
      headers: { authorization: "Bearer token-2" },
      method: "GET",
      url: "/api/survey-banner/dismissal",
    });

    expect(initialResponse.statusCode).toBe(200);
    expect(initialResponse.json()).toEqual({ isDismissed: false });
    expect(dismissResponse.statusCode).toBe(200);
    expect(dismissResponse.json()).toEqual({ isDismissed: true });
    expect(reopenedResponse.statusCode).toBe(200);
    expect(reopenedResponse.json()).toEqual({ isDismissed: true });
    await app.close();
  });
});
