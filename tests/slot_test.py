import os; os.makedirs('shots', exist_ok=True); PREVIEW = 'file://' + os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'build', 'preview.html')   # run from the repo root
"""Browser test for the Kina Masin payout."""
import asyncio
from playwright.async_api import async_playwright
INIT = "window.__s=[];const AC=window.AudioContext;const oc=AC.prototype.createOscillator;AC.prototype.createOscillator=function(){window.__s.push(1);return oc.call(this)};"
async def to_payout(pg):
    await pg.click('[data-act=rival][data-m=off]'); await pg.click('[data-act=start]'); await pg.wait_for_timeout(1500)
    await pg.evaluate("S.score = targetOf(S) - 1; S.kina = 12; render()")
    ids = await pg.evaluate("S.hand.slice(0,5).map(c=>c.id)")
    for i in ids: await pg.click(f'.bc[data-id="{i}"]', force=True)
    await pg.click('[data-act=play]')
    await pg.wait_for_function("ui.screen==='payout'", timeout=15000)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        for name, vp in (('desk', {'width': 1100, 'height': 860}), ('phone', None)):
            ctx = await (b.new_context(**p.devices['iPhone 15']) if not vp else b.new_context(viewport=vp, device_scale_factor=2))
            pg = await ctx.new_page(); await pg.add_init_script(INIT)
            errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(PREVIEW); await pg.wait_for_timeout(300)
            await to_payout(pg)
            await pg.wait_for_timeout(1500)
            st = await pg.evaluate("[ui.slot.n, ui.slot.done, document.querySelectorAll('.reel.spin').length, document.querySelector('[data-act=market]').disabled]")
            print(name, 'mid-spin: landed rows', st[0], 'done', st[1], 'spinning reels', st[2], 'collect disabled', st[3])
            await pg.screenshot(path=f'shots/shot-slot-{name}-spin.png')
            await pg.wait_for_function("ui.slot.done", timeout=10000); await pg.wait_for_timeout(500)
            print(name, 'done: win shows', await pg.evaluate("document.querySelector('.mwin .mv').getAttribute('aria-label')"), '| payout total', await pg.evaluate("S.payout.total"), '| button:', await pg.inner_text('[data-act=market]'), '| sounds', await pg.evaluate("__s.length"),
                  '| overflow', await pg.evaluate("document.documentElement.scrollHeight - innerHeight"))
            await pg.screenshot(path=f'shots/shot-slot-{name}-win.png')
            k0 = await pg.evaluate("S.kina"); await pg.click('[data-act=market]'); await pg.wait_for_timeout(200)
            print(name, 'collected:', k0, '->', await pg.evaluate("S.kina"), '| screen', await pg.evaluate("ui.screen"))
            # tap to skip on the next round
            await pg.click('[data-act=next]'); await pg.wait_for_timeout(1200)
            await pg.evaluate("S.score = targetOf(S) - 1; render()")
            ids = await pg.evaluate("S.hand.slice(0,5).map(c=>c.id)")
            for i in ids: await pg.click(f'.bc[data-id="{i}"]', force=True)
            await pg.click('[data-act=play]'); await pg.wait_for_function("ui.screen==='payout'", timeout=15000)
            await pg.wait_for_timeout(300); await pg.click('.masin'); await pg.wait_for_timeout(100)
            print(name, 'tap to skip -> done', await pg.evaluate("ui.slot.done"), '| errors', errs or 'none')
            await ctx.close()
        # reduced motion: no spinning at all
        ctx = await b.new_context(viewport={'width': 900, 'height': 800}, reduced_motion='reduce'); pg = await ctx.new_page()
        await pg.goto(PREVIEW); await pg.wait_for_timeout(300); await to_payout(pg)
        print('reduced motion: done at once', await pg.evaluate("ui.slot.done"), '| spinning reels', await pg.locator('.reel.spin').count())
        await b.close()
asyncio.run(main())
