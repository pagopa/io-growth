import type { TipoEsitoCheck } from "@pagopa/io-core-adapter-inps-ced";
import type { BaseError } from "@pagopa/io-core-domain/errors";
import type { Result } from "neverthrow";

import {
  createHttpHandler,
  emptyValidator,
} from "@pagopa/io-core-adapter-fastify";
import { createInpsCedClient } from "@pagopa/io-core-adapter-inps-ced";
import { GenericError, ValidationError } from "@pagopa/io-core-domain/errors";
import Fastify from "fastify";
import { err, ok } from "neverthrow";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type {
  ApplicationConfirmation,
  ApplicationDraft,
  ApplicationPhoto,
} from "../../../../domain/entities/card-application.js";
import type { CardApplicationRepository } from "../../../../domain/ports/outbound/card-application.repository.js";

import { cardApplicationResponseOptions } from "../../../inbound/fastify/card-application-response.js";
import { createInpsCardApplicationRepository } from "../inps-card-application.repository.js";
import { createMockGestioneDomandaCedRepository } from "./mocks.js";

const MOCK_FISCAL_CODE = "AAAAAA80A01H501U";
const MOCK_ID_LAVORAZIONE = "ABC-12345";
const IDEMPOTENCY = { idempotencyKey: "inps-key-1" };

const applicationDraft: ApplicationDraft = {
  capRec: "00100",
  civicoRec: "12",
  codiceFiscale: MOCK_FISCAL_CODE,
  cognome: "Rossi",
  comuneNascita: "Roma",
  dataNascita: "1980-01-01T00:00:00.000Z",
  dataScadenzaPermessoSoggiorno: null,
  datiAggiuntiviRec: null,
  descrizioneComuneRec: "Roma",
  idCittadinanza: 0,
  indirizzoRec: "Via Roma",
  informativaPrivacy: true,
  nome: "Mario",
  pressoCognome: null,
  pressoDenominazione: null,
  pressoNome: null,
  sesso: "M",
  siglaProvinciaNascita: "RM",
  siglaProvinciaRec: "RM",
  statoNascita: "ITALIA",
};

const applicationPhoto: ApplicationPhoto = {
  codiceFiscale: MOCK_FISCAL_CODE,
  fotoCED: "ZmFrZS1waG90by1ieXRlcw==",
  idLavorazione: MOCK_ID_LAVORAZIONE,
  informativaFoto: true,
};

const applicationConfirmation: ApplicationConfirmation = {
  allegato: null,
  autodichiarazioneSentenza: null,
  codiceFiscale: MOCK_FISCAL_CODE,
  dataSentenza: null,
  descrizioneComuneTribunale: null,
  dichiarazioneConformitaVerbale: null,
  dirittoAccompagnatore: null,
  idLavorazione: MOCK_ID_LAVORAZIONE,
  nomeFile: null,
  siglaProvinciaTribunale: null,
  tipologiaUlterioreDocumentazione: null,
};

type RepositoryOperation = (
  repo: CardApplicationRepository,
) => Promise<Result<unknown, BaseError>>;

const operations = {
  check: (repo) => repo.checkApplicationState(MOCK_FISCAL_CODE),
  confirm: (repo) =>
    repo.confirmApplication(applicationConfirmation, IDEMPOTENCY),
  create: (repo) => repo.createApplicationDraft(applicationDraft, IDEMPOTENCY),
  recover: (repo) =>
    repo.recoverApplicationDraft(MOCK_FISCAL_CODE, MOCK_ID_LAVORAZIONE),
  upload: (repo) => repo.uploadPhoto(applicationPhoto, IDEMPOTENCY),
} satisfies Record<string, RepositoryOperation>;

