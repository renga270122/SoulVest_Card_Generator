"""Verify that the selected language applies to the complete main interface.

Run against a local server or the published site:
  CARD_TEST_URL=http://127.0.0.1:4173 python3 tests/test-full-interface-language.py
"""
import asyncio
import os
from pathlib import Path
from playwright.async_api import async_playwright

BASE = os.environ.get("CARD_TEST_URL", "http://127.0.0.1:4173").rstrip("/")
SHOTS = Path(os.environ.get("CARD_TEST_SHOTS", "/tmp/browser/full-interface-language"))
SHOTS.mkdir(parents=True, exist_ok=True)

EXPECTED = {
    "en": {"nav": "How it works", "create": "Create your card", "language": "Card language", "occasion": "Occasion", "name": "Who is it for?", "button": "Create my card", "birthday": "Birthday", "layout": "Layout", "letter": "Letter", "success": "Card generated successfully!", "faq": "Questions, answered."},
    "ta": {"nav": "இது எப்படி செயல்படுகிறது", "create": "உங்கள் அட்டையை உருவாக்குங்கள்", "language": "அட்டையின் மொழி", "occasion": "நிகழ்வு", "name": "இது யாருக்காக?", "button": "என் அட்டையை உருவாக்கு", "birthday": "பிறந்தநாள்", "layout": "அமைப்பு", "letter": "கடிதம்", "success": "அட்டை வெற்றிகரமாக உருவாக்கப்பட்டது!", "faq": "கேள்விகளுக்கான பதில்கள்."},
    "kn": {"nav": "ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ", "create": "ನಿಮ್ಮ ಕಾರ್ಡ್ ಮಾಡಿ", "language": "ಕಾರ್ಡಿನ ಭಾಷೆ", "occasion": "ಸಂದರ್ಭ", "name": "ಇದು ಯಾರಿಗಾಗಿ?", "button": "ನನ್ನ ಕಾರ್ಡ್ ಮಾಡಿ", "birthday": "ಹುಟ್ಟುಹಬ್ಬ", "layout": "ವಿನ್ಯಾಸ", "letter": "ಪತ್ರ", "success": "ಕಾರ್ಡ್ ಯಶಸ್ವಿಯಾಗಿ ತಯಾರಾಯಿತು!", "faq": "ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಗಳು."},
    "hi": {"nav": "यह कैसे काम करता है", "create": "अपना कार्ड बनाएँ", "language": "कार्ड की भाषा", "occasion": "अवसर", "name": "यह किसके लिए है?", "button": "मेरा कार्ड बनाएँ", "birthday": "जन्मदिन", "layout": "लेआउट", "letter": "पत्र", "success": "कार्ड सफलतापूर्वक बन गया!", "faq": "आपके प्रश्नों के उत्तर।"},
    "te": {"nav": "ఇది ఎలా పనిచేస్తుంది", "create": "మీ కార్డ్ తయారుచేయండి", "language": "కార్డ్ భాష", "occasion": "సందర్భం", "name": "ఇది ఎవరికోసం?", "button": "నా కార్డ్ తయారుచేయండి", "birthday": "పుట్టినరోజు", "layout": "లేఅవుట్", "letter": "లేఖ", "success": "కార్డ్ విజయవంతంగా తయారైంది!", "faq": "ప్రశ్నలు, సమాధానాలు."},
    "ml": {"nav": "ഇത് എങ്ങനെ പ്രവർത്തിക്കുന്നു", "create": "നിങ്ങളുടെ കാർഡ് ഉണ്ടാക്കുക", "language": "കാർഡിന്റെ ഭാഷ", "occasion": "അവസരം", "name": "ഇത് ആർക്കുവേണ്ടിയാണ്?", "button": "എന്റെ കാർഡ് ഉണ്ടാക്കുക", "birthday": "ജന്മദിനം", "layout": "ലേഔട്ട്", "letter": "കത്ത്", "success": "കാർഡ് വിജയകരമായി ഉണ്ടായി!", "faq": "ചോദ്യങ്ങൾക്ക് ഉത്തരങ്ങൾ."},
}


async def select_language(page, lang):
    await page.locator(f'.hero .lang-chip[data-lang="{lang}"]').click()
    await page.wait_for_function(f'document.documentElement.lang === "{lang}"')


