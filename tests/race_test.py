import os; os.makedirs('shots', exist_ok=True); PREVIEW = 'file://' + os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'build', 'preview.html')   # run from the repo root
"""Browser test for the turn-based race against a Kazen."""
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 1100, 'height': 860})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(PREVIEW); await pg.wait_for_timeout(300)
        print('picker:', await pg.inner_text('.rivalpick'))
        await pg.click('[data-act=rival][data-m=hard]'); await pg.wait_for_timeout(100)
        print('mode saved:', await pg.evaluate("localStorage.getItem('mamai-rival')"))
        await pg.click('[data-act=start]'); await pg.wait_for_timeout(1500)
        print('rival:', await pg.evaluate("R && [R.name, R.mode, R.round, R.stage, R.hand.length]"), '| banner:', await pg.inner_text('#turnb'))
        # play a weak hand so the round goes on, and watch the cousin's turn
        i = await pg.evaluate("S.hand[S.hand.length-1].id")
        await pg.click(f'.bc[data-id="{i}"]'); await pg.click('[data-act=play]')
        await pg.wait_for_function("ui.turn==='rival'", timeout=10000)
        await pg.wait_for_timeout(900)
        print('during rival turn: banner =', await pg.inner_text('#turnb'), '| rival cards on table:', await pg.locator('.bc.rival').count(), '| rtally on:', await pg.evaluate("document.getElementById('rtally').classList.contains('on')"))
        await pg.screenshot(path='shots/shot-race-turn.png')
        await pg.wait_for_function("!ui.busy", timeout=15000)
        print('after: banner =', await pg.inner_text('#turnb'), '| rival score', await pg.evaluate("R.score"), '| bar shows', await pg.inner_text('.rivalrow b'), '| rival cards left', await pg.locator('.bc.rival').count(), '| your hand', await pg.locator('.bc:not(.rival)').count())
        # the cousin wins: put them one hand away and play a weak hand
        await pg.evaluate("R.score = targetOf(R) - 1; ui.rShown = R.score; render()")
        i = await pg.evaluate("S.hand[S.hand.length-1].id")
        await pg.click(f'.bc[data-id="{i}"]'); await pg.click('[data-act=play]')
        await pg.wait_for_function("ui.screen==='lost' || (!ui.busy && ui.turn==='you')", timeout=15000)
        print('cousin wins ->', await pg.evaluate("[ui.screen, ui.lostTo]"))
        if await pg.evaluate("ui.screen") == 'lost':
            print('  heading:', await pg.inner_text('.sheet h2'), '| taunt:', await pg.inner_text('.taunt .speech'))
            await pg.screenshot(path='shots/shot-race-lost.png')
        # you win a round: payout shows what the cousin did
        await pg.click('[data-act=start]'); await pg.wait_for_timeout(1200)
        await pg.evaluate("S.score = targetOf(S) - 1; render()")
        ids = await pg.evaluate("S.hand.slice(0,5).map(c=>c.id)")
        for i in ids: await pg.click(f'.bc[data-id="{i}"]')
        await pg.click('[data-act=play]')
        await pg.wait_for_function("ui.screen==='payout'", timeout=15000)
        print('payout note:', await pg.inner_text('.rivalnote'))
        await pg.screenshot(path='shots/shot-race-payout.png')
        await pg.click('[data-act=market]'); await pg.wait_for_timeout(200); await pg.click('[data-act=next]'); await pg.wait_for_timeout(600)
        print('next round synced:', await pg.evaluate("[S.round, S.stage, R.round, R.stage, R.score, ui.turn]"))
        # Off means no rival at all
        await pg.click('[data-act=restart]'); await pg.wait_for_timeout(200)
        await pg.click('[data-act=rival][data-m=off]'); await pg.click('[data-act=start]'); await pg.wait_for_timeout(800)
        print('off -> R is', await pg.evaluate("R"), '| rival row', await pg.locator('.rivalrow').count(), '| banner on', await pg.evaluate("document.getElementById('turnb').classList.contains('on')"))
        print('errors', errs or 'none'); await b.close()
asyncio.run(main())
