import { err, ok } from "neverthrow";
import { describe, expect, it, vi } from "vitest";

import type { OperatorRepository } from "../../../../domain/ports/outbound/persistence/operator.repository.js";

import { getRequestSession } from "../../../../async-local-storage-session-context.js";
import {
  ONE_TIME_SESSION_ID_TTL_SECONDS,
  SESSION_TTL_SECONDS,
} from "../../../../domain/entities/session.js";
import { createMockTracingRepository } from "../../__tests__/mocks.js";
import {
  createMockSessionRepository,
  makeAcsUseCaseWithFakeVerifier as makeAcsUseCase,
} from "./mocks.js";

const makeToken = (payload: Record<string, unknown>) =>
  Promise.resolve(JSON.stringify(payload));

const validPayload = {
  family_name: "Rossi",
  fiscal_number: "GDNNWA12H81Y874F",
  name: "Mario",
  organization: {
    fiscal_code: "org-vat",
    groups: ["internalGroupId-1"],
    id: "internalID",
    name: "Organization legal name",
    roles: [{ partyRole: "OPERATOR", role: "security" }],
  },
  uid: "uid_12345",
};

const mockOperator = {
  externalId: "internalID",
  id: "01JVMK3N8XQZP5T6G2WYHAB4CH",
  name: "Organization legal name",
  status: "active" as const,
};

const mockConfig = {
  ADMIN_FISCAL_CODES: [] as string[],
  ADMIN_FISCAL_CODES_TEST: [] as string[],
  OPERATORS_FISCAL_CODES_TEST: [] as string[],
};

const createMockOperatorRepository = (
  existing?: undefined | { id: string; name: string },
): OperatorRepository => ({
  create: vi.fn().mockResolvedValue(ok(mockOperator)),
  getByExternalId: vi.fn().mockResolvedValue(ok(existing)),
  getById: vi.fn(),
  revokeById: vi.fn(),
});

describe("makeAcsUseCase", () => {
  it("should retrieve existing operator, create a session and return a redirect URL", async () => {
    const sessionRepository = createMockSessionRepository();
    const operatorRepository = createMockOperatorRepository(mockOperator);
    const useCase = makeAcsUseCase(
      sessionRepository,
      operatorRepository,
      createMockTracingRepository(),
      mockConfig,
    );
    const token = await makeToken(validPayload);

    const result = await useCase({ token });

    expect(result).toEqual(
      ok({ sessionId: expect.stringMatching(/^[a-f0-9]{64}$/) }),
    );

    expect(operatorRepository.getByExternalId).toHaveBeenCalledWith(
      "internalID",
    );
    expect(operatorRepository.create).not.toHaveBeenCalled();

    expect(sessionRepository.createSession).toHaveBeenCalledOnce();
    const [sessionToken, session] = (
      sessionRepository.createSession as ReturnType<typeof vi.fn>
    ).mock.calls[0] as [
      string,
      {
        firstName: string;
        lastName: string;
        operatorId: string;
        operatorName: string;
        referentExternalId: string;
        role: string;
        userType: string;
      },
    ];
    expect(sessionToken).toHaveLength(64);
    expect(sessionToken).toMatch(/^[a-f0-9]{64}$/);
    expect(session).toEqual({
      firstName: "Mario",
      fiscalNumber: validPayload.fiscal_number,
      lastName: "Rossi",
      operatorExternalId: "internalID",
      operatorId: "01JVMK3N8XQZP5T6G2WYHAB4CH",
      operatorName: "Organization legal name",
      referentExternalId: "uid_12345",
      role: "OPERATOR",
      userType: "operator",
    });

    expect(sessionRepository.createOneTimeSessionId).toHaveBeenCalledOnce();
    const [sessionId, boundToken, ttl] = (
      sessionRepository.createOneTimeSessionId as ReturnType<typeof vi.fn>
    ).mock.calls[0] as [string, string, number];
    expect(sessionId).toHaveLength(64);
    expect(sessionId).toMatch(/^[a-f0-9]{64}$/);
    expect(boundToken).toBe(sessionToken);
    expect(ttl).toBe(ONE_TIME_SESSION_ID_TTL_SECONDS);
  });

  it("should create operator when not found, then create session", async () => {
    const sessionRepository = createMockSessionRepository();
    const operatorRepository = createMockOperatorRepository(undefined);
    const tracingRepository = createMockTracingRepository();
    const useCase = makeAcsUseCase(
      sessionRepository,
      operatorRepository,
      tracingRepository,
      mockConfig,
    );
    const token = await makeToken(validPayload);

    const result = await useCase({ token });

    expect(result).toEqual(
      ok(expect.objectContaining({ sessionId: expect.any(String) })),
    );

    expect(tracingRepository.emitEvent).toHaveBeenCalledWith(
      "operator_created",
      {
        caller: "AcsUseCase",
        data: {
          operatorId: mockOperator.id,
          operatorName: mockOperator.name,
        },
      },
    );

    expect(operatorRepository.getByExternalId).toHaveBeenCalledWith(
      "internalID",
    );
    expect(operatorRepository.create).toHaveBeenCalledWith({
      externalId: "internalID",
      fiscalCode: "org-vat",
      id: expect.stringMatching(/^[0-9A-HJKMNP-TV-Z]{26}$/),
      name: "Organization legal name",
      status: "active",
    });

    const [, session] = (
      sessionRepository.createSession as ReturnType<typeof vi.fn>
    ).mock.calls[0] as [string, { operatorId: string; operatorName: string }];
    expect(session.operatorId).toBe("01JVMK3N8XQZP5T6G2WYHAB4CH");
    expect(session.operatorName).toBe("Organization legal name");
  });

  it.each([
    ["missing required claims", { name: "Mario" }],
    ["missing fiscal_number", { ...validPayload, fiscal_number: undefined }],
    ["non-string fiscal_number", { ...validPayload, fiscal_number: 123 }],
  ])("should return a ValidationError for %s", async (_, payload) => {
    const sessionRepository = createMockSessionRepository();
    const operatorRepository = createMockOperatorRepository();
    const useCase = makeAcsUseCase(
      sessionRepository,
      operatorRepository,
      createMockTracingRepository(),
      mockConfig,
    );
    const token = await makeToken(payload);

    const result = await useCase({ token });

    expect(result).toEqual(
      err(expect.objectContaining({ kind: "ValidationError" })),
    );
    expect(sessionRepository.createSession).not.toHaveBeenCalled();
  });
});

