"""Build the site copy of Mamai as an installable app that also works offline.

Writes docs/ , which GitHub Pages serves at https://raux.github.io/mamai/ :
  index.html            the game, with local fonts, the manifest and the service worker hooked up
  sw.js                 the service worker: keeps a copy of everything so the game runs with no network
  manifest.webmanifest  name, colours and icons for "Add to Home Screen" / "Install app"
  mamai-quick-start.gif  optional start-screen tutorial, also cached offline
  fonts/*.woff2         DM Mono, Lilita One, Nunito (SIL Open Font License), so nothing comes from Google
  icon-192.png, icon-512.png, apple-touch-icon.png, favicon-32.png

Run build.py first (it makes preview.html), then this.
"""
import hashlib, json, os, re, shutil

HERE = os.path.dirname(os.path.abspath(__file__))
PWA = os.path.join(HERE, 'pwa')
OUT = os.path.join(HERE, 'docs')

DESC = ('Mamai: a Balatro-style card game with Papua New Guinea culture. Take the PMV to eight big markets in '
        'Port Moresby, race your cousins the Kazens, beat each boss vendor, and win pig tusks on the Kina Masin.')
BG = '#15110f'

HEAD = ('<!doctype html><html lang="en"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
        f'<meta name="description" content="{DESC}">'
        f'<meta name="theme-color" content="{BG}">'
        '<title>Mamai | raux.github.io</title>'
        '<link rel="manifest" href="manifest.webmanifest">'
        '<link rel="icon" type="image/png" sizes="32x32" href="favicon-32.png">'
        '<link rel="apple-touch-icon" href="apple-touch-icon.png">'
        '<meta name="mobile-web-app-capable" content="yes">'
        '<meta name="apple-mobile-web-app-capable" content="yes">'
        '<meta name="apple-mobile-web-app-title" content="Mamai">'
        '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">')

# Only on the real site (https, or a local test server): keep a copy so the game opens with no network
REGISTER = """<script>
if ('serviceWorker' in navigator && (location.protocol === 'https:' || /^(localhost|127\\.0\\.0\\.1)$/.test(location.hostname))) {
  addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
}
</script>
"""

SW = """/* Mamai offline: every file the game needs is kept in the browser's cache.
   The page itself is fetched fresh when there is a network (so updates arrive), and
   falls back to the saved copy when there is not. Everything else comes from the cache. */
const VERSION = '__VERSION__';
const FILES = __FILES__;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('mamai-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    // the game page: try the network for a few seconds, otherwise the saved copy
    e.respondWith((async () => {
      const cache = await caches.open(VERSION);
      try {
        const res = await Promise.race([fetch(req), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 4000))]);
        if (res && res.ok) cache.put('./', res.clone());
        return res;
      } catch (err) {
        return (await cache.match('./')) || (await cache.match(req, { ignoreSearch: true })) || Response.error();
      }
    })());
    return;
  }
  // fonts, icons and tutorial: from the cache, and saved the first time if missed
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
    if (res && res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
    return res;
  })));
});
"""

MANIFEST = {
    'name': 'Mamai',
    'short_name': 'Mamai',
    'description': DESC,
    'id': '/mamai/',
    'start_url': './',
    'scope': './',
    'display': 'standalone',
    'background_color': BG,
    'theme_color': BG,
    'categories': ['games'],
    'icons': [
        {'src': 'icon-192.png', 'sizes': '192x192', 'type': 'image/png', 'purpose': 'any'},
        {'src': 'icon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any'},
        {'src': 'icon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'},
    ],
}

FONTS_NOTE = """Fonts used by Mamai, served from here so the game works offline.

DM Mono    by Colophon Foundry      SIL Open Font License 1.1
Lilita One by Juan Montoreano       SIL Open Font License 1.1
Nunito     by Vernon Adams et al.   SIL Open Font License 1.1

Full licence: https://openfontlicense.org
"""


def main():
    src = open(os.path.join(HERE, 'build', 'preview.html')).read()
    # drop the preview skeleton's head and title, keep everything from the game's own styles on
    body = src[src.index('<body>') + len('<body>'):]
    body = body.replace('<title>Mamai</title>\n', '', 1).replace('<meta name="claude:viewport-fit-sides" content="cover">\n', '', 1)
    # Google Fonts -> the local copies
    body = re.sub(r'<link rel="preconnect" href="https://fonts\.googleapis\.com">\n', '', body)
    body = re.sub(r'<link rel="preconnect" href="https://fonts\.gstatic\.com" crossorigin>\n', '', body)
    body, n = re.subn(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com/css2[^"]*">',
                      '<style>\n' + open(os.path.join(PWA, 'fonts-local.css')).read() + '</style>', body)
    assert n == 1, 'font link not found'
    body = body.replace('</body></html>', REGISTER + '</body></html>')
    page = (HEAD + '<style>:root{color-scheme:light}body{margin:0;font:14px system-ui}[hidden]{display:none!important}</style>'
            '</head><body>\n' + body)
    assert 'fonts.googleapis' not in page and 'fonts.gstatic' not in page and 'claude:' not in page
    assert page.count('<title>') == 1

    if os.path.isdir(OUT): shutil.rmtree(OUT)
    os.makedirs(os.path.join(OUT, 'fonts'))
    open(os.path.join(OUT, 'index.html'), 'w').write(page)
    fonts = sorted(os.listdir(os.path.join(PWA, 'fonts')))
    for f in fonts: shutil.copy(os.path.join(PWA, 'fonts', f), os.path.join(OUT, 'fonts', f))
    open(os.path.join(OUT, 'fonts', 'README.txt'), 'w').write(FONTS_NOTE)
    assets = ['icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'favicon-32.png', 'mamai-quick-start.gif']
    for f in assets: shutil.copy(os.path.join(PWA, f), os.path.join(OUT, f))
    open(os.path.join(OUT, 'manifest.webmanifest'), 'w').write(json.dumps(MANIFEST, indent=2) + '\n')

    files = ['./', 'manifest.webmanifest'] + assets + ['fonts/' + f for f in fonts]
    h = hashlib.sha256()
    for f in ['index.html'] + files[1:]:
        h.update(open(os.path.join(OUT, f), 'rb').read())
    sw = SW.replace('__VERSION__', 'mamai-' + h.hexdigest()[:10]).replace('__FILES__', json.dumps(files))
    open(os.path.join(OUT, 'sw.js'), 'w').write(sw)
    total = sum(os.path.getsize(os.path.join(dp, f)) for dp, _, fs in os.walk(OUT) for f in fs)
    open(os.path.join(OUT, '.nojekyll'), 'w').write('')   # serve the files as they are
    print(f'docs/ ready: {len(files)} cached files, {total // 1024} KB, version mamai-{h.hexdigest()[:10]}')


if __name__ == '__main__':
    main()
