"""Build Mamai: joins src/ into one page.
   build/bilum.html   the game as one file (what the Claude artifact shows)
   build/preview.html the same page with a plain HTML skeleton, used by site.py and the tests
"""
import base64, os, shutil
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = lambda f: open(os.path.join(HERE, 'src', f)).read()
OUT = os.path.join(HERE, 'build'); os.makedirs(OUT, exist_ok=True)
logic = SRC('logic.js')
logic = logic.split("if (typeof module !== 'undefined')")[0]
src = SRC('bilum.src.html')
assert '/*__LOGIC__*/' in src
page = src.replace('/*__LOGIC__*/', logic).replace('/*__CHIEFS__*/', SRC('chiefs.js')).replace('/*__BOARD__*/', SRC('board.js')).replace('/*__SOUND__*/', SRC('sound.js')).replace('/*__I18N__*/', SRC('i18n.js') + '\n' + SRC('i18n-data.js'))
assert '/*__BATTLE__*/' in page
page = page.replace('/*__BATTLE__*/', SRC('battle.js'))
# Keep the standalone game self-contained, but let the preview and site load the GIF separately.
tutorial = 'mamai-quick-start.gif'
asset = os.path.join(HERE, 'pwa', tutorial)
shutil.copyfile(asset, os.path.join(OUT, tutorial))
with open(asset, 'rb') as gif:
    embedded = 'data:image/gif;base64,' + base64.b64encode(gif.read()).decode('ascii')
standalone = page.replace('./' + tutorial, embedded)
open(os.path.join(OUT, 'bilum.html'), 'w').write(standalone)
# a local copy with the skeleton the publisher adds, for testing only
skel = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0;font:14px system-ui}[hidden]{display:none!important}</style></head><body>' + page + '</body></html>'
open(os.path.join(OUT, 'preview.html'), 'w').write(skel)
print(len(standalone.encode()), 'bytes (standalone)')
