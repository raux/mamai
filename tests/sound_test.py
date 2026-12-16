import os; os.makedirs('shots', exist_ok=True); PREVIEW = 'file://' + os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'build', 'preview.html')   # run from the repo root
import asyncio
from playwright.async_api import async_playwright
INIT = """
window.__osc = 0; window.__noise = 0;
const AC = window.AudioContext;
const oc = AC.prototype.createOscillator, bs = AC.prototype.createBufferSource;
AC.prototype.createOscillator = function () { window.__osc++; return oc.call(this); };
AC.prototype.createBufferSource = function () { window.__noise++; return bs.call(this); };
"""
async def play_one(pg):
    ids = await pg.evaluate("S.hand.slice(0,5).map(c=>c.id)")
    for i in ids: await pg.click(f'.bc[data-id="{i}"]')
    await pg.click('[data-act=play]')
    await pg.wait_for_function("!ui.busy", timeout=20000)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width':1100,'height':900})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(INIT)
        await pg.goto(PREVIEW); await pg.wait_for_timeout(300)
        await pg.click('[data-act=start]'); await pg.wait_for_timeout(1200)
        print('ctx state', await pg.evaluate("sfx.on"), )
        await play_one(pg)
        a = await pg.evaluate("[__osc, __noise]"); print('sounds after a hand (osc, noise):', a)
        await pg.click('[data-act=sound]'); print('button:', await pg.inner_text('[data-act=sound]'))
        base = await pg.evaluate("[__osc, __noise]")
        if await pg.evaluate("ui.screen") == 'play':
            await play_one(pg)
            print('sounds while muted:', [x - y for x, y in zip(await pg.evaluate("[__osc, __noise]"), base)])
        print('stored pref:', await pg.evaluate("localStorage.getItem('mamai-sound')"))
        # a chief step and the win/lose cues
        await pg.click('[data-act=sound]')
        before = await pg.evaluate("__osc")
        await pg.evaluate("sfx.step({k:'wantok',m:4},0); sfx.step({k:'wantok',x:2},0); sfx.step({k:'card',debuffed:true},0); sfx.win(); sfx.lose(); sfx.total(true)")
        print('extra cues osc:', await pg.evaluate("__osc") - before)
        ph = await b.new_page(viewport={'width':390,'height':844})
        await ph.goto(PREVIEW); await ph.wait_for_timeout(300)
        await ph.click('[data-act=start]'); await ph.wait_for_timeout(900)
        print('phone overflow', await ph.evaluate("document.documentElement.scrollWidth - innerWidth"))
        await ph.locator('.bar').screenshot(path='shots/shot-sound-bar.png')
        print('errors', errs or 'none'); await b.close()
asyncio.run(main())
