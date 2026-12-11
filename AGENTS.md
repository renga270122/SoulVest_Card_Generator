# Card Generator architecture
- Track app-written suggestions separately from personal text in app.js so language switching rewrites generated wishes without erasing the sender's own words.
- Update completed cards synchronously when the language changes; do not request a new image or AI message for a language-only change.
- Run tests/test-language-switch.py with Playwright and Chromium for language-switch regressions; CARD_TEST_URL selects a local or published site.
- Keep festival colours and ornaments in designs.js (window.SV_DESIGNS) and draw both the card and the home screen from it, so a festival looks the same everywhere.
- Draw card ornaments as img elements with inline SVG addresses, since the PNG and PDF export only copies what is in the card element.
- A colour style or interest colours the sender picked on purpose override the festival design; picking a design clears them, so the latest choice wins.
- Run tests/test-festival-designs.py with Playwright and Chromium after changing designs, layouts or the home screen; CARD_TEST_URL selects a local or published site.
- Keep whole-interface translations in ui.js, keyed by their English source text; call SV_UI.apply from the language selector and SV_UI.translate after synchronous dynamic rendering so controls and status messages follow the selected language without changing user-entered text.
- Run tests/test-full-interface-language.py with Playwright and Chromium after changing interface translations; CARD_TEST_URL selects a local or published site.
