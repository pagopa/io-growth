import type { HttpHandlerOptions } from "@pagopa/io-core-adapter-fastify";

import { sendErrorResponse } from "@pagopa/io-core-adapter-fastify";

import { CardApplicationUpstreamError } from "../../../domain/errors/card-application-upstream.error.js";

export const cardApplicationResponseOptions = {
  errorReplyHandler: (reply, error) => {
    if (!(error instanceof CardApplicationUpstreamError)) {
      return sendErrorResponse(reply, error);
    }
    if (error.cause) {
      reply.log.warn("Failed to record the INPS 500 on the pending step");
    }
    return reply.code(400).send({
      error: {
        details: {
          description: "INPS returned an internal server error",
          errorCode: error.code,
        },
        type: "SYSTEM_ERROR",
      },
    });
  },
  successCode: 200,
} satisfies HttpHandlerOptions;
