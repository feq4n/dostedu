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
