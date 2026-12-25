"""Play the same seeded battle with full motion, Skip, Escape and reduced motion."""
import asyncio
from pathlib import Path

from playwright.async_api import async_playwright

PREVIEW = (Path(__file__).resolve().parents[1] / 'build' / 'preview.html').as_uri()


async def exchange(browser, mode, width, height, lang):
    page = await browser.new_page(viewport={'width': width, 'height': height},
                                  reduced_motion='reduce' if mode == 'reduce' else 'no-preference')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda msg: errors.append(msg.text) if 'Battle animation:' in msg.text else None)
    await page.goto(PREVIEW)
    await page.evaluate('''lang => {
        setLang(lang);
        let seed = 349;
        Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
        ui.rivalMode = 'easy'; startGame();
        Object.assign(R, RIVALS.f, { g:'f' });
        S.round = 7; S.wantok = ['kundu_f', 'mumu_f'];
        startRound(S,true); rivalSync(); render();
        window.cues = [];
        for (const name of ['clunk', 'step', 'total', 'rival']) {
            const play = sfx[name];
            sfx[name] = (...args) => {
                cues.push({ name, scoring: !!document.querySelector('.scoring .show-row') });
                play(...args);
            };
        }
    }''', lang)
    assert await page.locator('.common button:disabled').count() == 2
    assert await page.locator('#opponent .back').count() == 6
    if mode == 'reduce':
        assert not await page.locator('.portrait').count()
    else:
        assert await page.locator('#away .avatar .blink').count() == 1
        assert await page.evaluate('''() => {
            const phase = seat => document.querySelector(seat + ' .avatar').style.getPropertyValue('--phase');
            return phase('#home') !== phase('#away');
        }''')
    assert await page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert not await page.locator('.duel-actions').count()
    assert await page.is_disabled('.middle [data-act=play]')
    assert await page.is_disabled('#homeBin[data-act=discard]')
    row = page.locator('.private .card')
    await row.first.click()
    selected = await row.first.get_attribute('data-id')
    await page.click('#homeDraw[data-act=sortnext]')
    assert await page.evaluate("S.sort === 'suit'")
    assert await page.locator('.private [aria-pressed=true]').get_attribute('data-id') == selected
    await page.keyboard.press('Enter')  # deck keeps focus after sorting
    assert await page.evaluate("S.sort === 'rank'")
    await page.click('.estimate [data-act=duelClear]')
    assert await page.is_disabled('[data-act=play]')
    await row.first.click()
    await page.keyboard.press('Escape')
    assert await page.evaluate('S.sel.size') == 0
    for i in range(4):
        await row.nth(i).click()
    assert await page.evaluate('S.sel.size') == 3
    assert await page.evaluate('''() => {
        const rect = s => document.querySelector(s).getBoundingClientRect();
        return rect('#homeDraw').right <= rect('.private .card').left &&
            rect('.private .card:last-child').right <= rect('#homeBin').left &&
            rect('#awayDraw').right <= rect('#opponent').left &&
            rect('#opponent').right <= rect('#awayBin').left;
    }''')
    pair = await page.evaluate('S.shared.map(c => c.id)')
    await page.click('[data-act=discard]')
    if mode == 'skip':
        await page.click('[data-act=duelSkip]')
    await page.wait_for_function('!ui.busy')
    assert await page.evaluate('S.shared.map(c => c.id)') == pair
    assert await page.evaluate('[S.discard.length,S.discardsLeft,S.hand.length,R.stats.handsPlayed]') == [3,4,6,0]
    await row.first.click()
    preview = await page.evaluate('previewScore(privateSelection(S), S).total')
    await page.click('[data-act=play]')
    if mode == 'skip':
        await page.click('[data-act=duelSkip]')
    elif mode != 'reduce':
        # This seed makes Kat swap before playing. A zero-size, off-board back
        # would make the swap look instantaneous even though its timer ran.
        await page.wait_for_function('''() => {
            const back = document.querySelector('.deal-flight .back');
            if (!back || !document.querySelector('.reply') || document.querySelector('.show-row')) return false;
            const r = back.getBoundingClientRect();
            return r.width > 0 && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight &&
                r.left >= 0 && r.right <= innerWidth && !document.querySelector('.deal-flight .card');
        }''')
        assert await page.evaluate('''() => [...document.querySelectorAll('.private .card')]
            .every((el, i) => +el.dataset.id === S.hand[i].id)''')
        await page.wait_for_selector('.deal-flight .card + .back', state='attached')
        await page.wait_for_selector('.reply .show-row .card')
        if mode == 'escape':
            await page.keyboard.press('Escape')
    await page.wait_for_function('!ui.busy')
    assert not await page.locator('.deal-flight,.deal-bonus,.show-row').count()
    assert await page.evaluate('[S.score,S.shared[0].id,S.exchange,S.stats.handsPlayed,R.stats.handsPlayed]') == [preview,pair[1],2,1,1]
    cues = await page.evaluate('window.cues')
    names = [cue['name'] for cue in cues]
    if mode == 'full':
        assert names[0] == 'clunk' and 'step' in names
        assert all(cue['scoring'] for cue in cues if cue['name'] in ('step', 'total'))
        assert [name for name in names if name in ('total', 'rival')] == ['total', 'rival', 'total']
    elif mode == 'escape':
        assert names.count('total') == 1
    elif mode == 'reduce':
        assert names == ['clunk', 'total']
    elif mode == 'skip':
        assert 'step' not in names and 'total' not in names
    state = await page.evaluate('[S,R].map(p => [p.score,p.kina,p.handsLeft,p.discardsLeft,p.hand,p.shared,p.deck,p.discard])')
    await page.close()
    assert not errors, errors
    return state


async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        expected = await exchange(browser, 'full', 1280, 820, 'en')
        assert await exchange(browser, 'skip', 390, 844, 'ja') == expected
        assert await exchange(browser, 'escape', 320, 568, 'zh') == expected
        assert await exchange(browser, 'reduce', 768, 1024, 'en') == expected
        await browser.close()


if __name__ == '__main__':
    asyncio.run(main())
