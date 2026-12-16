import os; os.makedirs('shots', exist_ok=True); PREVIEW = 'file://' + os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'build', 'preview.html')   # run from the repo root
import asyncio, json
from playwright.async_api import async_playwright
URL=PREVIEW
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs=[]
        pg = await (await b.new_context(viewport={'width':1180,'height':900}, device_scale_factor=1.5)).new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.goto(URL)
        await pg.click('[data-act=start]')
        await pg.wait_for_timeout(250)
        await pg.screenshot(path='shots/shot-b-deal.png')          # mid-deal
        await pg.wait_for_timeout(1500)
        n = await pg.evaluate("document.querySelectorAll('#cards .bc').length")
        print('cards on board', n, 'hand', await pg.evaluate("S.hand.length"))
        # pick three cards by really clicking them
        for i in (1,3,5):
            await pg.locator('#cards .bc').nth(i).click()
            await pg.wait_for_timeout(120)
        sel = await pg.evaluate("[...document.querySelectorAll('#cards .bc.sel')].length")
        anim = await pg.evaluate("getComputedStyle(document.querySelector('#cards .bc.sel .fid')).animationName")
        print('selected', sel, 'S.sel', await pg.evaluate("S.sel.size"), 'fidget animation:', anim)
        sway = await pg.evaluate("getComputedStyle(document.querySelector('#cards .bc:not(.sel) .fid')).animationName")
        print('idle animation:', sway)
        # hover tilt
        box = await pg.locator('#cards .bc').nth(6).bounding_box()
        await pg.mouse.move(box['x']+box['width']*.8, box['y']+box['height']*.2)
        await pg.wait_for_timeout(250)
        print('tilt ry:', await pg.evaluate("document.querySelectorAll('#cards .bc')[6]._tilt.style.getPropertyValue('--ry')"))
        await pg.screenshot(path='shots/shot-b-select.png')
        # drag the first card to the far right
        before = await pg.evaluate("S.hand.map(c=>c.id)")
        b0 = await pg.locator('#cards .bc').nth(0).bounding_box()
        b7 = await pg.locator('#cards .bc').nth(7).bounding_box()
        await pg.mouse.move(b0['x']+30, b0['y']+40); await pg.mouse.down()
        await pg.mouse.move(b0['x']+120, b0['y']+30, steps=6)
        await pg.mouse.move(b7['x']+60, b7['y']+30, steps=10)
        await pg.screenshot(path='shots/shot-b-drag.png')
        await pg.mouse.up(); await pg.wait_for_timeout(500)
        after = await pg.evaluate("S.hand.map(c=>c.id)")
        print('sort mode', await pg.evaluate("S.sort"), 'moved first card to', after.index(before[0]), 'of', len(after))
        # play: cards fly to the zone
        await pg.click('[data-act=play]')
        await pg.wait_for_timeout(1100)
        zone = await pg.evaluate("(() => { const z=document.querySelector('#zone').getBoundingClientRect(); return [...document.querySelectorAll('#cards .bc.in-zone')].map(e=>{const r=e.getBoundingClientRect(); return (r.top+r.height/2>z.top && r.top+r.height/2<z.bottom)}) })()")
        print('cards in zone', len(zone), 'inside zone box', all(zone))
        await pg.screenshot(path='shots/shot-b-play.png')
        await pg.wait_for_timeout(1800)
        await pg.screenshot(path='shots/shot-b-score.png')
        await pg.wait_for_function("!ui.busy", timeout=30000)
        await pg.wait_for_timeout(1400)
        print('after play: board cards', await pg.evaluate("document.querySelectorAll('#cards .bc:not(.exiting)').length"), 'hand', await pg.evaluate("S.hand.length"), 'exiting left', await pg.evaluate("document.querySelectorAll('#cards .bc.exiting').length"))
        await pg.screenshot(path='shots/shot-b-after.png')
        # sixth card picks shake
        ids = await pg.evaluate("S.hand.map(c=>c.id)")
        for i in range(6): await pg.locator('#cards .bc').nth(i).click(); await pg.wait_for_timeout(60)
        print('six clicks ->', await pg.evaluate("S.sel.size"), 'selected, nope class seen:', await pg.evaluate("!!document.querySelector('#cards .bc.nope') || 'timer'"))
        # discard: gone cards go to the pile
        await pg.click('[data-act=discard]'); await pg.wait_for_timeout(300)
        await pg.screenshot(path='shots/shot-b-discard.png')
        await pg.wait_for_timeout(1200)
        print('discard pile', await pg.evaluate("S.discard.length"), 'hand', await pg.evaluate("S.hand.length"), 'els', await pg.evaluate("document.querySelectorAll('#cards .bc:not(.exiting)').length"))
        # phone
        m = await (await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True)).new_page()
        m.on('pageerror', lambda e: errs.append('m '+str(e)))
        await m.goto(URL); await m.click('[data-act=start]'); await m.wait_for_timeout(1800)
        for i in (1,4): await m.locator('#cards .bc').nth(i).tap(); await m.wait_for_timeout(100)
        print('phone selected', await m.evaluate("S.sel.size"), 'overflow', await m.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth"))
        await m.screenshot(path='shots/shot-b-phone.png', full_page=True)
        print(errs or 'no errors'); await b.close()
asyncio.run(main())
