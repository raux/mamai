import os; os.makedirs('shots', exist_ok=True); PREVIEW = 'file://' + os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'build', 'preview.html')   # run from the repo root
import os
"""Does every screen fit on typical phones with no scrolling? Uses Playwright's real device profiles
(viewport = the visible area inside the browser, so Safari and Chrome bars are already taken off)."""
import asyncio, sys, json
from playwright.async_api import async_playwright
DEVICES = ['iPhone 15', 'iPhone 13', 'iPhone SE (3rd gen)', 'Pixel 5', 'Galaxy S24', 'Pixel 7', 'iPhone 15 Pro Max']
SHOTS = set(sys.argv[1:])
FIT = "(()=>({over: document.documentElement.scrollHeight - innerHeight, wide: document.documentElement.scrollWidth - innerWidth}))()"
async def check(pg, dev, screen, out):
    m = await pg.evaluate(FIT); out[screen] = m
    if dev in SHOTS or 'all' in SHOTS:
        await pg.screenshot(path=f'shots/fit-{dev.replace(" ", "_")}-{screen}.png')
async def main():
    fails = 0
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for dev in DEVICES:
            ctx = await b.new_context(**p.devices[dev], **({'locale': os.environ['LOCALE']} if os.environ.get('LOCALE') else {})); pg = await ctx.new_page()
            errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            out = {}
            await pg.goto(PREVIEW); await pg.wait_for_timeout(400)
            await check(pg, dev, 'title', out)
            await pg.tap('[data-act=start]'); await pg.wait_for_timeout(2600)     # wait for the boss greeting to clear
            await pg.evaluate("S.round=3; startRound(S); if (R) rivalStart(R, S); S.wantok=['lepei','kina_f','kumul_m','famili_f']; S.gender={lepei:'m',kina_f:'f',kumul_m:'m',famili_f:'f'}; ui.boardBuilt=false; render()")
            await pg.wait_for_timeout(900)
            await check(pg, dev, 'play', out)
            ids = await pg.evaluate("S.hand.slice(0,3).map(c=>c.id)")
            for i in ids: await pg.tap(f'.bc[data-id="{i}"]', force=True)
            await pg.wait_for_timeout(500); await check(pg, dev, 'picked', out)
            await pg.tap('.wt[data-id="kina_f"]'); await pg.wait_for_timeout(300); await check(pg, dev, 'chief', out)
            await pg.tap('.wt[data-id="kina_f"]'); await pg.wait_for_timeout(200)
            await pg.evaluate("S.stage=2; startRound(S); render()"); await pg.wait_for_timeout(700); await check(pg, dev, 'boss', out)
            ids = await pg.evaluate("S.hand.slice(0,3).map(c=>c.id)")
            for i in ids: await pg.tap(f'.bc[data-id="{i}"]', force=True)
            await pg.tap('[data-act=play]'); await pg.wait_for_timeout(2300); await check(pg, dev, 'scoring', out)
            if await pg.evaluate("!!R"):
                try:
                    await pg.wait_for_function("ui.turn==='rival'", timeout=12000); await pg.wait_for_timeout(1500); await check(pg, dev, 'rival', out)
                except Exception: pass
            await pg.wait_for_function("!ui.busy", timeout=20000); await pg.wait_for_timeout(600)
            await pg.evaluate("S.payout=roundPayout(S); ui.screen='payout'; render()"); await pg.wait_for_timeout(300); await check(pg, dev, 'payout', out)
            await pg.evaluate("S.kina=40"); await pg.tap('[data-act=market]'); await pg.wait_for_timeout(400); await check(pg, dev, 'stoa', out)
            await pg.evaluate("ui.screen='lost'; ui.tauntI=null; pickTaunt(); render()"); await pg.wait_for_timeout(300); await check(pg, dev, 'lost', out)
            await pg.evaluate("ui.screen='won'; render()"); await pg.wait_for_timeout(300); await check(pg, dev, 'won', out)
            await pg.evaluate("ui.screen='play'; ui.boardBuilt=false; ui.overlay='hands'; render()"); await pg.wait_for_timeout(300); await check(pg, dev, 'hands', out)
            bad = {k: v for k, v in out.items() if v['over'] > 0 or v['wide'] > 0}
            fails += len(bad)
            vp = p.devices[dev]['viewport']
            print(f"{dev:20s} {vp['width']}x{vp['height']}  " + ('all fit' if not bad else 'SCROLLS: ' + ', '.join(f"{k} +{v['over']}px" + (f" wide+{v['wide']}" if v['wide'] > 0 else '') for k, v in bad.items())) + (f"  errors: {errs}" if errs else ''))
            await ctx.close()
        await b.close()
    print('\nALL SCREENS FIT' if not fails else f'\n{fails} screen(s) need scrolling')
asyncio.run(main())
