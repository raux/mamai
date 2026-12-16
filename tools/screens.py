import os; os.makedirs('shots', exist_ok=True); PREVIEW = 'file://' + os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'build', 'preview.html')   # run from the repo root
import asyncio, sys
from playwright.async_api import async_playwright
D = 'shots/art-'; tag = sys.argv[1] if len(sys.argv) > 1 else 'v3'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        for dev, kw in [('phone', p.devices['iPhone 13']), ('desk', dict(viewport={'width': 1280, 'height': 860}))]:
            for theme in ['dark', 'light']:
                ctx = await b.new_context(**kw); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
                await pg.add_init_script(f"localStorage.setItem('mamai-theme','{theme}'); localStorage.setItem('mamai-lang','en'); localStorage.setItem('mamai-tip-table','1'); localStorage.setItem('mamai-touchtip2','1')")
                await pg.goto(PREVIEW); await pg.wait_for_timeout(300)
                await pg.click('[data-act=rival][data-m=easy]'); await pg.click('[data-act=start]'); await pg.wait_for_timeout(2600)
                await pg.evaluate("S.sel = new Set(S.hand.slice(0,2).map(c=>c.id)); S.discard = S.deck.splice(0,3); render()"); await pg.wait_for_timeout(500)
                await pg.screenshot(path=D + f'{tag}-{dev}-{theme}-play.png')
                if theme == 'dark':
                    await pg.evaluate("S.stage = 2; S.twist = curBoss(); ui.boardBuilt=false; render()"); await pg.wait_for_timeout(400)
                    await pg.locator('#aside').screenshot(path=D + f'{tag}-{dev}-boss.png')
                    await pg.evaluate("ui.event = PMV_EVENTS[1]; ui.screen='pmv'; render()"); await pg.wait_for_timeout(300)
                    await pg.screenshot(path=D + f'{tag}-{dev}-pmv.png')
                    await pg.evaluate("S.stage=1; S.twist=null; S.payout = roundPayout(S); S.payout.shell = 2; ui.screen='payout'; ui.slot={n:9, done:true}; render()"); await pg.wait_for_timeout(300)
                    await pg.screenshot(path=D + f'{tag}-{dev}-payout.png')
                await ctx.close()
        print('errors', errs or 'none'); await b.close()
asyncio.run(main())
