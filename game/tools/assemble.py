#!/usr/bin/env python3
"""Build game/dist/aldria_game.html: the page with its styles, data and code inlined, so it opens by double-click or as a
shared page. Everything on screen is drawn by code; the pictures of a dungeon are made on the device when it is entered.
usage: python3 game/tools/assemble.py [out.html]      without a name: game/dist/aldria_game.html"""
import base64, json, os, re, sys, zlib
GAME = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(GAME, 'index.dev.html'), encoding='utf-8').read()
read = lambda rel: open(os.path.normpath(os.path.join(GAME, rel)), encoding='utf-8').read()
css = '\n'.join(read(h) for h in re.findall(r'<link rel="stylesheet" href="([^"]+)">', src))
src = re.sub(r'<!--STYLE-->.*?<!--/STYLE-->', lambda m: '<style>\n' + css + '\n</style>', src, flags=re.S)
# the open world: whichever zones and monster pictures are in the folders, in the order they must load (art before maps).
# world/play/files.js tells index.dev.html the same list; it is made here and never committed
def world_files():
    z = os.path.join(GAME, 'world/zones'); js = lambda d: sorted(f for f in os.listdir(d) if f.endswith('.js')); zones = []
    for d in sorted(os.listdir(z)):
        if re.match(r'z\d\d_', d): L = js(os.path.join(z, d)); zones += ['world/zones/%s/%s' % (d, f) for f in [f for f in L if not f.startswith('map')] + [f for f in L if f.startswith('map')]]
    return {'mobs': ['world/mobs/' + f for f in js(os.path.join(GAME, 'world/mobs')) if re.match(r'art_z\d\d', f)], 'zones': zones}
world = world_files()
open(os.path.join(GAME, 'world/play/files.js'), 'w', encoding='utf-8').write('window.ALDRIA_WORLD_FILES = ' + json.dumps(world, indent=1) + ';\n')
# the numbers of the open world (order 60) as a script: json cannot be read by a page opened from a folder. The powers of the field
# bosses join the planner's and the items' own lists before those are put to work
numbers, out = '../design/world/world_data.json', os.path.join(GAME, 'world/play/numbers.js')
if os.path.exists(os.path.join(GAME, numbers)):
    D = {k: v for k, v in json.loads(read(numbers)).items() if k not in ('about', 'field_scale', 'quests')}
    text = json.dumps(D, ensure_ascii=False, separators=(',', ':')).replace('\\', '\\\\').replace("'", "\\'")      # read as text it is ready twice as fast as written out in code
    open(out, 'w', encoding='utf-8').write("window.ALDRIA_WORLD_DATA = JSON.parse('" + text + "');\nAldriaWorldData.addPowers(ALDRIA_WORLD_DATA, ALDRIA_DATA, AldriaItemsData);\n")
elif os.path.exists(out): os.remove(out)
inline = lambda f: '/* ' + f + ' */\n' + read(f).replace('</script', '<\\/script') + '\n'
block = re.search(r'<!--SCRIPTS-->(.*?)<!--/SCRIPTS-->', src, re.S)
has = lambda f: os.path.exists(os.path.normpath(os.path.join(GAME, f)))
# data-later: a file another order brings; left out until it is there
# data-nap: code that sleeps in the page until somebody needs it (world/play/src/list.js), like the code of every zone: the game
# opens as fast with sixteen zones as with one. It is squeezed (name, code, name, code ... of one key) and comes after the line that
# starts the game, so the title is there before the rest of the page has been read; the names are told at the top
tags = [(f, dict(re.findall(r'data-(\w+)="([^"]*)"', more))) for f, more in re.findall(r'<script src="([^"]+)"([^>]*)></script>', re.sub(r'<!--WORLD-(MOBS|ZONES)-->.*?<!--/WORLD-\1-->', '', block.group(1), flags=re.S))]
tags = [(f, d) for f, d in tags if has(f) or 'later' not in d]
naps = [(str(int(re.search(r'z(\d\d)', f).group(1))), f) for f in world['mobs'] + world['zones']] + [(d['nap'], f) for f, d in tags if 'nap' in d]
js = '<script>window.ALDRIA_NAPS = ' + json.dumps(naps, separators=(',', ':')) + ';</script>\n' + '\n'.join('<script>' + inline(f) + '</script>' for f, d in tags if 'nap' not in d)
packs = {}
for k, f in naps: packs.setdefault(k, []).extend([f, '/* ' + f + ' */\n' + read(f)])
late = '\n'.join('<script type="text/plain" data-nap="%s">%s</script>' % (k, base64.b64encode(zlib.compress('\0'.join(L).encode(), 9)).decode()) for k, L in packs.items())
out = src[:block.start()] + js + src[block.end():]
end = out.rindex('</body>'); out = out[:end] + late + '\n' + out[end:]
path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(GAME, 'dist', 'aldria_game.html')
os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
open(path, 'w', encoding='utf-8').write(out)
print('wrote', path, round(len(out.encode()) / 1e6, 2), 'MB')
