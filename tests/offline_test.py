import os; os.makedirs('shots', exist_ok=True); PREVIEW = 'file://' + os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'build', 'preview.html')   # run from the repo root
"""Offline test: load the site once online, then cut the network and play."""
import asyncio, json
from playwright.async_api import async_playwright
U = 'http://localhost:8123/mamai/'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        for name, kw in [('phone', p.devices['Pixel 7']), ('desk', dict(viewport={'width': 1280, 'height': 860}))]:
            ctx = await b.new_context(**kw); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(f'{name}: {e}'))
            ext = []; pg.on('request', lambda r: ext.append(r.url) if not r.url.startswith('http://localhost') and not r.url.startswith('data:') else None)
            await pg.goto(U); await pg.wait_for_timeout(300)
            await pg.wait_for_function("navigator.serviceWorker.controller || navigator.serviceWorker.ready.then(()=>true)", timeout=15000)
            await pg.evaluate("navigator.serviceWorker.ready"); await pg.wait_for_timeout(500)
            cached = await pg.evaluate("caches.keys().then(ks => Promise.all(ks.map(k => caches.open(k).then(c => c.keys()).then(r => [k, r.length]))))")
            print(name, 'online: cache', cached, '| requests outside the site:', ext or 'none')
            if name == 'phone':
                cdp = await ctx.new_cdp_session(pg)
                inst = await cdp.send('Page.getInstallabilityErrors'); print(name, 'installable problems:', inst.get('installabilityErrors') or 'none')
                man = await cdp.send('Page.getAppManifest'); print(name, 'manifest errors:', man.get('errors') or 'none')
            # cut the network: a fresh visit and a reload must both work
            await ctx.set_offline(True)
            pg2 = await ctx.new_page(); pg2.on('pageerror', lambda e: errs.append(f'{name} offline: {e}'))
            await pg2.goto(U); await pg2.wait_for_timeout(600)
            fonts = await pg2.evaluate("document.fonts.ready.then(() => ['Lilita One','Nunito','DM Mono'].map(f => document.fonts.check('16px \"' + f + '\"')))")
            print(name, 'offline visit: title', await pg2.title(), '| start button', await pg2.locator('[data-act=start]').count(), '| fonts loaded', fonts)
            await pg2.click('[data-act=start]'); await pg2.wait_for_timeout(1500)
            ids = await pg2.evaluate("S.hand.slice(0,5).map(c=>c.id)")
            for i in ids: await pg2.click(f'.bc[data-id="{i}"]', force=True)
            await pg2.click('[data-act=play]'); await pg2.wait_for_function("!ui.busy", timeout=20000)
            print(name, 'offline: played a hand, score', await pg2.evaluate("S.score"), '| screen', await pg2.evaluate("ui.screen"))
            await pg2.screenshot(path=f'shots/offline-{name}.png')
            await pg2.reload(); await pg2.wait_for_timeout(500)
            print(name, 'offline reload ok:', await pg2.locator('[data-act=start], [data-act=play]').count() > 0)
            await ctx.close()
        print('errors', errs or 'none'); await b.close()
asyncio.run(main())