const requestUpstreamError = async (
  operation: RepositoryOperation,
  upstreamStatus: number,
  body: null | string = null,
) => {
  const app = Fastify();
  const repo = createInpsCardApplicationRepository(
    createInpsCedClient({
      config: { audience: "test", baseUrl: "https://inps.example" },
      getIdentity: () => undefined,
      signedFetch: () =>
        Promise.resolve(ok(new Response(body, { status: upstreamStatus }))),
    }),
  );
  app.get(
    "/",
    createHttpHandler(
      () => operation(repo),
      emptyValidator,
      cardApplicationResponseOptions,
    ),
  );
  try {
    return await app.inject("/");
  } finally {
    await app.close();
  }
};

describe("INPS HTTP error responses", () => {
  it.each(Object.entries(operations))(
    "maps an empty HTTP 500 response from %s to a managed 400",
    async (_name, operation) => {
      const response = await requestUpstreamError(operation, 500);

      expect(response.statusCode).toBe(400);
      expect(response.json()).toEqual({
        error: {
          details: {
            description: "INPS returned an internal server error",
            errorCode: "500",
          },
          type: "SYSTEM_ERROR",
        },
      });
    },
  );

  it("does not remap a different upstream 5xx", async () => {
    const response = await requestUpstreamError(operations.check, 502);

    expect(response.statusCode).toBe(500);
  });

  it("does not expose a non-JSON INPS error body", async () => {
    const response = await requestUpstreamError(
      operations.upload,
      500,
      "<html>Internal server error</html>",
    );

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({
      error: { details: { errorCode: "500" }, type: "SYSTEM_ERROR" },
    });
    expect(response.body).not.toContain("<html>");
  });
});

