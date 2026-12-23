# DostEdu localization audit — continuation v12

## Completed in this continuation

- Appearance > History: localized version-history descriptions, unsaved-change warning, empty state, restore confirmation, explanatory note and restore action labels in Azerbaijani / Kazakh / English.
- Appearance > SEO: localized sharing-image guidance, crawler-preview note, page metadata guidance, character-count hints and preview labels in all three languages.
- Appearance > Home: localized hero preview text, overlay-strength label, item-count guidance, quick-link placeholders, accessible labels and URL validation message.
- Appearance > Advanced: localized the CSS character-count unit.

- Appearance > Features: localized feature toggles, announcement banner scheduling, banner queue states, validation copy and maintenance-mode explanation.
- Appearance > Brand: localized image-upload feedback, supported file formats, logo controls and social-network guidance.
- Appearance > Navigation: localized menu guidance, URL validation and empty state.
- Appearance > Home: localized primary section guidance, hero-image instructions and quick-link guidance.
- Appearance > Notifications: localized template guidance, placeholder hints/errors and examples.
- Appearance > Texts: localized field guidance, reset action, customized-count message and no-results state.
- Shared appearance row actions: localized move-up, move-down and remove accessibility labels.
- Admin > Registrants: localized the Admin role label and made unknown/missing college and role values display safely instead of becoming blank.
- Previous continuation changes are preserved.

## Remaining localization work

1. Continue reviewing every Appearance tab for residual Azerbaijani-only strings and ensure each `L()` call has accurate AZ / KK / EN copy.
2. Translate dynamic category names and any configuration-driven labels that are not covered by static tab translations.
3. Review all admin pages for empty states, errors, dialogs, accessibility labels and runtime language switching; the Registrants page has received an additional fallback/label pass.
4. Run UI checks in AZ / KK / EN after installing the complete dependency set.


## Continuation — 2026-12-23 archive review

The current uploaded archive is based on commit `91d38ab7e2a43a6caee4f058300e8036025f13df`.

### Changes applied in this continuation

- Added cross-tab and installed-PWA language synchronization through the browser `storage` event. A removed/invalid stored language safely falls back to Azerbaijani; unrelated storage keys are ignored.
- Completed the missing Kazakh and English display labels for the ADPK abbreviation and the Coordinator role in the admin Registrants page.
- Localized the fallback accessible name for unnamed quick links in Appearance > Home.
- Completed the missing translation entries for the two serif-font labels and added regression coverage for all dynamic Appearance labels (home sections, category tones, layout options, notification template groups/fields and system font).
- Fixed the admin announcements/events editor to use the language-aware category-label hook, so unchanged built-in categories display in AZ / KK / EN there as they already do on public pages.
- Added optional KK / EN translation fields to editable announcement/event category labels; translations are normalized and selected on public and admin pages, with the original AZ label retained as fallback.
- Localized the notification-template preview sample content for AZ / KK / EN.
- Expanded i18n tests to check all static UI dictionary entries for non-empty AZ / KK / EN values and placeholder parity, and to cover cross-tab language synchronization and invalid-language fallback.

### Remaining verification boundary

- Dynamic user-authored content is not machine-translated. Records without an `i18n` value continue to display their original text; editable announcement/event category labels now support optional KK / EN values.
- Full browser-level visual checks in all three languages have not been performed in this environment.
- Dependency installation did not complete within the available execution window, and the available Node.js runtime is `22.16.0`, below the engine minimums declared by some locked dependencies. Therefore ESLint, TypeScript, Vitest and production build results are not claimed for this continuation.
- No Supabase migrations, database changes, or GitHub pushes were performed.

### Notification delivery localization — 2026-12-23

- Added `src/lib/notificationI18n.ts` with AZ / KK / EN notification-title handling for known built-in system titles and localized email interface labels. Custom administrator-authored titles and user-authored notification bodies are intentionally preserved.
- In-app notification titles now follow the currently selected interface language.
- The language selector now persists the signed-in user's selected language in `notification_prefs.language`, including the language already active when the user signs in or the component mounts.
- Push delivery now localizes known built-in titles using the recipient's saved language. Email subject, kicker, action label, explanatory note, code/link instructions, HTML language attribute and footer are localized; user-authored message content remains unchanged.
- Added `supabase/migrations/20261223100000_notification_language.sql` to add and constrain the language column and extend the authenticated column-level grants. This migration is included in the archive but has **not** been applied to the live Supabase database.
- Added focused unit tests in `tests/notification-i18n.test.ts` for message/reply/read/guest titles, preservation of custom titles and localized email labels.
- Verification limitation: `npm ci --ignore-scripts --no-audit --no-fund` timed out; Node.js is `22.16.0`, below the minimum engine versions of several locked dependencies. Consequently TypeScript, Vitest, ESLint and production build have not been run successfully. Do not deploy the server changes until the migration is applied and the full CI suite passes.
