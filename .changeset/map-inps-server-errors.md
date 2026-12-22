---
"@pagopa/io-core-adapter-fastify": patch
"@pagopa/io-core-adapter-inps-ced": patch
"ced-card-request-be": patch
---

Return a managed HTTP 400 with error code 500 for INPS HTTP 500 responses. Record the code on pending submission steps without changing their idempotency keys or treating the outcome as final.
