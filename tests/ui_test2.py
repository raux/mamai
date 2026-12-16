import os; os.makedirs('shots', exist_ok=True); PREVIEW = 'file://' + os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'build', 'preview.html')   # run from the repo root
import asyncio, json
from playwright.async_api import async_playwright

URL = PREVIEW
errors = []
BOT = """() => { let best=null; const h=S.hand, n=h.length;
  for (let m=1;m<(1<<n);m++){ let bits=0; for(let i=0;i<n;i++) if(m&(1<<i)) bits++; if(bits>5) continue;
    const cs=h.filter((_,i)=>m&(1<<i)); const r=computeScore(cs,S); if(!best||r.total>best.t) best={t:r.total,ids:cs.map(c=>c.id)}; }
  S.sel=new Set(best.ids); render(); }"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()

        # 1. normal motion: a scoring frame with Wantok in the bilum
        pg = await (await b.new_context(viewport={'width': 1180, 'height': 860})).new_page()
        pg.on('pageerror', lambda e: errors.append(f'pageerror: {e}'))
        await pg.goto(URL)
        await pg.click('[data-act=start]')
        await pg.evaluate("(() => { S.wantok = ['kundu_m','kumul_m','mumu_m','famili_f']; S.levels.pair = 2; render(); })()")
        await pg.evaluate(BOT)
        await pg.screenshot(path='shots/shot-ready.png')
        await pg.click('[data-act=play]')
        await pg.wait_for_timeout(2300)
        await pg.screenshot(path='shots/shot-scoring2.png')
        await pg.wait_for_function("!ui.busy", timeout=30000)

        # 2. reduced motion: play the whole game with a bot, through payout and market
        ctx = await b.new_context(viewport={'width': 1180, 'height': 860}, reduced_motion='reduce')
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: errors.append(f'pageerror2: {e}'))
        await pg.goto(URL)
        await pg.click('[data-act=start]')
        seen = set(); won_rounds = 0; end = None
        for step in range(600):
            screen = await pg.evaluate("ui.screen")
            if screen == 'play':
                await pg.evaluate(BOT)
                await pg.click('[data-act=play]')
                await pg.wait_for_function("!ui.busy", timeout=30000)
            elif screen == 'payout':
                if 'payout' not in seen: await pg.screenshot(path='shots/shot-payout.png'); seen.add('payout')
                await pg.click('[data-act=market]')
            elif screen == 'shop':
                if 'shop' not in seen: await pg.screenshot(path='shots/shot-shop.png'); seen.add('shop')
                for _ in range(4):
                    buy = pg.locator('.item.can')
                    if not await buy.count(): break
                    await buy.first.click()          # the page re-renders after each buy, so look the buttons up again
                    await pg.wait_for_timeout(30)
                await pg.click('[data-act=next]')
                won_rounds += 1
            elif screen == 'pmv':
                if 'pmv' not in seen: await pg.screenshot(path='shots/shot-pmv.png'); seen.add('pmv')
                await pg.locator('[data-act=choose]:not([disabled])').last.click()
            elif screen in ('lost', 'won'):
                await pg.screenshot(path=f'shots/shot-end-{screen}.png'); end = screen
                print('end detail:', await pg.evaluate("JSON.stringify({round: S.round, stage: S.stage, score: S.score, target: targetOf(S), lostTo: ui.lostTo, rival: R && R.score, mode: ui.rivalMode})")); break
        print(json.dumps({'rounds_cleared_via_shop': won_rounds, 'end': end}))
        # hands overlay
        await pg.click('[data-act=start]')
        await pg.click('[data-act=hands]')
        await pg.screenshot(path='shots/shot-hands.png')
        await b.close()

asyncio.run(main())
print('errors:', errors if errors else 'none')
