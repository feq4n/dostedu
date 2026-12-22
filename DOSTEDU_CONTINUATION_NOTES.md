# DostEdu continuation package

Base source: `dostedu-main(1).zip` (commit `9bbf8ac0c3d59e43dd5164e1ea9f3e838b7a0350`).

## Applied changes

- Localized the admin Forms page in Azerbaijani, Kazakh and English, including statuses, actions, empty state, delete confirmation and notifications.
- Enabled Kazakh and English translation inputs for custom-page title, summary and body through the existing `CrudPage` translation support.
- Added the repository's current anonymous-RPC permission migration `20261222110000_revoke_anon_private_rpc_execute.sql`.
- Added two optional SQL review scripts under `supabase/patches/` for least-privilege grants and RLS initplan optimization. They are intentionally not auto-applied.

## Important scope note

The base archive is behind GitHub `main` by two commits (`db7210d` and `faa895b`). This continuation ZIP does not yet include all seven files changed by those commits (admin Activity, Appearance, Pages, Reports and the corresponding SQL files). The repository's latest changes were reviewed, but the local archive remains based on the selected ZIP.

## Supabase safety

- The RPC migration mirrors the repository's current migration and only revokes direct anonymous execution from five private helpers.
- The two SQL files in `supabase/patches/` are review-only scripts and must not be applied automatically. Compare their policy names and grants with the live Supabase project first.
- No migration or SQL patch has been executed against the live Supabase database.

## Validation

- ZIP integrity was checked after packaging.
- Dependency installation could not complete in the available build environment; the registry install stalled and the runtime Node version (22.16.0) is below several dependency engine requirements (22.19.0 / 22.22.2).
- ESLint, TypeScript, Vitest and production build have therefore not been run. Do not treat this archive as fully build-verified.


## Continuation v4 updates
- Form field types, form statuses, respondent labels and form-definition validation messages now support AZ / KK / EN and are resolved dynamically on language changes.
- Admin guide step titles and summaries now support AZ / KK / EN and are rebuilt when the language changes. Detailed guide bullet points remain Azerbaijani-only.
- Full dependency installation was attempted again but timed out; the available Node version is v22.16.0 while several locked packages require v22.19.0 or newer.
