"""Run with python3 tests/test-festival-designs.py; requires Playwright and Chromium.
Set CARD_TEST_URL to test the published site instead of the local server.
Set CARD_TEST_SHOTS to a folder to keep screenshots and downloads for a visual check.
"""
import asyncio
import os
import re
from playwright.async_api import async_playwright, expect

URL = os.environ.get('CARD_TEST_URL', 'http://localhost:8765/index.html')
SHOTS = os.environ.get('CARD_TEST_SHOTS')


async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        for width in (1280, 390):
            context = await browser.new_context(viewport={'width': width, 'height': 900}, service_workers='block', accept_downloads=True)
            page = await context.new_page()
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            await page.goto(URL)
            card = page.locator('#cardPreview')
            spot = page.locator('#spotlight')

            # Home screen leads with the next festival and follows the chosen language and design
            first = await page.evaluate('SV_I18N.upcoming(new Date())[0].event')
            await expect(spot.locator('.spot-cta')).to_have_attribute('data-event', first)
            await page.locator('.lang-chip[data-lang="ta"]').first.click()
            await expect(spot.locator('.spot-title')).to_have_text(re.compile(r'[\u0B80-\u0BFF]'))
            await expect(page.locator('#festivalCalendar .cal-item').first.locator('b')).to_have_text(re.compile(r'[\u0B80-\u0BFF]'))
            await page.locator('.lang-chip[data-lang="en"]').first.click()
            await spot.locator('.swatch[data-design="classic"]').click()
            await expect(spot).to_have_class(re.compile('svc-d-classic'))
            await expect(card).to_have_class(re.compile('svc-d-classic'))
            await expect(page.locator('#festivalCalendar .cal-item').first).to_have_class(re.compile('svc-d-classic'))
            await spot.locator('.swatch[data-design="festive"]').click()
            if SHOTS: await page.screenshot(path=f'{SHOTS}/{width}-home.png')

            # The spotlight button starts that festival's card
            await spot.locator('.spot-cta').click()
            await expect(page.locator('#eventType')).to_have_value(first)

            # Collection tile starts a Diwali card
            await page.locator('#festivalCalendar .cal-item[data-event="diwali"]').click()
            await expect(page.locator('#eventType')).to_have_value('diwali')
            await page.locator('#recipientName').fill('Ananya')
            await page.locator('#senderName').fill('Renga')
            await page.get_by_role('button', name='✨ Create my card').click()
            designs = page.locator('#svcDesigns')
            await expect(designs).to_be_visible(timeout=30000)
            await expect(card).to_have_class(re.compile('svc-d-festive'))
            assert await card.locator('img.svc-orn').count() >= 2

            for design in ('classic', 'glow', 'festive'):
                await designs.locator(f'button[data-design="{design}"]').click()
                await expect(card).to_have_class(re.compile('svc-d-' + design))
                await expect(card.locator('.svc-title')).to_contain_text('Ananya')
                for layout in ('letter', 'photo', 'poster'):
                    await page.locator(f'#svcLayouts button[data-layout="{layout}"]').click()
                    await expect(card).to_have_class(re.compile(f'svc-l-{layout}.*svc-d-{design}'))
                    if SHOTS: await card.screenshot(path=f'{SHOTS}/{width}-diwali-{design}-{layout}.png')
                await page.locator('#svcLayouts button[data-layout="letter"]').click()
                if width == 1280:
                    async with page.expect_download() as download:
                        await page.get_by_role('button', name='📥 Download PNG').click()
                    path = await (await download.value).path()
                    assert os.path.getsize(path) > 40000, 'PNG looks empty'
                    if SHOTS: await (await download.value).save_as(f'{SHOTS}/download-{design}.png')

            # Simple keeps the plain colours, and a colour style picked on purpose wins over a design
            await designs.locator('button[data-design="simple"]').click()
            await expect(card).not_to_have_class(re.compile('svc-fd'))
            await designs.locator('button[data-design="glow"]').click()
            await page.locator('details.more summary').click()
            await page.locator('.style-chip').first.click()
            await expect(card).not_to_have_class(re.compile('svc-fd'))
            await expect(designs.locator('button[data-design="simple"]')).to_have_attribute('aria-pressed', 'true')
            await designs.locator('button[data-design="festive"]').click()
            await expect(card).to_have_class(re.compile('svc-d-festive'))
            await expect(page.locator('.style-chip[aria-pressed="true"]')).to_have_count(0)

            # Language change keeps the design
            await page.locator('.form-section .lang-chip[data-lang="kn"]').click()
            await expect(card).to_have_attribute('lang', 'kn')
            await expect(card).to_have_class(re.compile('svc-d-festive'))
            if SHOTS: await card.screenshot(path=f'{SHOTS}/{width}-diwali-kn.png')
            await page.locator('.form-section .lang-chip[data-lang="en"]').click()

            # Other occasions have no festival designs
            await page.locator('#eventType').select_option('birthday')
            await page.get_by_role('button', name='✨ Create my card').click()
            await expect(card.locator('.svc-title')).to_contain_text('Birthday', timeout=30000)
            await expect(designs).to_be_hidden()
            await expect(card).not_to_have_class(re.compile('svc-fd'))

            overflow = await page.evaluate('document.documentElement.scrollWidth - window.innerWidth')
            assert overflow <= 0, f'page is {overflow}px wider than the screen'
            assert not errors, errors
            print(f'PASS {width}px: festival home screen, three designs in three layouts, downloads, style and language')
            await context.close()
        await browser.close()

asyncio.run(main())
