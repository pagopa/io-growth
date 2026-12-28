import type { GestioneDomandaCedRepository } from "@pagopa/io-core-adapter-inps-ced";
import type { BaseError } from "@pagopa/io-core-domain/errors";

import { UpstreamInternalServerError } from "@pagopa/io-core-adapter-inps-ced";

import type { CardApplicationRepository } from "../../../domain/ports/outbound/card-application.repository.js";
import type { NuovaDomandaInBozzaOptions } from "./inps-card-application.mapper.js";

import { CardApplicationUpstreamError } from "../../../domain/errors/card-application-upstream.error.js";
import {
  toApplicationConfirmed,
  toApplicationDraftCreated,
  toApplicationStateCheck,
  toConfermaDomandaRequest,
  toFornisciFotoRequest,
  toNuovaDomandaInBozzaRequest,
  toRecoveredApplicationDraft,
} from "./inps-card-application.mapper.js";

const mapUpstreamError = (error: BaseError): BaseError =>
  error instanceof UpstreamInternalServerError
    ? new CardApplicationUpstreamError()
    : error;

export const createInpsCardApplicationRepository = (
  gestioneDomandaCedRepository: GestioneDomandaCedRepository,
  draftOptions: NuovaDomandaInBozzaOptions = { normalizeAccents: false },
): CardApplicationRepository => ({
  checkApplicationState: async (codiceFiscale) => {
    const result = await gestioneDomandaCedRepository.checkDomanda({
      codiceFiscale,
    });

    return result.mapErr(mapUpstreamError).andThen(toApplicationStateCheck);
  },

  confirmApplication: async (confirmation, opts) => {
    const result = await gestioneDomandaCedRepository.confermaDomanda(
      toConfermaDomandaRequest(confirmation),
      opts,
    );

    return result.mapErr(mapUpstreamError).map(toApplicationConfirmed);
  },

  createApplicationDraft: async (draft, opts) => {
    const result = await gestioneDomandaCedRepository.nuovaDomandaInBozza(
      toNuovaDomandaInBozzaRequest(draft, draftOptions),
      opts,
    );

    return result.mapErr(mapUpstreamError).map(toApplicationDraftCreated);
  },

  recoverApplicationDraft: async (codiceFiscale, idLavorazione) => {
    const result = await gestioneDomandaCedRepository.recuperoDatiDomanda({
      codiceFiscale,
      idLavorazione,
    });

    return result.mapErr(mapUpstreamError).andThen(toRecoveredApplicationDraft);
  },

  uploadPhoto: async (photo, opts) => {
    const result = await gestioneDomandaCedRepository.fornisciFoto(
      toFornisciFotoRequest(photo),
      opts,
    );

    return result.mapErr(mapUpstreamError).map(() => undefined);
  },
});
