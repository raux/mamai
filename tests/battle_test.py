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
        S.round = 7; S.wantok = ['kundu_f', 'mumu_f'];
        startRound(S,true); rivalSync(); render();
    }''', lang)
    assert await page.locator('.common button:disabled').count() == 2
    assert await page.locator('#opponent .back').count() == 6
    assert await page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert await page.is_disabled('[data-act=play]')
    row = page.locator('.private .card')
    for i in range(4):
        await row.nth(i).click()
    assert await page.evaluate('S.sel.size') == 3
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
        await page.wait_for_selector('.reply .show-row .card')
        if mode == 'escape':
            await page.keyboard.press('Escape')
    await page.wait_for_function('!ui.busy')
    assert not await page.locator('.deal-flight,.deal-bonus,.show-row').count()
    assert await page.evaluate('[S.score,S.shared[0].id,S.exchange,S.stats.handsPlayed,R.stats.handsPlayed]') == [preview,pair[1],2,1,1]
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
