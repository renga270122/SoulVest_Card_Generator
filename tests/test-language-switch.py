"""Run with python3 tests/test-language-switch.py; requires Playwright and Chromium.
Set CARD_TEST_URL to test the published site instead of the local server.
"""
import asyncio
import os
import re
from playwright.async_api import async_playwright, expect

URL = os.environ.get('CARD_TEST_URL', 'http://localhost:8765/index.html')
LANGS = {'ta': r'[\u0B80-\u0BFF]', 'kn': r'[\u0C80-\u0CFF]',
         'hi': r'[\u0900-\u097F]', 'te': r'[\u0C00-\u0C7F]', 'ml': r'[\u0D00-\u0D7F]'}

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        for width in (1280, 390):
            context = await browser.new_context(viewport={'width': width, 'height': 900}, service_workers='block')
            page = await context.new_page()
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            await page.goto(URL)
            await page.locator('#eventType').select_option('birthday')
            await page.locator('#recipientName').fill('Ananya')
            await page.locator('#senderName').fill('Renga')
            await page.locator('.lang-chip[data-lang="en"]').first.click()
            await page.get_by_role('button', name='✨ Create my card').click()
            await page.locator('#svcLayouts').wait_for(timeout=30000)
            card = page.locator('#cardPreview')
            # Regression: New message puts an app-written wish into Your message.
            await page.evaluate('generateAnotherMessage()')
            for lang, script in LANGS.items():
                await page.locator(f'.lang-chip[data-lang="{lang}"]').first.click()
                await expect(card).to_have_attribute('lang', lang)
                await expect(card.locator('.svc-msg')).to_contain_text(re.compile(script))
                await expect(card.locator('.svc-sign strong')).to_have_text('Renga')
                assert re.search(script, await page.locator('#userMessage').input_value())
            await page.locator('.lang-chip[data-lang="en"]').first.click()
            await expect(card).to_have_attribute('lang', 'en')
            await expect(card.locator('.svc-msg')).to_contain_text('Ananya')
            # The user's own words must not be overwritten or silently called translated.
            await page.locator('#userMessage').fill('Remember our Goa trip!')
            await page.locator('.lang-chip[data-lang="ta"]').first.click()
            await expect(card.locator('.svc-msg')).to_have_text('Remember our Goa trip!')
            await expect(card).to_have_attribute('lang', 'ta')
            # Clearing custom text restores automatic wishes immediately.
            await page.locator('#userMessage').fill('')
            await page.locator('.lang-chip[data-lang="kn"]').first.click()
            await expect(card.locator('.svc-msg')).to_contain_text(re.compile(LANGS['kn']))
            assert not errors, errors
            print(f'PASS {width}px: six languages, suggested wishes, own words, sender preserved')
            await context.close()
        await browser.close()

asyncio.run(main())
