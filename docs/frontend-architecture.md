# Frontend architecture conventions

These conventions apply to `src/` as API integration expands. Follow the existing stack and keep feature code close to the screens that use it.

## Feature layout

Use a feature directory under `src/features/<feature>/` with only the files the feature needs:

```text
features/<feature>/
  api.ts          # Endpoint calls; no React or component state
  types.ts        # API payload and response types
  schemas.ts      # Zod input schemas shared by forms and submit handlers
  queries.ts      # TanStack Query hooks, cache updates, invalidation
  components/     # Feature-specific view pieces when a screen needs them
  <Feature>View.tsx
```

Do not create empty files or split a small, cohesive view into many components preemptively. Keep Next.js route files in `src/app/` thin: they should compose the feature view and its layout.

## Ownership and data flow

- `src/shared/api/api-client.ts` owns transport concerns: base URL, credentials, bearer token, refresh, response envelope, and normalized errors. Feature API modules call `apiRequest` and define endpoint-specific paths and types.
- TanStack Query owns fetched server state, loading/error state, caching, and mutation lifecycle. Use centralized keys from `src/shared/api/query-keys.ts`; invalidate related resources after writes.
- Zustand owns small client-only state. Keep it for auth/session state and UI state that must be shared across unrelated components. Do not copy query results into Zustand.
- Forms own temporary field values. Use Zod schemas for validation and React Hook Form for multi-field or cross-field forms; simple one-field actions can stay simple.
- Components render explicit loading, empty, error, success, and pending states. API errors should retain useful server messages, with retry guidance for rate limits and transient failures.

## Type and naming rules

- Keep API input/response types in the feature's `types.ts`; export named types such as `Farm`, `CreateFarmInput`, and `UpdateFarmInput`.
- Use `api.ts` for named functions (`getMyFarms`, `createFarm`) and avoid generic catch-all service classes.
- Use `use<Resource>` for queries and `use<Action><Resource>` for mutations, for example `useMyFarms` and `useCreateFarm`.
- Use `queryKeys.<feature>` for all query keys. Define detail/list keys before adding consumers; avoid raw key arrays in feature components.
- Encode path parameters and let `apiRequest` set JSON headers. For `FormData`, do not set `Content-Type`; the browser must add the multipart boundary.
- Avoid `any`. Use `unknown` only at unvalidated boundaries and narrow it before UI rendering. Model nullable and async states explicitly.

## Import and file rules

- Prefer the `@/` alias for cross-feature/shared imports and relative imports within a feature.
- Keep API modules free of UI dependencies. Keep client components marked with `'use client'` only where hooks, event handlers, or browser APIs require them.
- App Router pages and layouts are Server Components by default. Put the client boundary around the smallest interactive feature view that needs React Query or browser state; don't mark route files or whole layouts client-side without a need.
- Keep shared transport primitives under `src/shared/api`; keep reusable visual primitives under `src/components/ui`; keep product-specific UI under its feature.
- Keep formatting consistent with the repository's Prettier and ESLint configuration. Avoid unrelated formatting churn during feature work.

## Change checklist

1. Add or update the feature types and API function.
2. Add a query or mutation hook with the correct centralized query key and cache invalidation.
3. Connect the view and provide pending, empty, error, and success behavior.
4. Add targeted tests for transport or feature behavior when implementation work begins.
5. Run the existing typecheck/lint/build checks when requested for that implementation slice.
