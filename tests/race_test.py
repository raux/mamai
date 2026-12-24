"""Round transitions in the Kazen race. Run python3 build.py first."""
import asyncio
from pathlib import Path

from playwright.async_api import async_playwright

PREVIEW = (Path(__file__).resolve().parents[1] / 'build' / 'preview.html').as_uri()


async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page(reduced_motion='reduce')
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        await page.goto(PREVIEW)

        async def click(action):
            await page.click(f'[data-act={action}]:enabled >> nth=0', timeout=5000)

        await page.click('[data-act=rival][data-m=hard]')
        assert await page.evaluate("localStorage.getItem('mamai-rival')") == 'hard'
        await click('start')
        assert await page.evaluate("R.mode === 'hard' && R.hand.length === 6 && S.shared === R.shared")
        # A single private card cannot clear the opening target. Kev/Kat needs just one point.
        await page.evaluate('R.score = targetOf(R) - 1; render()')
        await click('duelCard')
        await click('play')
        assert await page.evaluate("ui.screen === 'lost' && ui.lostTo === 'rival'")
        assert await page.locator('.taunt').count() == 1

        await click('start')
        await page.evaluate('S.score = targetOf(S) - 1; render()')
        await click('duelCard')
        await click('play')
        assert await page.evaluate("ui.screen === 'payout' && R.stats.handsPlayed === 0")
        assert await page.locator('.rivalnote').count() == 1
        await click('market')
        await page.click('[data-act=next]')
        assert await page.evaluate('[S.round,S.stage,R.round,R.stage,R.score,S.exchange]') == [1,1,1,1,0,1]

        await page.evaluate('S.round=8; S.stage=2; startRound(S,true); rivalSync(); S.score=targetOf(S)-1; render()')
        await click('duelCard')
        await click('play')
        await click('endless')
        await click('market')
        await page.click('[data-act=next]')
        await click('choose')
        assert await page.evaluate('S.round === 9 && R.round === 9 && S.shared === R.shared && targetOf(R) === 29250')

        await click('restart')
        await page.click('[data-act=rival][data-m=off]')
        await click('start')
        assert await page.evaluate('!R && !S.shared && S.hand.length === 8')
        assert await page.locator('#felt').count() == 1
        assert not await page.locator('.duel').count()
        await browser.close()
        assert not errors, errors


if __name__ == '__main__':
    asyncio.run(main())
