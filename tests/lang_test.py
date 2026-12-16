import os; os.makedirs('shots', exist_ok=True); PREVIEW = 'file://' + os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'build', 'preview.html')   # run from the repo root
"""Every screen in English, Japanese and Chinese, light and dark: no errors, no leftover {placeholders}, fits a phone."""
import asyncio, re, sys
from playwright.async_api import async_playwright
D = 'shots/lt/'
import os; os.makedirs(D, exist_ok=True)
SCREENS = {
 'title': "ui.screen='title'; render()",
 'play': "startGame(); S.wantok=['lepei','kumul_m','kina_f']; S.gender={kina_f:'f'}; S.food=['sago','mumu']; ui.picked='kumul_m'; render()",
 'payout': "S.payout = roundPayout(S); ui.screen='payout'; ui.slot={n:9, done:true}; render()",
 'shop': "S.kina=9; S.shop=genShop(S); ui.picked=null; ui.screen='shop'; render()",
 'pmv': "ui.event = PMV_EVENTS[2]; ui.screen='pmv'; render()",
 'lost': "ui.screen='lost'; ui.lostTo=null; S.stage=2; S.twist=curBoss(); ui.tauntI=null; pickTaunt(); render()",
 'hands': "ui.screen='play'; ui.boardBuilt=false; ui.overlay='hands'; render()",
}
async def main():
    only = sys.argv[1:] or None
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []; bad = []
        for dev, kw in [('phone', p.devices['iPhone 13']), ('desk', dict(viewport={'width': 1280, 'height': 860}))]:
            for lang in ['en', 'ja', 'zh']:
                for theme in ['dark', 'light']:
                    ctx = await b.new_context(**kw); pg = await ctx.new_page(); pg.on('pageerror', lambda e, l=lang: errs.append(f'{l}: {e}'))
                    await pg.add_init_script(f"localStorage.setItem('mamai-lang','{lang}'); localStorage.setItem('mamai-theme','{theme}'); localStorage.setItem('mamai-tip-table','1'); localStorage.setItem('mamai-touchtip2','1');")
                    await pg.goto(PREVIEW); await pg.wait_for_timeout(300)
                    await pg.evaluate("ui.rivalMode='easy'")
                    for name, js in SCREENS.items():
                        if only and name not in only: continue
                        await pg.evaluate(js); await pg.wait_for_timeout(250)
                        txt = await pg.evaluate("document.body.innerText")
                        leftovers = re.findall(r'\{[a-zA-Z]+\}|undefined|NaN|\[object', txt)
                        if lang != 'en':
                            # English words that should have been translated (ignore names and Tok Pisin)
                            eng = re.findall(r'\b(the|your|and|with|Market|Sold|Hands|Discard|Collect|Buy|Sell|Next|Boss|level|Chips|Mult|Guides|Pick|Tap|Start|Race|How it works|Play again|Try again)\b', txt)
                            if eng: leftovers += ['EN:' + ' '.join(sorted(set(eng)))]
                        ov = await pg.evaluate("[document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight]")
                        if leftovers or (dev == 'phone' and name in ('play', 'shop', 'payout', 'pmv') and ov[1] > 0) or ov[0] > 0:
                            bad.append(f'{dev} {lang} {theme} {name}: {leftovers[:6]} overflow {ov}')
                        if theme == 'light' or lang != 'en':
                            await pg.screenshot(path=D + f'{dev}-{lang}-{theme}-{name}.png')
                    await ctx.close()
        print('\n'.join(bad) if bad else 'all screens clean')
        print('errors', errs[:5] or 'none'); await b.close()
asyncio.run(main())
