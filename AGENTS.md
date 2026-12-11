# Card Generator architecture
- Track app-written suggestions separately from personal text in app.js so language switching rewrites generated wishes without erasing the sender's own words.
- Update completed cards synchronously when the language changes; do not request a new image or AI message for a language-only change.
- Run tests/test-language-switch.py with Playwright and Chromium for language-switch regressions; CARD_TEST_URL selects a local or published site.