async def assert_static_ui(page, lang):
    expected = EXPECTED[lang]
    assert await page.locator('.top nav a[href="#how"]').inner_text() == expected["nav"]
    assert await page.locator('#createTitle').inner_text() == expected["create"]
    assert expected["language"] in await page.locator('#formLangLabel').inner_text()
    assert expected["occasion"] in await page.locator('label[for="eventType"]').inner_text()
    assert expected["name"] in await page.locator('label[for="recipientName"]').inner_text()
    assert expected["button"] in await page.locator('button.generate').inner_text()
    assert await page.locator('#eventType option[value="birthday"]').inner_text() == expected["birthday"]
    assert await page.locator('#faqTitle').inner_text() == expected["faq"]
    assert await page.locator('#recipientName').get_attribute('placeholder') != 'e.g. Priya' or lang == 'en'
    assert await page.locator('html').get_attribute('data-ui-lang') == lang
    assert not await page.evaluate('document.documentElement.scrollWidth > window.innerWidth + 1'), f'{lang}: horizontal overflow'
    if lang != 'en':
        assert 'In ' not in await page.locator('#upcomingFestivals').inner_text()
        assert await page.locator('#upcomingFestivals .f-name').first.inner_text() != 'New Year'


async def run_viewport(browser, width, height, label):
    context = await browser.new_context(viewport={"width": width, "height": height}, accept_downloads=True)
    page = await context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    await page.route('**/api/**', lambda route: route.abort())
    await page.goto(BASE + '/', wait_until='domcontentloaded')
    await page.wait_for_function('window.SV_UI && document.documentElement.dataset.uiLang')

    for lang in ['ta', 'kn', 'hi', 'te', 'ml', 'en']:
        await select_language(page, lang)
        await assert_static_ui(page, lang)
        print(label, lang, 'static interface OK')

    await select_language(page, 'ta')
    await page.reload(wait_until='domcontentloaded')
    await page.wait_for_function('document.documentElement.lang === "ta"')
    await assert_static_ui(page, 'ta')
    print(label, 'remembered language OK')

    await page.locator('.chip[data-event="birthday"]').first.click()
    await page.locator('#recipientName').fill('அனன்யா')
    await page.locator('#senderName').fill('ரெங்கா')
    await page.locator('details.more summary').click()
    assert 'வாசிப்பு' in await page.locator('#hobbiesContainer').inner_text()
    await page.locator('#personalNote').fill('இது எனது சொந்தக் குறிப்பு')
    await page.locator('button.generate').click()
    await page.locator('#exportButtons').wait_for(state='visible')
    assert 'அனன்யா' in await page.locator('#cardPreview').inner_text()
    assert 'இது எனது சொந்தக் குறிப்பு' in await page.locator('#cardPreview').inner_text()
    assert EXPECTED['ta']['layout'] in await page.locator('#svcLayouts').inner_text()
    assert EXPECTED['ta']['letter'] in await page.locator('#svcLayouts').inner_text()
    assert EXPECTED['ta']['success'] in await page.locator('#messageAlert').inner_text()
    print(label, 'dynamic card controls and status OK')

    own_words = 'இது நான் எழுதிய சொந்த வாழ்த்து'
    await page.locator('#userMessage').fill(own_words)
    for lang in ['kn', 'hi', 'te', 'ml', 'en', 'ta']:
        await select_language(page, lang)
        await assert_static_ui(page, lang)
        assert await page.locator('#userMessage').input_value() == own_words
    print(label, 'all languages preserve personal text OK')

    overflow = await page.evaluate('document.documentElement.scrollWidth > window.innerWidth + 1')
    assert not overflow, f'{label}: horizontal overflow'
    await page.evaluate('window.scrollTo(0, 0)')
    await page.screenshot(path=str(SHOTS / f'{label}-tamil.png'))
    assert not errors, errors
    await context.close()


async def main():
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(headless=True)
        await run_viewport(browser, 1280, 900, 'desktop')
        await run_viewport(browser, 390, 844, 'mobile')
        await browser.close()
    print('PASS: complete interface language switching on desktop and mobile')


asyncio.run(main())
