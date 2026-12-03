import { GenericError } from "@pagopa/io-core-domain/errors";
import { err, ok } from "neverthrow";
import { describe, expect, it, vi } from "vitest";

import { makeLogoutUseCase } from "../logout.use-case.js";
import { createMockSessionRepository } from "./mocks.js";

describe("makeLogoutUseCase", () => {
  it("should delete the session for the given token", async () => {
    const sessionRepository = createMockSessionRepository();
    const useCase = makeLogoutUseCase(sessionRepository);

    const result = await useCase({ sessionToken: "token-123" });

    expect(result).toEqual(ok(undefined));
    expect(sessionRepository.deleteSession).toHaveBeenCalledWith("token-123");
  });

  it("should propagate repository errors", async () => {
    const sessionRepository = createMockSessionRepository({
      deleteSession: vi
        .fn()
        .mockResolvedValue(err(new GenericError("Redis DEL failed"))),
    });
    const useCase = makeLogoutUseCase(sessionRepository);

    const result = await useCase({ sessionToken: "token-123" });

    expect(result).toEqual(err(expect.any(GenericError)));
  });

  it("should return a ValidationError for an empty token", async () => {
    const sessionRepository = createMockSessionRepository();
    const useCase = makeLogoutUseCase(sessionRepository);

    const result = await useCase({ sessionToken: "" });

    expect(result).toEqual(
      err(expect.objectContaining({ kind: "ValidationError" })),
    );
    expect(sessionRepository.deleteSession).not.toHaveBeenCalled();
  });
});
