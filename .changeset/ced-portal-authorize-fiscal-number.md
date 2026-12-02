---
"ced-portal-be": minor
---

Return the verified JWT's `fiscal_number` claim as `fiscal_number` in `GET /api/authorize`.

Require the fiscal number in authenticated request sessions. Sessions created before this field was stored must sign in again.
