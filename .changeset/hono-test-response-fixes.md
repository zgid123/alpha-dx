---
"@alphacifer/hono": patch
---

Fix `HonoTest` response handling, header merging, and query string serialization: preserve `Response` getters/methods and unread body streams via `Object.assign` and cloned JSON parsing, preserve custom headers and caller `Content-Type`, omit trailing `?` on `GET` requests without query parameters, handle non-JSON or empty responses safely, and export `IResponse` and `IOptions`.
