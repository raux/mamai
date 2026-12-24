import os; os.makedirs('shots', exist_ok=True); PREVIEW = 'file://' + os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'build', 'preview.html')   # run from the repo root
"""Marks on cards and the 44 Bubus in the browser: preview and confirm a bundle in the Stoa, see it on the table,
play it and watch the scoring steps; held-card and twice-counting Bubus light up the right cards."""
import asyncio, sys
from playwright.async_api import async_playwright
D = 'shots/'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for name, opts in [('phone', p.devices['iPhone 13']), ('desk', {'viewport': {'width': 1280, 'height': 800}})]:
            for lang in ['en', 'ja']:
                ctx = await b.new_context(**opts, locale='ja-JP' if lang == 'ja' else 'en-US'); pg = await ctx.new_page()
                errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
                await pg.goto(PREVIEW); await pg.wait_for_timeout(300)
                await pg.click('[data-act=start]'); await pg.wait_for_timeout(2600)
                await pg.evaluate("S.kina=30; S.payout=roundPayout(S); ui.screen='shop'; S.shop=[{kind:'mark',mod:'paia',cost:5,cards:[9,29,49,69,8]},{kind:'wantok',id:'kundu_f',cost:6,g:'f'},{kind:'wantok',id:'trikangaru_m',cost:7,g:'m'},{kind:'mark',mod:'olkala',cost:5,cards:markChoices(S)}]; render()")
                await pg.wait_for_timeout(300); await pg.screenshot(path=f'{D}mk-{name}-{lang}-stoa.png')
                await pg.click('.item[data-i="0"]'); await pg.wait_for_timeout(300)
                n = await pg.locator('.markpick .card').count()
                await pg.screenshot(path=f'{D}mk-{name}-{lang}-pick.png')
                over = await pg.evaluate("document.documentElement.scrollHeight - innerHeight")
                cid = await pg.evaluate("S.shop[0].cards[0]")
                confirm = pg.locator('[data-act=markconfirm]')
                assert n == 5 and await confirm.is_disabled()
                for i, total in enumerate([5, 8, 10]):
                    await pg.locator('.markpick .card').nth(i).click()
                    assert await pg.locator('.mark-total .tk').inner_text() == str(total)
                assert await pg.locator('.markpick .card:disabled').count() == 2
                assert await pg.evaluate('S.kina === 30 && !S.shop[0].sold && !Object.keys(S.mods).length')
                await pg.locator('.markpick .card').nth(2).click()
                assert await pg.locator('.mark-total .tk').inner_text() == '8'
                await confirm.click(); await pg.wait_for_timeout(300)
                assert await pg.evaluate("S.kina === 22 && S.shop[0].sold && S.mods[9] === 'paia' && S.mods[29] === 'paia' && !S.mods[49]")
                print(name, lang, 'picker cards', n, '| overflow', over, '| painted', await pg.evaluate(f"S.mods[{cid}]"), '| tusks', await pg.evaluate("S.kina"), '| toast', await pg.evaluate("ui.toast"))
                await pg.click('.item[data-i="1"]'); await pg.click('.item[data-i="2"]'); await pg.wait_for_timeout(200)
                # put the marked card in hand, plus Q and K to hold
                await pg.evaluate(f"""(()=>{{ nextRound(S); ui.screen='play'; const ids=[{cid}, 12, 13, 33, 34]; const all=[...S.deck,...S.hand]; S.hand=ids.map(i=>all.find(c=>c.id===i)).concat(S.hand.filter(c=>!ids.includes(c.id)).slice(0,3)); S.deck=all.filter(c=>!S.hand.includes(c)); S.sel=new Set([{cid}]); ui.boardBuilt=false; render(); }})()""")
                await pg.wait_for_timeout(700)
                await pg.screenshot(path=f'{D}mk-{name}-{lang}-table.png')
                marked = await pg.locator('.bc .card .mk').count()
                steps = await pg.evaluate("playHand(S).res.steps.map(s=>s.k+(s.held?'(held)':'')).join(',')")
                await pg.click('#zone') if await pg.locator('#zone').count() else await pg.evaluate("doPlay()")
                await pg.wait_for_timeout(2600); await pg.screenshot(path=f'{D}mk-{name}-{lang}-scoring.png')
                await pg.wait_for_function("!ui.busy", timeout=20000)
                print(name, lang, 'marked on table', marked, '| steps', steps, '| errors', errs or 'none')
                await ctx.close()
        await b.close()
asyncio.run(main())
