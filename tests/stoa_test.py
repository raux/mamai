import os; os.makedirs('shots', exist_ok=True); PREVIEW = 'file://' + os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'build', 'preview.html')   # run from the repo root
"""The Stoa: tap a card to buy it, the face-down card for new stock, the last card to leave."""
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        for name, kw in [('desk', dict(viewport={'width': 1280, 'height': 860})), ('phone', p.devices['iPhone 13'])]:
            ctx = await b.new_context(**kw); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(f'{name}: {e}'))
            tap = pg.tap if name == 'phone' else pg.click
            await pg.goto(PREVIEW); await pg.wait_for_timeout(300)
            await pg.evaluate("localStorage.setItem('mamai-tip-table','1')")
            await pg.click('[data-act=rival][data-m=off]'); await pg.click('[data-act=start]'); await pg.wait_for_timeout(1500)
            await pg.evaluate("""S.kina = 9; S.shop = [{kind:'stori', type:'pair', cost:3}, {kind:'wantok', id:'kumul_m', g:'m', cost:20}, {kind:'food', id:'sago', cost:5}, {kind:'wantok', id:'kina_f', g:'f', cost:6}];
              ui.screen = 'shop'; ui.toast = ''; render()"""); await pg.wait_for_timeout(200)
            print(name, 'no Buy / Reroll / Back buttons:', await pg.locator('.sheet button').count() == 0, '| price tags', await pg.locator('.item .pricetag').count())
            # too dear: shakes and says how many more
            await tap('.item[data-i="1"]'); await pg.wait_for_timeout(150)
            print(name, 'too dear:', await pg.evaluate("S.kina") == 9, '|', await pg.evaluate("ui.toast"), '| shook', await pg.locator('.item[data-i="1"].nope').count())
            # buy the Stori by tapping its card
            await tap('.item[data-i="0"]'); await pg.wait_for_timeout(150)
            print(name, 'tap card buys:', await pg.evaluate("[S.kina, S.levels.pair, S.shop[0].sold]"), '| sold tick', await pg.locator('.item[data-i="0"] .pricetag.sold').count())
            await tap('.item[data-i="0"]', force=True); await pg.wait_for_timeout(100)
            print(name, 'sold card does nothing:', await pg.evaluate("S.kina") == 6)
            # reroll card
            await tap('.scard.reroll'); await pg.wait_for_timeout(150)
            print(name, 'reroll card:', await pg.evaluate("S.kina"), '| items', await pg.locator('.item').count())
            await tap('.scard.reroll'); await pg.wait_for_timeout(150)
            print(name, 'reroll too dear:', await pg.evaluate("ui.toast"))
            # keyboard: Enter on a card
            await pg.evaluate("S.kina = 40; S.shop = [{kind:'stori', type:'flush', cost:3}]; render()")
            await pg.focus('.item[data-i="0"]'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(100)
            print(name, 'Enter buys:', await pg.evaluate("S.levels.flush"))
            # full guides: shows the full tag and explains
            await pg.evaluate("S.wantok = ['lepei','kumul_m','kina_f','kopi_f','mumu_m']; S.shop = [{kind:'wantok', id:'kundu_m', g:'m', cost:4}]; render()")
            await tap('.item[data-i="0"]'); await pg.wait_for_timeout(100)
            print(name, 'guides full:', await pg.locator('.pricetag.full').count(), '|', await pg.evaluate("ui.toast")[:40] if False else (await pg.evaluate("ui.toast"))[:45])
            # leave: the last card
            label = await pg.inner_text('.scard.go .nl'); await tap('.scard.go'); await pg.wait_for_timeout(600)
            print(name, 'leave card', repr(label), '-> screen', await pg.evaluate("ui.screen"), await pg.evaluate("LEVELS[S.stage].name"))
            # boss and PMV labels
            await pg.evaluate("S.stage = 1; S.shop = genShop(S); ui.screen = 'shop'; render()")
            print(name, 'before the boss:', await pg.inner_text('.scard.go .nl'), '| boss face', await pg.locator('.scard.go .nface').count())
            await pg.evaluate("S.stage = 2; render()")
            print(name, 'after the boss:', await pg.inner_text('.scard.go .nl'), '| bus', await pg.locator('.scard.go use[href="#i-bus"]').count())
            print(name, 'overflow', await pg.evaluate("[document.documentElement.scrollWidth-innerWidth, document.documentElement.scrollHeight-innerHeight]"))
            await ctx.close()
        print('errors', errs or 'none'); await b.close()
asyncio.run(main())
