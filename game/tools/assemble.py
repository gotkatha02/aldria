#!/usr/bin/env python3
"""Build game/dist/aldria_game.html: the page with its styles, data and code inlined, so it opens by double-click or as a
shared page. Everything on screen is drawn by code; the pictures of a dungeon are made on the device when it is entered.
usage: python3 game/tools/assemble.py"""
import json, os, re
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
inline = lambda f: '/* ' + f + ' */\n' + read(f).replace('</script', '<\\/script') + '\n'
# the code of a zone sleeps in the page as plain text and runs when somebody comes near (world/play/src/list.js), so the game
# opens as fast with sixteen zones as with one
sleeping = '\n'.join('<script type="text/plain" data-zone="%d" data-src="%s">%s</script>' % (int(re.search(r'z(\d\d)', f).group(1)), f, inline(f)) for f in world['mobs'] + world['zones'])
src = re.sub(r'<!--WORLD-(MOBS|ZONES)-->.*?<!--/WORLD-\1-->', '', src, flags=re.S)
block = re.search(r'<!--SCRIPTS-->(.*?)<!--/SCRIPTS-->', src, re.S)
# data-later: a file another order brings; left out until it is there
has = lambda f: os.path.exists(os.path.normpath(os.path.join(GAME, f)))
files = [f for f, later in re.findall(r'<script src="([^"]+)"( data-later="\d+")?></script>', block.group(1)) if has(f) or not later]
js = '\n'.join('<script>' + inline(f) + '</script>' for f in files) + '\n' + sleeping
out = src[:block.start()] + js + src[block.end():]
os.makedirs(os.path.join(GAME, 'dist'), exist_ok=True)
path = os.path.join(GAME, 'dist', 'aldria_game.html')
open(path, 'w', encoding='utf-8').write(out)
print('wrote', path, round(len(out.encode()) / 1e6, 2), 'MB')