// eslint-disable-next-line max-lines-per-function
describe("createInpsCardApplicationRepository", () => {
  let gestioneDomandaCedRepository: ReturnType<
    typeof createMockGestioneDomandaCedRepository
  >;

  beforeEach(() => {
    gestioneDomandaCedRepository = createMockGestioneDomandaCedRepository();
  });

  const repository = () =>
    createInpsCardApplicationRepository(gestioneDomandaCedRepository);

  describe("createApplicationDraft", () => {
    it("flattens the domain draft into the nested INPS anagrafica/recapito shape", async () => {
      vi.mocked(
        gestioneDomandaCedRepository.nuovaDomandaInBozza,
      ).mockResolvedValue(ok({ idLavorazione: "NEW-11111" }));

      const result = await repository().createApplicationDraft(
        applicationDraft,
        IDEMPOTENCY,
      );

      expect(
        gestioneDomandaCedRepository.nuovaDomandaInBozza,
      ).toHaveBeenCalledWith(
        {
          anagrafica: {
            codiceFiscale: MOCK_FISCAL_CODE,
            cognome: "Rossi",
            comuneNascita: "Roma",
            dataNascita: "1980-01-01T00:00:00.000Z",
            dataScadenzaPermessoSoggiorno: null,
            idCittadinanza: 0,
            nome: "Mario",
            sesso: "M",
            siglaProvinciaNascita: "RM",
            statoNascita: "ITALIA",
          },
          informativaPrivacy: true,
          recapito: {
            cap: "00100",
            civico: "12",
            datiAggiuntivi: null,
            descrizioneComune: "Roma",
            indirizzo: "Via Roma",
            pressoCognome: null,
            pressoDenominazione: null,
            pressoNome: null,
            siglaProvincia: "RM",
          },
        },
        IDEMPOTENCY,
      );
      expect(result).toEqual(ok({ idLavorazione: "NEW-11111" }));
    });

    it("normalises an absent idLavorazione to null", async () => {
      vi.mocked(
        gestioneDomandaCedRepository.nuovaDomandaInBozza,
      ).mockResolvedValue(ok({}));

      const result = await repository().createApplicationDraft(
        applicationDraft,
        IDEMPOTENCY,
      );

      expect(result).toEqual(ok({ idLavorazione: null }));
    });

    describe("accent normalization", () => {
      const accentedDraft: ApplicationDraft = {
        ...applicationDraft,
        cognome: "Rossì",
        comuneNascita: "Città",
        descrizioneComuneRec: "Sant'Antìoco Perù",
        nome: "Niccolò Andrèa",
        pressoCognome: "Bianchì",
        pressoDenominazione: "Società",
        pressoNome: "Niccolò",
      };

      beforeEach(() => {
        vi.mocked(
          gestioneDomandaCedRepository.nuovaDomandaInBozza,
        ).mockResolvedValue(ok({ idLavorazione: "NEW-11111" }));
      });

      it("normalizes only nome, cognome and comuneNascita when enabled", async () => {
        await createInpsCardApplicationRepository(
          gestioneDomandaCedRepository,
          { normalizeAccents: true },
        ).createApplicationDraft(accentedDraft, IDEMPOTENCY);

        expect(
          gestioneDomandaCedRepository.nuovaDomandaInBozza,
        ).toHaveBeenCalledWith(
          expect.objectContaining({
            anagrafica: expect.objectContaining({
              cognome: "Rossi'",
              comuneNascita: "Citta'",
              nome: "Niccolo' Andrèa",
            }),
            recapito: expect.objectContaining({
              descrizioneComune: "Sant'Antìoco Perù",
              pressoCognome: "Bianchì",
              pressoDenominazione: "Società",
              pressoNome: "Niccolò",
            }),
          }),
          IDEMPOTENCY,
        );
      });

      it("sends the values untouched by default", async () => {
        await repository().createApplicationDraft(accentedDraft, IDEMPOTENCY);

        expect(
          gestioneDomandaCedRepository.nuovaDomandaInBozza,
        ).toHaveBeenCalledWith(
          expect.objectContaining({
            anagrafica: expect.objectContaining({
              cognome: "Rossì",
              nome: "Niccolò Andrèa",
            }),
          }),
          IDEMPOTENCY,
        );
      });
    });

    it("forwards a ValidationError untouched so the use case can mark the step FAILED", async () => {
      const validationError = new ValidationError("INPS rejected the draft");
      vi.mocked(
        gestioneDomandaCedRepository.nuovaDomandaInBozza,
      ).mockResolvedValue(err(validationError));

      const result = await repository().createApplicationDraft(
        applicationDraft,
        IDEMPOTENCY,
      );

      expect(result).toEqual(err(validationError));
    });
  });

  describe("uploadPhoto", () => {
    it("translates the domain photo and discards the INPS response body", async () => {
      vi.mocked(gestioneDomandaCedRepository.fornisciFoto).mockResolvedValue(
        ok({ idLavorazione: MOCK_ID_LAVORAZIONE }),
      );

      const result = await repository().uploadPhoto(
        applicationPhoto,
        IDEMPOTENCY,
      );

      expect(gestioneDomandaCedRepository.fornisciFoto).toHaveBeenCalledWith(
        {
          codiceFiscale: MOCK_FISCAL_CODE,
          fotoCED: "ZmFrZS1waG90by1ieXRlcw==",
          idLavorazione: MOCK_ID_LAVORAZIONE,
          informativaFoto: true,
        },
        IDEMPOTENCY,
      );
      expect(result).toEqual(ok(undefined));
    });

    it("forwards a system error untouched", async () => {
      const genericError = new GenericError("INPS unavailable");
      vi.mocked(gestioneDomandaCedRepository.fornisciFoto).mockResolvedValue(
        err(genericError),
      );

      const result = await repository().uploadPhoto(
        applicationPhoto,
        IDEMPOTENCY,
      );

      expect(result).toEqual(err(genericError));
    });
  });

  describe("confirmApplication", () => {
    beforeEach(() => {
      vi.mocked(gestioneDomandaCedRepository.confermaDomanda).mockResolvedValue(
        ok({ numDomus: "DOMUS-001" }),
      );
    });

    it("omits ulterioreDocumentazione when no documentation type is set", async () => {
      const result = await repository().confirmApplication(
        applicationConfirmation,
        IDEMPOTENCY,
      );

      expect(gestioneDomandaCedRepository.confermaDomanda).toHaveBeenCalledWith(
        {
          codiceFiscale: MOCK_FISCAL_CODE,
          idLavorazione: MOCK_ID_LAVORAZIONE,
          ulterioreDocumentazione: undefined,
        },
        IDEMPOTENCY,
      );
      expect(result).toEqual(ok({ numDomus: "DOMUS-001" }));
    });

    it("builds ulterioreDocumentazione when a documentation type is set", async () => {
      await repository().confirmApplication(
        {
          ...applicationConfirmation,
          dataSentenza: "2020-05-01T00:00:00.000Z",
          descrizioneComuneTribunale: "Roma",
          nomeFile: "verbale.pdf",
          siglaProvinciaTribunale: "RM",
          tipologiaUlterioreDocumentazione: 2,
        },
        IDEMPOTENCY,
      );

      expect(gestioneDomandaCedRepository.confermaDomanda).toHaveBeenCalledWith(
        {
          codiceFiscale: MOCK_FISCAL_CODE,
          idLavorazione: MOCK_ID_LAVORAZIONE,
          ulterioreDocumentazione: {
            allegato: null,
            autodichiarazioneSentenza: null,
            dataSentenza: "2020-05-01T00:00:00.000Z",
            descrizioneComuneTribunale: "Roma",
            dichiarazioneConformitaVerbale: null,
            dirittoAccompagnatore: null,
            nomeFile: "verbale.pdf",
            siglaProvinciaTribunale: "RM",
            tipologiaUlterioreDocumentazione: 2,
          },
        },
        IDEMPOTENCY,
      );
    });

    it("normalises an absent numDomus to null", async () => {
      vi.mocked(gestioneDomandaCedRepository.confermaDomanda).mockResolvedValue(
        ok({ idLavorazione: MOCK_ID_LAVORAZIONE }),
      );

      const result = await repository().confirmApplication(
        applicationConfirmation,
        IDEMPOTENCY,
      );

      expect(result).toEqual(ok({ numDomus: null }));
    });
  });

  describe("checkApplicationState", () => {
    it.each([
      [10, "READY_FOR_NEW_DRAFT", "NO_APPLICATION"],
      [20, "READY_FOR_PHOTO_UPLOAD", "DRAFT"],
      [30, "READY_FOR_DOCUMENTS_UPLOAD", "PHOTO_ATTACHED"],
      [40, "ACQUIRED", "ACQUIRED"],
      [50, "READY_FOR_NEW_DRAFT", "CLOSED"],
    ] as const)(
      "maps esitoCheck %s to %s / %s",
      async (esitoCheck, state, status) => {
        vi.mocked(gestioneDomandaCedRepository.checkDomanda).mockResolvedValue(
          ok({ esitoCheck, idLavorazione: MOCK_ID_LAVORAZIONE }),
        );

        const result =
          await repository().checkApplicationState(MOCK_FISCAL_CODE);

        expect(gestioneDomandaCedRepository.checkDomanda).toHaveBeenCalledWith({
          codiceFiscale: MOCK_FISCAL_CODE,
        });
        expect(result).toEqual(
          ok({ idLavorazione: MOCK_ID_LAVORAZIONE, state, status }),
        );
      },
    );

    it("normalises an absent idLavorazione to null", async () => {
      vi.mocked(gestioneDomandaCedRepository.checkDomanda).mockResolvedValue(
        ok({ esitoCheck: 10 }),
      );

      const result = await repository().checkApplicationState(MOCK_FISCAL_CODE);

      expect(result).toEqual(
        ok({
          idLavorazione: null,
          state: "READY_FOR_NEW_DRAFT",
          status: "NO_APPLICATION",
        }),
      );
    });

    it("returns a GenericError when INPS omits esitoCheck", async () => {
      vi.mocked(gestioneDomandaCedRepository.checkDomanda).mockResolvedValue(
        ok({ idLavorazione: null }),
      );

      const result = await repository().checkApplicationState(MOCK_FISCAL_CODE);

      expect(result).toEqual(err(expect.any(GenericError)));
    });

    it("returns a GenericError when INPS introduces an unmapped esitoCheck", async () => {
      // A value INPS has not documented yet must not silently become a state.
      const unmapped = 99 as TipoEsitoCheck;
      vi.mocked(gestioneDomandaCedRepository.checkDomanda).mockResolvedValue(
        ok({ esitoCheck: unmapped, idLavorazione: MOCK_ID_LAVORAZIONE }),
      );

      const result = await repository().checkApplicationState(MOCK_FISCAL_CODE);

      expect(result).toEqual(err(expect.any(GenericError)));
    });

    it("forwards the INPS client error untouched", async () => {
      const genericError = new GenericError("INPS unavailable");
      vi.mocked(gestioneDomandaCedRepository.checkDomanda).mockResolvedValue(
        err(genericError),
      );

      const result = await repository().checkApplicationState(MOCK_FISCAL_CODE);

      expect(result).toEqual(err(genericError));
    });
  });

  describe("recoverApplicationDraft", () => {
    it("maps the nested INPS response to the application domain", async () => {
      vi.mocked(
        gestioneDomandaCedRepository.recuperoDatiDomanda,
      ).mockResolvedValue(
        ok({
          anagrafica: {
            codiceFiscale: MOCK_FISCAL_CODE,
            cognome: "Rossi",
            comuneNascita: "Roma",
            dataNascita: "1980-01-01T00:00:00.000Z",
            dataScadenzaPermessoSoggiorno: null,
            idCittadinanza: 0,
            nome: "Mario",
            sesso: "M",
            siglaProvinciaNascita: "RM",
            statoNascita: "ITALIA",
          },
          fotoCED: "base64-photo",
          idLavorazione: MOCK_ID_LAVORAZIONE,
          recapito: {
            cap: "00100",
            civico: "12",
            datiAggiuntivi: null,
            descrizioneComune: "Roma",
            indirizzo: "Via Roma",
            pressoCognome: null,
            pressoDenominazione: null,
            pressoNome: null,
            siglaProvincia: "RM",
          },
        }),
      );

      const result = await repository().recoverApplicationDraft(
        MOCK_FISCAL_CODE,
        MOCK_ID_LAVORAZIONE,
      );

      expect(
        gestioneDomandaCedRepository.recuperoDatiDomanda,
      ).toHaveBeenCalledWith({
        codiceFiscale: MOCK_FISCAL_CODE,
        idLavorazione: MOCK_ID_LAVORAZIONE,
      });
      expect(result).toEqual(
        ok(
          expect.objectContaining({
            capRec: "00100",
            codiceFiscale: MOCK_FISCAL_CODE,
            fotoCED: "base64-photo",
            indirizzoRec: "Via Roma",
          }),
        ),
      );
    });

    it("rejects an invalid INPS recovery response", async () => {
      vi.mocked(
        gestioneDomandaCedRepository.recuperoDatiDomanda,
      ).mockResolvedValue(
        ok({
          anagrafica: {
            codiceFiscale: null,
            cognome: null,
            comuneNascita: null,
            dataNascita: "1980-01-01T00:00:00.000Z",
            dataScadenzaPermessoSoggiorno: null,
            idCittadinanza: 0,
            nome: null,
            sesso: null,
            siglaProvinciaNascita: null,
            statoNascita: null,
          },
          fotoCED: null,
          idLavorazione: MOCK_ID_LAVORAZIONE,
          recapito: {
            cap: null,
            civico: null,
            datiAggiuntivi: null,
            descrizioneComune: null,
            indirizzo: null,
            pressoCognome: null,
            pressoDenominazione: null,
            pressoNome: null,
            siglaProvincia: null,
          },
        }),
      );

      const result = await repository().recoverApplicationDraft(
        MOCK_FISCAL_CODE,
        MOCK_ID_LAVORAZIONE,
      );

      expect(result).toEqual(err(expect.any(GenericError)));
    });
  });
});
