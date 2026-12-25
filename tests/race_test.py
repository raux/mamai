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
        assert await page.locator('.match .ri').count() == 2
        assert await page.locator('.target .goal').inner_text() == '45,000'
        assert await page.evaluate('''() => {
            const r = document.querySelector('.target').getBoundingClientRect();
            return Math.abs(r.left + r.width / 2 - innerWidth / 2) < 1;
        }''')
        assert await page.evaluate('[S,R].every(p => p.hand.length === 5 && !p.discardsLeft)')
        await click('duelCard')
        assert await page.is_disabled('#homeBin')
        await click('play')
        await click('endless')
        await click('market')
        await page.click('[data-act=next]')
        await click('choose')
        assert await page.evaluate('S.round === 9 && R.round === 9 && S.shared === R.shared && targetOf(R) === 31500')

        assert await page.evaluate("document.body.dataset.market === 'bkaukau' && document.body.dataset.stage === 'moning'")
        await click('restart')
        assert not await page.locator('body[data-market]').count()
        await page.click('[data-act=rival][data-m=off]')
        await click('start')
        assert await page.evaluate('!R && !S.shared && S.hand.length === 8')
        assert await page.locator('#felt').count() == 1
        assert not await page.locator('.duel').count()
        for width in (320, 390):
            await page.set_viewport_size({'width': width, 'height': 640})
            assert await page.evaluate('''() => {
                const surfaces = new Set();
                for (let round = 1; round <= 8; round++) for (let stage = 0; stage <= 2; stage++) {
                    S.round = round; S.stage = stage; startRound(S); S.score = targetOf(S) - 1; render();
                    surfaces.add(getComputedStyle(document.querySelector('.felt')).backgroundImage);
                    const rect = s => document.querySelector(s).getBoundingClientRect();
                    const target = rect('.target');
                    if (Math.abs(target.left + target.width / 2 - innerWidth / 2) >= 1 ||
                        target.right > rect('.solo-sales').left || target.left < rect('.day').right ||
                        document.querySelector('.goal').textContent !== targetOf(S).toLocaleString('en-US')) return false;
                }
                return surfaces.size === 24;
            }''')
        await browser.close()
        assert not errors, errors


if __name__ == '__main__':
    asyncio.run(main())
