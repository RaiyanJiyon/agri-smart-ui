# API integration contract audit

Audit basis: backend route registration, Zod request validators, controllers, Swagger specification, and existing UI API modules. API paths below are relative to `/api/v1`.

## Shared request and response rules

- JSON endpoints return `{ statusCode, success: true, message, data }`. The UI API client unwraps `data`; feature API functions should therefore use the endpoint payload as their return type.
- Errors return `{ success: false, status, message, errorSources?, retryAfter? }`. The shared client converts this to `ApiError`.
- Authenticated endpoints accept `Authorization: Bearer <accessToken>`. Login and refresh also set an HTTP-only `refreshToken` cookie; requests need `credentials: 'include'`. The shared API client already includes credentials and retries one authenticated 401 after refreshing.
- `NEXT_PUBLIC_API_BASE_URL` must include `/api/v1`; the API's `CLIENT_URL` must allow the deployed UI origin.
- Validation is strict for the documented JSON bodies. The UI should send only the named fields and should use numeric JSON values for numeric inputs.

## Endpoint map and UI status

| Feature | Contract | Current UI coverage |
|---|---|---|
| Auth | `POST /auth/register` `{name,email,password}`; `POST /auth/verify-email` `{token}`; `POST /auth/resend-verification-email` `{email}`; `POST /auth/login` `{email,password}` returns `{accessToken,user}`; `POST /auth/refresh-token` returns `{accessToken}`; `POST /auth/logout`; `POST /auth/logout-all` (auth); `POST /auth/change-password` `{currentPassword,newPassword}` (auth); `POST /auth/forgot-password` `{email}`; `POST /auth/reset-password` `{token,newPassword}`. | Main account flows have API functions and forms. Change-password/logout-all are not exposed in the inspected UI. |
| Profile | `GET /profile/me`; `PATCH /profile/me` with at least one of `firstName`, `lastName`, `phone`, `avatar`, `address`. Phone must match Bangladesh `01` plus 9 digits. | API functions and query hooks exist; no profile page in inspected app routes. |
| Farms | `GET /farms`; `POST /farms` `{name,location,area,areaUnit}`; `GET/PATCH/DELETE /farms/:farmId`. Units: `acre`, `hectare`, `bigha`, `katha`. | API functions and query hooks exist; no farm management page in inspected app routes. |
| Dashboard | `GET /dashboard` returns `{profile,farms,recentRecommendations,recentDiseaseReports,recentConversations}`. | API function and hook exist; current dashboard view still renders hard-coded stats/activity and does not consume the hook. |
| Crop recommendations | `POST /crop-recommendations` `{profileId,inputParameters}`; `GET /crop-recommendations`; `GET/DELETE /crop-recommendations/:recommendationId`. Input fields: `location`, `fieldArea`, `soilType`, `soilPh`, `nitrogen`, `phosphorus`, `potassium`, `averageTemperature`, `annualRainfall`. | Current page uses hard-coded inputs/results/history; no API module or hook exists. |
| Disease detection | `POST /disease-detection` multipart with `image` (JPEG/PNG/WebP, max 5 MiB) and `profileId`; `GET /disease-detection`; `GET/DELETE /disease-detection/:reportId`. | Current page uses sample image/report content; no API module or hook exists. |
| Assistant | `POST /ai-assistant` `{title,profileId?}`; `GET /ai-assistant`; `GET/PATCH/DELETE /ai-assistant/:conversationId` (patch `title?` and/or `status?`, status `active|completed`); `POST /ai-assistant/:conversationId/messages` `{content}`; `GET` same path for messages. Message max length is 5000. | Current assistant view uses hard-coded conversations and has no API module or query hooks. |
| Notifications | `GET /notification?page=&limit=` (defaults 1/20, limit max 100), `GET /notification/:notificationId`, `PATCH /notification/:notificationId/read`, `PATCH /notification/read-all`, `DELETE /notification/:notificationId`. List data is `{notifications,pagination:{page,limit,total,totalPages},unreadCount}`. | Query keys exist, but no API module, hooks, or notification UI integration found. |
| Admin | `/admin/dashboard/statistics`, `/admin/ai-usage/statistics`, `/admin/users`, `/admin/users/:userId`, `/admin/users/:userId/status`, `/admin/activity`, `/admin/activity/:activityId`; admin role required. | Admin layout exists, but no connected feature implementation was found in inspected files. Swagger documents only part of this route family. |

## Async AI workflow contract

Crop recommendation creation responds with HTTP 201 after creating a record and queueing work. Disease upload likewise queues analysis. Both use `pending`, `processing`, `completed`, and `failed` states. Treat the returned record as the source of its initial status; retrieve the detail/list endpoint until its processing status becomes terminal, or show a manual refresh affordance. Type results from backend constants/interfaces rather than inferring them from the current mock UI. Registration creates an empty profile in the same transaction as the user, so normal users should have a profile `_id`; profile `firstName` and `lastName` are still optional until set.

Assistant message sending is a synchronous HTTP request in the current route/controller and returns `{userMessage,assistantMessage}`. Fetch conversation history from its messages endpoint. A generation failure can return an API error even though the user's message has already been persisted, so refresh history after a failed send before offering a retry. Do not assume a streaming protocol exists.

The conversation `DELETE /ai-assistant/:conversationId` route currently sets the conversation status to `completed` and retains the conversation and its messages. The UI should present this behavior as finishing a conversation. A true delete action needs a backend change and a clear message retention policy.

## Confirmed implementation notes

- The shared client correctly handles the standard success envelope, API error envelope, credentials, JSON content type, `FormData` content type omission, and a shared refresh promise for concurrent 401 responses.
- Auth access-token state is in-memory Zustand state. On reload, the protected route calls `/profile/me`; the API client can restore access via the refresh cookie when the request receives 401.
- Existing query hooks follow a good baseline: query keys are centralized and farm/profile mutations invalidate affected dashboard data.
- Keep TanStack Query as the cache for API/server state. Use Zustand for the small client auth/session state already present; avoid duplicating fetched profile/farm/dashboard data into Zustand.

## Contract gaps and decisions before feature work

1. **Swagger response schemas are incomplete.** Many operations describe a response but omit the concrete `data` schema, and admin routes are only partially described. Runtime route/controller and model serialization must remain the source for feature response types until the OpenAPI document is completed.
2. **Profile completeness is optional today.** Registration creates an empty profile automatically, satisfying the existence dependency for crop and disease requests. Decide whether to ask for farmer details during onboarding or only when a feature needs them; do not block these AI requests on optional name/address fields unless product rules change.
3. **Queued status behavior needs a product decision.** Backend terminal and intermediate values are `pending`, `processing`, `completed`, and `failed`. Choose a bounded polling interval/timeout plus manual refresh behavior before wiring the AI screens.
4. **Runtime contract coverage is partial on the UI side.** Only the shared API client has a test file in the inspected UI API area. Add feature-level integration coverage as each workflow is implemented; Phase 1 itself does not need another dependency.
5. **Admin scope should be explicit.** The API supports user and activity administration, but no admin feature pages were found. Decide whether admin integration is part of this frontend delivery or a later scope.

## Recommended contract source

For Phase 1 and initial implementation, use backend validators/controllers plus `src/app/docs/swagger.ts` together. Before generated types are adopted, complete Swagger response schemas for the user-facing routes and admin routes and add a drift check. `openapi-typescript` is a suitable optional dev dependency after those schemas are trustworthy; it is not required to begin feature work.
