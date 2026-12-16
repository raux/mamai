import os; os.makedirs('shots', exist_ok=True); PREVIEW = 'file://' + os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'build', 'preview.html')   # run from the repo root
"""Get the app: button on the site only, native prompt when the browser offers one, picture steps otherwise."""
import asyncio
from playwright.async_api import async_playwright
U = 'http://localhost:8123/mamai/'; D = 'shots/'
FAKE_PROMPT = """window.__prompted = 0; const e = new Event('beforeinstallprompt', { cancelable: true });
e.prompt = () => { window.__prompted++; return Promise.resolve(); }; e.userChoice = Promise.resolve({ outcome: 'accepted' }); dispatchEvent(e);"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        async def page(kw, init=None, url=U):
            ctx = await b.new_context(**kw); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
            if init: await pg.add_init_script(init)
            await pg.goto(url); await pg.wait_for_timeout(400); return ctx, pg
        # 1. the Claude preview (no manifest): no button
        ctx, pg = await page(dict(viewport={'width': 1280, 'height': 860}), url=PREVIEW)
        print('preview: button', await pg.locator('[data-act=getapp]').count()); await ctx.close()
        # 2. Chrome desktop with an install prompt: the button opens the browser's own box
        ctx, pg = await page(dict(viewport={'width': 1280, 'height': 860}))
        await pg.evaluate(FAKE_PROMPT)
        print('chrome: button on start screen', await pg.locator('.hero [data-act=getapp]').count())
        await pg.screenshot(path=D + 'getapp-desk-title.png')
        await pg.click('[data-act=getapp]'); await pg.wait_for_timeout(200)
        print('chrome: native prompt shown', await pg.evaluate('__prompted'), '| our sheet', await pg.locator('.appsheet').count(), '| button gone after accepting', await pg.locator('[data-act=getapp]').count() == 0)
        await ctx.close()
        # 3. desktop with no prompt yet: steps for the address bar
        ctx, pg = await page(dict(viewport={'width': 1280, 'height': 860}))
        await pg.click('[data-act=getapp]'); await pg.wait_for_timeout(200)
        print('desktop no prompt:', (await pg.inner_text('.appsheet ol')).replace('\n', ' / ')); await ctx.close()
        # 4. iPhone: Share -> Add to Home Screen
        ctx, pg = await page(p.devices['iPhone 13'])
        await pg.click('[data-act=getapp]'); await pg.wait_for_timeout(250)
        print('iphone:', (await pg.inner_text('.appsheet ol')).replace('\n', ' / '))
        print('iphone sheet fits:', await pg.evaluate("(() => { const r = document.querySelector('.appsheet').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.right <= innerWidth; })()"))
        await pg.screenshot(path=D + 'getapp-iphone-sheet.png')
        await pg.click('.appsheet [data-act=closeov]'); await pg.wait_for_timeout(150)
        print('iphone: closed', await pg.locator('.appsheet').count() == 0)
        await pg.screenshot(path=D + 'getapp-iphone-title.png')
        # in the game menu (the list button)
        await pg.click('[data-act=start]'); await pg.wait_for_timeout(1200); await pg.click('[data-act=hands]'); await pg.wait_for_timeout(200)
        print('iphone: in the hands menu', await pg.locator('.modal [data-act=getapp]').count())
        await pg.screenshot(path=D + 'getapp-iphone-menu.png')
        await pg.click('.modal [data-act=getapp]'); await pg.wait_for_timeout(200)
        print('iphone: menu button opens steps', await pg.locator('.appsheet').count()); await ctx.close()
        # 5. Android without a prompt (e.g. Samsung Internet)
        ctx, pg = await page(p.devices['Pixel 7'])
        await pg.click('[data-act=getapp]'); await pg.wait_for_timeout(200)
        print('android:', (await pg.inner_text('.appsheet ol')).replace('\n', ' / ')); await ctx.close()
        # 6. already running as the installed app: no button
        ctx, pg = await page(p.devices['iPhone 13'], init="Object.defineProperty(navigator, 'standalone', { get: () => true });")
        print('installed app: button', await pg.locator('[data-act=getapp]').count()); await ctx.close()
        print('errors', errs or 'none'); await b.close()
asyncio.run(main())