describe("makeAcsUseCase — error propagation", () => {
  it("should propagate error when create operator fails", async () => {
    const sessionRepository = createMockSessionRepository();
    const { GenericError } = await import("@pagopa/io-core-domain/errors");
    const operatorRepository = createMockOperatorRepository(undefined);
    (operatorRepository.create as ReturnType<typeof vi.fn>).mockResolvedValue(
      (await import("neverthrow")).err(new GenericError("db down")),
    );
    const useCase = makeAcsUseCase(
      sessionRepository,
      operatorRepository,
      createMockTracingRepository(),
      mockConfig,
    );
    const token = await makeToken(validPayload);

    const result = await useCase({ token });

    expect(result).toEqual(
      err(expect.objectContaining({ kind: "GenericError" })),
    );
    expect(sessionRepository.createSession).not.toHaveBeenCalled();
  });

  it("should propagate error when getByExternalId fails", async () => {
    const sessionRepository = createMockSessionRepository();
    const { GenericError } = await import("@pagopa/io-core-domain/errors");
    const operatorRepository = createMockOperatorRepository();
    (
      operatorRepository.getByExternalId as ReturnType<typeof vi.fn>
    ).mockResolvedValue(
      (await import("neverthrow")).err(new GenericError("db down")),
    );
    const useCase = makeAcsUseCase(
      sessionRepository,
      operatorRepository,
      createMockTracingRepository(),
      mockConfig,
    );
    const token = await makeToken(validPayload);

    const result = await useCase({ token });

    expect(result).toEqual(
      err(expect.objectContaining({ kind: "GenericError" })),
    );
    expect(sessionRepository.createSession).not.toHaveBeenCalled();
  });

  it("should propagate error when createSession fails", async () => {
    const sessionRepository = createMockSessionRepository();
    const operatorRepository = createMockOperatorRepository(mockOperator);
    const { GenericError } = await import("@pagopa/io-core-domain/errors");
    (
      sessionRepository.createSession as ReturnType<typeof vi.fn>
    ).mockResolvedValue(
      (await import("neverthrow")).err(new GenericError("redis down")),
    );
    const useCase = makeAcsUseCase(
      sessionRepository,
      operatorRepository,
      createMockTracingRepository(),
      mockConfig,
    );
    const token = await makeToken(validPayload);

    const result = await useCase({ token });

    expect(result).toEqual(
      err(expect.objectContaining({ kind: "GenericError" })),
    );
    expect(sessionRepository.createOneTimeSessionId).not.toHaveBeenCalled();
  });

  it("should propagate error when createOneTimeSessionId fails", async () => {
    const sessionRepository = createMockSessionRepository();
    const operatorRepository = createMockOperatorRepository(mockOperator);
    const { GenericError } = await import("@pagopa/io-core-domain/errors");
    (
      sessionRepository.createOneTimeSessionId as ReturnType<typeof vi.fn>
    ).mockResolvedValue(
      (await import("neverthrow")).err(new GenericError("redis down")),
    );
    const useCase = makeAcsUseCase(
      sessionRepository,
      operatorRepository,
      createMockTracingRepository(),
      mockConfig,
    );
    const token = await makeToken(validPayload);

    const result = await useCase({ token });

    expect(result).toEqual(
      err(expect.objectContaining({ kind: "GenericError" })),
    );
  });
});

