import os; os.makedirs('shots', exist_ok=True); PREVIEW = 'file://' + os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'build', 'preview.html')   # run from the repo root
"""Browser test for kaikai, the Wantok bonus and the PMV ride."""
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for name, ctxargs in (('desk', {'viewport': {'width': 1366, 'height': 768}, 'device_scale_factor': 2}), ('phone', p.devices['iPhone 15'])):
            ctx = await b.new_context(**ctxargs); pg = await ctx.new_page()
            errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            click = (lambda sel, **k: pg.tap(sel, **k)) if name == 'phone' else (lambda sel, **k: pg.click(sel, **k))
            await pg.goto(PREVIEW); await pg.wait_for_timeout(300)
            await click('[data-act=rival][data-m=easy]'); await click('[data-act=start]'); await pg.wait_for_timeout(2700)
            # kaikai and a Highlands set
            await pg.evaluate("S.food=['sago','mumu']; S.wantok=['lepei','kumul_m','kopi_f','kundu_m']; S.gender={lepei:'m',kumul_m:'m',kopi_f:'f',kundu_m:'m'}; render()")
            await pg.wait_for_timeout(300)
            print(name, 'pocket buttons:', await pg.locator('.pocket .food:not(.empty)').count(), '| set chip:', await pg.inner_text('.bilum-label .set'), '| lit badges:', await pg.locator('.wt .rg.on').count())
            h0 = await pg.evaluate("S.handsLeft"); await click('.pocket .food[data-i="0"]'); await pg.wait_for_timeout(200)
            print(name, 'ate sago: hands', h0, '->', await pg.evaluate("S.handsLeft"), '| toast:', await pg.evaluate("ui.toast"))
            await click('.pocket .food[data-i="0"]'); await pg.wait_for_timeout(200)
            print(name, 'ate mumu: feast', await pg.evaluate("S.feast"), '| play glows:', await pg.locator('.zone.feast').count())
            await pg.screenshot(path=f'shots/shot-f-{name}-play.png')
            ids = await pg.evaluate("S.hand.slice(0,2).map(c=>c.id)")
            for i in ids: await click(f'.bc[data-id="{i}"]', force=True)
            await click('[data-act=play]')
            await pg.wait_for_function("ui.anim && ui.anim.i >= ui.anim.res.steps.length - 1", timeout=15000)
            steps = await pg.evaluate("ui.anim.res.steps.filter(s=>s.k==='region'||s.k==='food').map(s=>stepText(s, ui.anim.res, ui.anim.played))")
            print(name, 'scoring lines:', steps)
            await pg.wait_for_function("!ui.busy", timeout=20000)
            print(name, 'feast used up:', not await pg.evaluate("S.feast"))
            # the Stoa sells kaikai and marks Chiefs that match your regions
            await pg.evaluate("S.kina=40; S.stage=2; S.payout=roundPayout(S); ui.slot=null; ui.screen='payout'; render()"); await pg.wait_for_timeout(200)
            await click('[data-act=market]'); await pg.wait_for_timeout(300)
            await pg.evaluate("S.shop=[{kind:'wantok',id:'mumu_m',cost:6,g:'m'},{kind:'wantok',id:'kina_f',cost:5,g:'f'},{kind:'food',id:'kulau',cost:3},{kind:'stori',type:'pair',cost:3}]; render()"); await pg.wait_for_timeout(200)
            print(name, 'stoa food item:', await pg.locator('.item h4', has_text='Kaikai').count(), '| matching region marks:', await pg.locator('.item h4 .reg.match').count())
            await pg.screenshot(path=f'shots/shot-f-{name}-stoa.png', full_page=True)
            # the PMV ride after the boss
            await click('[data-act=next]'); await pg.wait_for_timeout(300)
            print(name, 'screen after the boss Stoa:', await pg.evaluate("ui.screen"), '| event:', await pg.inner_text('.pmv h2'), '| overflow', await pg.evaluate("document.documentElement.scrollHeight-innerHeight"))
            await pg.screenshot(path=f'shots/shot-f-{name}-pmv.png')
            await pg.evaluate("ui.event = PMV_EVENTS.find(e=>e.id==='singsing'); render()")
            await click('[data-act=choose][data-i="0"]'); await pg.wait_for_timeout(600)
            d = await pg.evaluate("derived(S).hands")
            print(name, 'after singsing: market', await pg.evaluate("[S.round,S.stage]"), '| hands', await pg.evaluate("S.handsLeft"), 'vs normal', d)
            print(name, 'errors', errs or 'none'); await ctx.close()
        await b.close()
asyncio.run(main())
