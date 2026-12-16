import os; os.makedirs('shots', exist_ok=True); PREVIEW = 'file://' + os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'build', 'preview.html')   # run from the repo root
# Chief talk: loudness next to the other cues (rendered offline), then taps in the real game
import asyncio, json
from playwright.async_api import async_playwright
SRC = open('shots/sound.js').read()
HARNESS = """
async (name) => {
  const sr = 44100;
  window.AudioContext = function () { const c = new OfflineAudioContext(1, sr * 4, sr); Object.defineProperty(c, 'state', { get: () => 'running' }); window.__c = c; return c; };
  const localStorage = { getItem() {}, setItem() {} };
  const sfx = (new Function('localStorage', 'document', SRC + '; return sfx;'))(localStorage, { addEventListener() {} });
  sfx.unlock();
  const calls = { talkM: () => sfx.talk('kumul', 'm', { words: 30 }), talkF: () => sfx.talk('kumul', 'f', { words: 30 }), talkCrowd: () => sfx.talk('kina', 'f', { words: 20, crowd: true }), crowd: () => sfx.crowd(), laugh: () => sfx.laugh(), total: () => sfx.total(true), eat: () => sfx.eat() };
  const secs = calls[name]();
  const buf = await window.__c.startRendering(), d = buf.getChannelData(0);
  let peak = 0, sum = 0, last = 0; for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > peak) peak = a; sum += d[i] * d[i]; if (a > 0.003) last = i; }
  return { secs: secs || null, peak: +peak.toFixed(3), rms: +Math.sqrt(sum / (last + 1)).toFixed(3), heardFor: +(last / sr).toFixed(2) };
}
"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(); await pg.goto('about:blank')
        await pg.evaluate("s => window.SRC = s", SRC)
        for n in ['talkM', 'talkF', 'talkCrowd', 'crowd', 'laugh', 'total', 'eat']:
            r = await pg.evaluate(HARNESS.replace('SRC +', 'window.SRC +'), n); print(f'{n:10s}', json.dumps(r))
        # the real game: tap a Chief, count new sound nodes, check the bob and the cut-off
        pg = await b.new_page(viewport={'width': 1180, 'height': 860}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script("window.__osc=0;const oc=AudioContext.prototype.createOscillator;AudioContext.prototype.createOscillator=function(){window.__osc++;return oc.call(this)};")
        await pg.goto(PREVIEW); await pg.wait_for_timeout(300)
        await pg.click('[data-act=start]'); await pg.wait_for_timeout(900)
        await pg.evaluate("S.wantok=['kumul_m','kina_f']; S.gender={kina_f:'f'}; render()")
        for k in range(3):
            o = await pg.evaluate('__osc'); await pg.click('[data-act=pickw][data-id=kumul_m]'); await pg.wait_for_timeout(120)
            print('tap', k + 1, 'picked', await pg.evaluate('ui.picked'), 'new oscillators', await pg.evaluate('__osc') - o, 'bobbing', await pg.locator('.wt.talking').count())
        await pg.wait_for_timeout(2600); print('bob stops after the line:', await pg.locator('.talking').count() == 0)
        await pg.click('[data-act=pickw][data-id=kina_f]'); await pg.wait_for_timeout(100); await pg.screenshot(path='shots/snd/talk.png')
        await pg.click('[data-act=sound]'); o = await pg.evaluate('__osc'); await pg.click('[data-act=pickw][data-id=kumul_m]'); await pg.click('[data-act=pickw][data-id=kumul_m]')
        print('muted taps make sound:', await pg.evaluate('__osc') - o)
        print('errors', errs or 'none'); await b.close()
asyncio.run(main())