describe("makeAcsUseCase — environment routing", () => {
  it("exposes the session via getRequestSession() while operatorRepository.getByExternalId runs", async () => {
    const sessionRepository = createMockSessionRepository();
    const observedUserTypes: (string | undefined)[] = [];
    const operatorRepository: OperatorRepository = {
      create: vi.fn().mockResolvedValue(ok(mockOperator)),
      getByExternalId: vi.fn().mockImplementation(() => {
        observedUserTypes.push(getRequestSession()?.userType);
        return Promise.resolve(ok(undefined));
      }),
      getById: vi.fn(),
      revokeById: vi.fn(),
    };
    const useCase = makeAcsUseCase(
      sessionRepository,
      operatorRepository,
      createMockTracingRepository(),
      mockConfig,
    );
    const token = await makeToken(validPayload);

    await useCase({ token });

    expect(observedUserTypes).toEqual(["operator"]);
  });

  it("exposes the session via getRequestSession() while operatorRepository.create runs", async () => {
    const sessionRepository = createMockSessionRepository();
    const observedUserTypes: (string | undefined)[] = [];
    const operatorRepository: OperatorRepository = {
      create: vi.fn().mockImplementation(() => {
        observedUserTypes.push(getRequestSession()?.userType);
        return Promise.resolve(ok(mockOperator));
      }),
      getByExternalId: vi.fn().mockResolvedValue(ok(undefined)),
      getById: vi.fn(),
      revokeById: vi.fn(),
    };
    const useCase = makeAcsUseCase(
      sessionRepository,
      operatorRepository,
      createMockTracingRepository(),
      mockConfig,
    );
    const token = await makeToken(validPayload);

    await useCase({ token });

    expect(observedUserTypes).toEqual(["operator"]);
  });

  it("does not leak the session context once the use case has completed", async () => {
    const sessionRepository = createMockSessionRepository();
    const operatorRepository = createMockOperatorRepository(mockOperator);
    const useCase = makeAcsUseCase(
      sessionRepository,
      operatorRepository,
      createMockTracingRepository(),
      mockConfig,
    );
    const token = await makeToken(validPayload);

    await useCase({ token });

    expect(getRequestSession()).toBeUndefined();
  });
});

describe("makeAcsUseCase — session TTL", () => {
  it("should create the session with the TTL the revocation tombstone is bound to", async () => {
    const sessionRepository = createMockSessionRepository();
    const operatorRepository = createMockOperatorRepository(mockOperator);
    const useCase = makeAcsUseCase(
      sessionRepository,
      operatorRepository,
      createMockTracingRepository(),
      mockConfig,
    );
    const token = await makeToken(validPayload);

    const result = await useCase({ token });

    expect(result).toEqual(
      ok({ sessionId: expect.stringMatching(/^[a-f0-9]{64}$/) }),
    );

    const [, , ttlSeconds] = (
      sessionRepository.createSession as ReturnType<typeof vi.fn>
    ).mock.calls[0] as [string, unknown, number];

    expect(ttlSeconds).toBe(SESSION_TTL_SECONDS);
  });
});
