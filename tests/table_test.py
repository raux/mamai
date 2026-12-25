import os; os.makedirs('shots', exist_ok=True); PREVIEW = 'file://' + os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'build', 'preview.html')   # run from the repo root
"""The table is the controls: tap or drop on the middle to play, the red pile to discard, the bilum to sort."""
import asyncio
from playwright.async_api import async_playwright
U = PREVIEW; D = 'shots/'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        for name, kw in [('desk', dict(viewport={'width': 1280, 'height': 860})), ('phone', p.devices['iPhone 13'])]:
            ctx = await b.new_context(**kw); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(f'{name}: {e}'))
            await pg.goto(U); await pg.wait_for_timeout(300)
            await pg.click('[data-act=rival][data-m=off]'); await pg.click('[data-act=start]'); await pg.wait_for_timeout(2600)
            tap = pg.tap if name == 'phone' else pg.click
            print(name, 'button row gone:', await pg.locator('.actions .btn').count() == 0, '| tip:', (await pg.evaluate("ui.toast"))[:40])
            # nothing picked: tapping the middle just explains
            h0 = await pg.evaluate("S.handsLeft"); await tap('#zone'); await pg.wait_for_timeout(150)
            print(name, 'tap middle with nothing picked -> no play', await pg.evaluate("S.handsLeft") == h0, '|', (await pg.evaluate("ui.toast"))[:45])
            assert await pg.evaluate('''() => {
                const rect = s => document.querySelector(s).getBoundingClientRect();
                const drop = s => dropTarget(rect(s).left + rect(s).width / 2, rect(s).top + rect(s).height / 2, true);
                return rect('#deckpile').right < rect('#zone').left && rect('#zone').right < rect('#discpile').left &&
                    drop('#deckpile') === null && drop('#discpile') === 'discard';
            }''')
            # sort by tapping the bilum
            s0 = await pg.evaluate("S.sort"); await tap('#deckpile'); await pg.wait_for_timeout(200)
            print(name, 'tap bilum sorts:', s0, '->', await pg.evaluate("S.sort"))
            # pick two, the red pile and the middle light up
            ids = await pg.evaluate("boardIds()")
            for i in ids[:2]: await tap(f'.bc[data-id="{i}"]', force=True)
            await pg.wait_for_timeout(200)
            print(name, 'ready glow: middle', await pg.locator('#zone.ready').count(), '| red pile', await pg.locator('#discpile.ready').count())
            await pg.screenshot(path=D + f'table-{name}-ready.png')
            d0 = await pg.evaluate("S.discardsLeft"); await tap('#discpile'); await pg.wait_for_timeout(700)
            print(name, 'tap red pile discards:', d0, '->', await pg.evaluate("S.discardsLeft"), '| hand still 8:', len(await pg.evaluate("S.hand")) == 8)
            if name == 'desk':
                # drag a card onto the red pile, then drag one into the middle
                await pg.wait_for_timeout(500)
                ids = await pg.evaluate("boardIds()")
                box = await pg.locator(f'.bc[data-id="{ids[3]}"]').bounding_box(); pb = await pg.locator('#discpile').bounding_box()
                await pg.mouse.move(box['x'] + box['width'] / 2, box['y'] + 30); await pg.mouse.down()
                for f in (0.2, 0.5, 0.8, 1.0): await pg.mouse.move(box['x'] + (pb['x'] + pb['width'] / 2 - box['x']) * f, box['y'] + 30 + (pb['y'] + pb['height'] / 2 - box['y'] - 30) * f, steps=3)
                aimd = await pg.locator('#discpile.aim').count(); await pg.mouse.up(); await pg.wait_for_timeout(700)
                print(name, 'drag onto red pile: lit', aimd, '| discards', await pg.evaluate("S.discardsLeft"))
                ids = await pg.evaluate("boardIds()"); box = await pg.locator(f'.bc[data-id="{ids[2]}"]').bounding_box(); zb = await pg.locator('#zone').bounding_box()
                h1 = await pg.evaluate("S.handsLeft")
                await pg.mouse.move(box['x'] + box['width'] / 2, box['y'] + 30); await pg.mouse.down()
                for f in (0.3, 0.6, 1.0): await pg.mouse.move(box['x'] + box['width'] / 2 + (zb['x'] + zb['width'] / 2 - box['x']) * f * 0.5, box['y'] + 30 + (zb['y'] + zb['height'] / 2 - box['y'] - 30) * f, steps=3)
                aimz = await pg.locator('#zone.aim').count(); await pg.mouse.up(); await pg.wait_for_timeout(100)
                busy = await pg.evaluate("ui.busy"); await pg.wait_for_function("!ui.busy", timeout=20000)
                print(name, 'drag into middle: lit', aimz, '| played', busy, await pg.evaluate("S.handsLeft") == h1 - 1)
                # keyboard: Enter on the middle plays
                ids = await pg.evaluate("boardIds()"); await pg.click(f'.bc[data-id="{ids[0]}"]'); h2 = await pg.evaluate("S.handsLeft")
                await pg.focus('#zone'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(100); await pg.wait_for_function("!ui.busy", timeout=20000)
                print(name, 'Enter on the middle plays:', await pg.evaluate("S.handsLeft") == h2 - 1 or await pg.evaluate("ui.screen") != 'play')
            else:
                # swipe picked cards up onto the red pile
                await pg.wait_for_timeout(500)
                cdp = await ctx.new_cdp_session(pg)
                async def touch(kind, x, y): await cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [] if kind == 'touchEnd' else [{'x': x, 'y': y}]})
                info = await pg.evaluate("""(() => { const r = board.felt.getBoundingClientRect(), sl = handSlots(boardIds().length);
                  return { xs: sl.map(s => r.left + s.x), y: r.top + board.handY, px: r.left + board.disc.x, py: r.top + board.disc.y }; })()""")
                d1 = await pg.evaluate("S.discardsLeft")
                await touch('touchStart', info['xs'][4], info['y'])
                for f in (0.15, 0.4, 0.7, 1.0): await touch('touchMove', info['xs'][4] + (info['px'] - info['xs'][4]) * f, info['y'] + (info['py'] - info['y']) * f)
                await pg.wait_for_timeout(80); lit = await pg.locator('#discpile.aim').count()
                await pg.screenshot(path=D + 'table-phone-swipe-discard.png')
                await touch('touchEnd', 0, 0); await pg.wait_for_timeout(700)
                print(name, 'swipe up onto red pile: lit', lit, '| discards', d1, '->', await pg.evaluate("S.discardsLeft"))
                print(name, 'card size', await pg.evaluate("board.cw"), '| overflow', await pg.evaluate("document.documentElement.scrollHeight - innerHeight"))
            await ctx.close()
        print('errors', errs or 'none'); await b.close()
asyncio.run(main())
