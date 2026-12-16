import os; os.makedirs('shots', exist_ok=True); PREVIEW = 'file://' + os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'build', 'preview.html')   # run from the repo root
"""A sheet of the new artwork: suits, a row of cards per suit, card backs; plus the real table on a phone."""
import asyncio, sys
from playwright.async_api import async_playwright
D = 'shots/art-'
tag = sys.argv[1] if len(sys.argv) > 1 else 'v1'
SHEET = """(() => {
  const ranks = [14, 2, 5, 7, 10, 11, 12, 13];
  const rows = [0,1,2,3].map(s => `<div style="display:flex;gap:8px;margin:8px 0">${ranks.map(r => `<div style="width:84px">${cardHTML({id: s*20+r, rank: r, suit: s}, {static: true})}</div>`).join('')}
     <div style="width:84px"><div class="card static" style="background:var(--cardback);box-shadow:inset 0 0 0 2px #f1e1c2, inset 0 0 0 3px #1d120c"></div></div></div>`).join('');
  const suits = `<div style="display:flex;gap:18px;margin:6px 0 14px">${[0,1,2,3].map(s => `<div style="width:96px;height:96px;background:var(--card);border-radius:14px;display:grid;place-items:center;color:var(--s-${SUITS[s].id})"><svg viewBox="0 0 32 32" width="80" height="80"><use href="#suit-${SUITS[s].id}"/></svg></div>`).join('')}</div>`;
  document.querySelectorAll('#app, #layer').forEach(n => n.style.display = 'none'); const d = document.createElement('div'); d.innerHTML = `<div id="sheet" style="padding:18px;background:var(--ground);width:max-content">${suits}${rows}</div>`; document.body.appendChild(d);
})()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 1000, 'height': 900}, device_scale_factor=1)
        await pg.add_init_script("localStorage.setItem('mamai-theme','dark'); localStorage.setItem('mamai-lang','en'); localStorage.setItem('mamai-tip-table','1')")
        await pg.goto(PREVIEW); await pg.wait_for_timeout(400)
        await pg.evaluate(SHEET); await pg.wait_for_timeout(300)
        await pg.locator('#sheet').screenshot(path=D + f'{tag}-sheet.png')
        for theme in ['dark', 'light']:
            ctx = await b.new_context(**p.devices['iPhone 13']); ph = await ctx.new_page()
            await ph.add_init_script(f"localStorage.setItem('mamai-theme','{theme}'); localStorage.setItem('mamai-lang','en'); localStorage.setItem('mamai-tip-table','1'); localStorage.setItem('mamai-touchtip2','1')")
            await ph.goto(PREVIEW); await ph.wait_for_timeout(300)
            await ph.click('[data-act=rival][data-m=off]'); await ph.click('[data-act=start]'); await ph.wait_for_timeout(2600)
            await ph.evaluate("S.sel = new Set(S.hand.slice(0,2).map(c=>c.id)); render()"); await ph.wait_for_timeout(500)
            await ph.screenshot(path=D + f'{tag}-phone-{theme}.png')
            await ctx.close()
        await b.close()
asyncio.run(main())
