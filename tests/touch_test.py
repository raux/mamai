import os; os.makedirs('shots', exist_ok=True); PREVIEW = 'file://' + os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'build', 'preview.html')   # run from the repo root
"""Touch test on a phone: taps with wobble, taps between cards, swipe to pick, hold to move."""
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(**p.devices['iPhone 15']); pg = await ctx.new_page()
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(PREVIEW); await pg.wait_for_timeout(300)
        await pg.tap('[data-act=rival][data-m=off]'); await pg.tap('[data-act=start]'); await pg.wait_for_timeout(2700)
        await pg.evaluate("S.sort='rank'; sortHand(S); render()"); await pg.wait_for_timeout(600)
        cdp = await ctx.new_cdp_session(pg)
        async def touch(kind, x, y):
            pts = [] if kind == 'touchEnd' else [{'x': x, 'y': y}]
            await cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': pts})
        # where each card's lane is (centre x of each slot) and a y inside the hand area
        info = await pg.evaluate("""(() => { const r = board.felt.getBoundingClientRect(); const ids = boardIds(), sl = handSlots(ids.length);
            return { ids, xs: sl.map(s => r.left + s.x), y: r.top + board.handY, below: r.top + board.handY + board.ch * 0.55 }; })()""")
        ids, xs, y = info['ids'], info['xs'], info['y']
        sel = lambda: pg.evaluate("[...S.sel]")
        # 1. a wobbly tap (moves 9px) still picks the card
        await touch('touchStart', xs[1], y); await touch('touchMove', xs[1] + 6, y + 7); await touch('touchEnd', 0, 0); await pg.wait_for_timeout(200)
        print('wobbly tap picks card 2:', (await sel()) == [ids[1]], '| order unchanged:', (await pg.evaluate("boardIds()")) == ids)
        # 2. a tap below the cards (in the card's lane) toggles it off again
        await touch('touchStart', xs[1], info['below']); await touch('touchEnd', 0, 0); await pg.wait_for_timeout(200)
        print('tap below the card un-picks it:', (await sel()) == [])
        # 3. swipe across cards 3..6 picks all four
        await touch('touchStart', xs[2], y)
        for k in range(2, 6):
            for f in (0.35, 0.7, 1.0): await touch('touchMove', xs[k] + (xs[min(k + 1, 7)] - xs[k]) * f * (1 if k < 5 else 0), y - 4)
        await touch('touchEnd', 0, 0); await pg.wait_for_timeout(200)
        s = await sel(); print('swipe picks cards 3-6:', sorted(s) == sorted(ids[2:6]), len(s))
        # 4. swipe further than 5 cards stops at five
        await touch('touchStart', xs[6], y); await touch('touchMove', xs[7], y); await touch('touchMove', xs[7] + 10, y); await touch('touchEnd', 0, 0); await pg.wait_for_timeout(200)
        print('never more than five:', len(await sel()) == 5)
        # 5. swiping from a picked card un-picks along the way
        await touch('touchStart', xs[2], y); await touch('touchMove', xs[3], y); await touch('touchMove', xs[4], y); await touch('touchEnd', 0, 0); await pg.wait_for_timeout(200)
        s = await sel(); print('swipe from a picked card un-picks:', not any(i in s for i in ids[2:5]), s)
        # 6. hold then drag moves a card to the other end
        await pg.evaluate("S.sel.clear(); render()"); await pg.wait_for_timeout(300)
        first = ids[0]
        await touch('touchStart', xs[0], y); await pg.wait_for_timeout(500)
        for k in range(1, 8): await touch('touchMove', xs[k], y - 20); await pg.wait_for_timeout(30)
        await touch('touchEnd', 0, 0); await pg.wait_for_timeout(400)
        order = await pg.evaluate("boardIds()")
        print('hold and drag moves the card to the end:', order[-1] == first, '| sort is manual:', await pg.evaluate("S.sort") == 'manual', '| nothing picked:', (await sel()) == [])
        print('tip shown once:', await pg.evaluate("localStorage.getItem('mamai-touchtip2')"))
        # 7. flick a card up: it is picked, nothing is played
        ids = await pg.evaluate("boardIds()"); zy = await pg.evaluate("board.felt.getBoundingClientRect().top + board.zoneY")
        hands0 = await pg.evaluate("S.handsLeft")
        await touch('touchStart', xs[1], y); await touch('touchMove', xs[1], y - 25); await touch('touchMove', xs[1] + 3, y - 50); await touch('touchEnd', 0, 0); await pg.wait_for_timeout(250)
        print('flick up picks the card:', (await sel()) == [ids[1]], '| not played:', await pg.evaluate("S.handsLeft") == hands0)
        # 8. flick it down: dropped
        await touch('touchStart', xs[1], y - 10); await touch('touchMove', xs[1], y + 20); await touch('touchMove', xs[1], y + 40); await touch('touchEnd', 0, 0); await pg.wait_for_timeout(250)
        print('flick down drops it:', (await sel()) == [])
        # 9. flick up and sweep sideways picks the run
        await touch('touchStart', xs[2], y); await touch('touchMove', xs[2], y - 22)
        for k in (3, 4): await touch('touchMove', xs[k], y - 26)
        await touch('touchEnd', 0, 0); await pg.wait_for_timeout(250)
        s = await sel(); print('flick up then across picks 3-5:', sorted(s) == sorted(ids[2:5]), s)
        # 10. swipe up into the play zone and back down: the zone lights, then nothing is played
        await touch('touchStart', xs[3], y)
        for f in (0.2, 0.45, 0.7, 1.0): await touch('touchMove', xs[3], y + (zy - y) * f)
        await pg.wait_for_timeout(60)
        aim = await pg.evaluate("[board.zone.classList.contains('aim'), board.felt.classList.contains('pulling'), getComputedStyle(board.felt).getPropertyValue('--pull')]")
        await pg.screenshot(path='shots/shot-swipe-aim.png')
        for f in (0.6, 0.2): await touch('touchMove', xs[3], y + (zy - y) * f)
        await pg.wait_for_timeout(60)
        aim2 = await pg.evaluate("board.zone.classList.contains('aim')")
        await touch('touchEnd', 0, 0); await pg.wait_for_timeout(300)
        print('zone lights up in the middle:', aim[0], '| cards follow:', aim[1], aim[2], '| back down turns it off:', not aim2, '| not played:', await pg.evaluate("S.handsLeft") == hands0, '| still picked 3:', len(await sel()) == 3)
        # 11. swipe up into the play zone and let go: the hand is played
        await touch('touchStart', xs[3], y)
        for f in (0.2, 0.45, 0.7, 1.0): await touch('touchMove', xs[3], y + (zy - y) * f)
        await touch('touchEnd', 0, 0); await pg.wait_for_timeout(200)
        busy = await pg.evaluate("ui.busy"); await pg.wait_for_function("!ui.busy", timeout=20000)
        print('swipe up into the zone plays the hand:', busy, await pg.evaluate("S.handsLeft") == hands0 - 1, '| zone glow cleared:', not await pg.evaluate("board.zone.classList.contains('aim') || board.felt.classList.contains('pulling')"))
        await pg.screenshot(path='shots/shot-touch.png')
        print('errors', errs or 'none'); await b.close()
asyncio.run(main())
