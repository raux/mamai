import os; os.makedirs('shots', exist_ok=True); PREVIEW = 'file://' + os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'build', 'preview.html')   # run from the repo root
"""Every amount of money shows as pig tusks: no '$' left anywhere a player can see."""
import asyncio
from playwright.async_api import async_playwright
SCAN = "(() => { const t = document.body.innerText; const i = t.indexOf('$'); return i < 0 ? null : t.slice(Math.max(0, i - 30), i + 20); })()"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 1100, 'height': 860}, device_scale_factor=2)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(PREVIEW); await pg.wait_for_timeout(300)
        found = {}
        found['title'] = await pg.evaluate(SCAN)
        await pg.click('[data-act=rival][data-m=off]'); await pg.click('[data-act=start]'); await pg.wait_for_timeout(2600)
        await pg.evaluate("S.wantok=['lepei','kokonas_f','toksave_f','kina_f']; S.gender={lepei:'m',kokonas_f:'f',toksave_f:'m',kina_f:'f'}; S.kina=17; render()")
        found['play'] = await pg.evaluate(SCAN)
        await pg.click('.wt[data-id="toksave_f"]'); await pg.wait_for_timeout(200)
        found['chief'] = await pg.evaluate(SCAN)
        await pg.screenshot(path='shots/shot-tusk-chief.png')
        await pg.click('.wt[data-id="toksave_f"]')
        await pg.evaluate("S.score = targetOf(S) - 1; render()")
        ids = await pg.evaluate("S.hand.slice(0,5).map(c=>c.id)")
        for i in ids: await pg.click(f'.bc[data-id="{i}"]')
        await pg.click('[data-act=play]'); await pg.wait_for_function("ui.screen==='payout'", timeout=15000)
        await pg.click('.masin'); await pg.wait_for_timeout(300)
        found['payout'] = await pg.evaluate(SCAN)
        await pg.screenshot(path='shots/shot-tusk-payout.png')
        await pg.click('[data-act=market]'); await pg.wait_for_timeout(300)
        found['stoa'] = await pg.evaluate(SCAN)
        await pg.screenshot(path='shots/shot-tusk-stoa.png')
        await pg.evaluate("say('Lepei sold for $0')"); await pg.wait_for_timeout(100)
        found['toast'] = await pg.evaluate(SCAN)
        await pg.evaluate("ui.screen='lost'; ui.tauntI=null; pickTaunt(); render()"); found['lost'] = await pg.evaluate(SCAN)
        bad = {k: v for k, v in found.items() if v}
        print('dollar signs left:', bad or 'none'); print('errors', errs or 'none')
        await b.close()
asyncio.run(main())
