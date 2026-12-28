import { GenericError } from "@pagopa/io-core-domain/errors";

export class CardApplicationUpstreamError extends GenericError {
  readonly code = "500";

  constructor() {
    super("INPS returned an internal server error");
  }
}
