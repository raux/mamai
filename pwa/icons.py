import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for size in (512, 192, 180, 32):
            pg = await b.new_page(viewport={'width': 512, 'height': 512}, device_scale_factor=size / 512)
            await pg.goto('file:///home/claude/bilum/pwa/icon.html'); await pg.evaluate("document.fonts.ready"); await pg.wait_for_timeout(200)
            name = {512: 'icon-512.png', 192: 'icon-192.png', 180: 'apple-touch-icon.png', 32: 'favicon-32.png'}[size]
            await pg.locator('#i').screenshot(path=name, omit_background=True)
        await b.close()
asyncio.run(main())
