import {
  GenericError,
  ServiceUnavailableError,
  ValidationError,
} from "@pagopa/io-core-domain/errors";
import { err, ok } from "neverthrow";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CardApplicationUpstreamError } from "../../../../domain/errors/card-application-upstream.error.js";
import { createMockCardApplicationRepository } from "../../__tests__/mocks.js";
import { makeConfirmApplicationUseCase } from "../confirm-application.use-case.js";
import {
  baseSupportRecord,
  createMockSupportRecordRepository,
  mockConfirmApplicationInput,
} from "./mocks.js";

describe("makeConfirmApplicationUseCase — INPS and persistence outcomes", () => {
  let supportRecordRepository: ReturnType<
    typeof createMockSupportRecordRepository
  >;
  let cardApplicationRepository: ReturnType<
    typeof createMockCardApplicationRepository
  >;

  beforeEach(() => {
    supportRecordRepository = createMockSupportRecordRepository({
      getByCodiceFiscale: vi.fn().mockResolvedValue(ok(baseSupportRecord())),
    });
    cardApplicationRepository = createMockCardApplicationRepository();
  });

  const useCase = () =>
    makeConfirmApplicationUseCase(
      supportRecordRepository,
      cardApplicationRepository,
    );

  describe("INPS outcomes", () => {
    it("invalidates a previous reconciliation snapshot after INPS acquires the application", async () => {
      vi.mocked(supportRecordRepository.getByCodiceFiscale).mockResolvedValue(
        ok(
          baseSupportRecord({
            lastReconciliation: {
              at: "2026-01-01T00:00:00.000Z",
              esitoCheck: 30,
            },
          }),
        ),
      );
      vi.mocked(cardApplicationRepository.confirmApplication).mockResolvedValue(
        ok({ numDomus: "DOMUS-999" }),
      );

      await useCase()(mockConfirmApplicationInput);

      expect(supportRecordRepository.save).toHaveBeenNthCalledWith(
        2,
        expect.objectContaining({
          lastReconciliation: null,
          state: "ACQUIRED",
        }),
      );
    });

    it("marks the step FAILED and surfaces the 400 when INPS rejects the confirmation", async () => {
      vi.mocked(cardApplicationRepository.confirmApplication).mockResolvedValue(
        err(new ValidationError("confirmation rejected")),
      );

      const result = await useCase()(mockConfirmApplicationInput);

      expect(result).toEqual(err(expect.any(ValidationError)));
      // Write 1 (intent) + best-effort FAILED write.
      expect(supportRecordRepository.save).toHaveBeenCalledTimes(2);
      expect(supportRecordRepository.save).toHaveBeenNthCalledWith(
        2,
        expect.objectContaining({
          pendingStep: null,
          steps: expect.objectContaining({
            confirm: expect.objectContaining({ status: "FAILED" }),
          }),
        }),
      );
    });

    it("leaves the step PENDING and returns a GenericError on an INPS system error", async () => {
      vi.mocked(cardApplicationRepository.confirmApplication).mockResolvedValue(
        err(new GenericError("INPS unavailable")),
      );

      const result = await useCase()(mockConfirmApplicationInput);

      expect(result).toEqual(err(expect.any(GenericError)));
      // Only Write 1 (intent) — no outcome write, so the step stays PENDING.
      expect(supportRecordRepository.save).toHaveBeenCalledTimes(1);
    });

    it.each(["succeeds", "fails"])(
      "preserves the pending confirmation and returns the managed INPS 500 when recording it %s",
      async (outcome) => {
        const upstreamError = new CardApplicationUpstreamError();
        const saveError = new ServiceUnavailableError("Cosmos write failed");
        const confirm = vi.mocked(cardApplicationRepository.confirmApplication);
        confirm.mockResolvedValue(err(upstreamError));
        const save = vi.mocked(supportRecordRepository.save);
        save.mockImplementationOnce((record) =>
          Promise.resolve(ok({ ...record, _etag: "intent-etag" })),
        );
        if (outcome === "fails") save.mockResolvedValueOnce(err(saveError));

        const result = await useCase()(mockConfirmApplicationInput);
        const intent = save.mock.calls[0]?.[0];
        const step = intent?.steps.confirm;

        expect(result).toEqual(err(upstreamError));
        expect(upstreamError.cause).toBe(
          outcome === "fails" ? saveError : undefined,
        );
        expect(step?.inpsIdempotencyKey).toEqual(expect.any(String));
        expect(confirm).toHaveBeenCalledWith(expect.anything(), {
          idempotencyKey: step?.inpsIdempotencyKey,
        });
        expect(save).toHaveBeenCalledTimes(2);
        expect(save).toHaveBeenNthCalledWith(2, {
          ...intent,
          _etag: "intent-etag",
          pendingStep: "CONFIRM",
          steps: {
            ...intent?.steps,
            confirm: { ...step, lastErrorCode: "500", status: "PENDING" },
          },
          updatedAt: expect.any(String),
        });
      },
    );
  });

  describe("persistence failures", () => {
    it("propagates a ServiceUnavailableError when reading the support record fails", async () => {
      vi.mocked(supportRecordRepository.getByCodiceFiscale).mockResolvedValue(
        err(new ServiceUnavailableError("Cosmos read failed")),
      );

      const result = await useCase()(mockConfirmApplicationInput);

      expect(result).toEqual(err(expect.any(ServiceUnavailableError)));
      expect(
        cardApplicationRepository.confirmApplication,
      ).not.toHaveBeenCalled();
    });

    it("propagates a ServiceUnavailableError when Write 1 fails", async () => {
      vi.mocked(supportRecordRepository.save).mockResolvedValueOnce(
        err(new ServiceUnavailableError("Cosmos write failed")),
      );

      const result = await useCase()(mockConfirmApplicationInput);

      expect(result).toEqual(err(expect.any(ServiceUnavailableError)));
      expect(
        cardApplicationRepository.confirmApplication,
      ).not.toHaveBeenCalled();
    });

    it("returns a GenericError when Write 2 fails after INPS already succeeded", async () => {
      vi.mocked(cardApplicationRepository.confirmApplication).mockResolvedValue(
        ok({ numDomus: "DOMUS-999" }),
      );
      vi.mocked(supportRecordRepository.save)
        .mockImplementationOnce((record) => Promise.resolve(ok(record)))
        .mockResolvedValueOnce(
          err(new ServiceUnavailableError("Cosmos write failed")),
        );

      const result = await useCase()(mockConfirmApplicationInput);

      expect(result).toEqual(err(expect.any(GenericError)));
    });
  });
});
