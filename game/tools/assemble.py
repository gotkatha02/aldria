#!/usr/bin/env python3
"""Build game/dist/aldria_game.html: the page with its styles, data and code inlined, so it opens by double-click or as a
shared page. Everything on screen is drawn by code; the pictures of a dungeon are made on the device when it is entered.
usage: python3 game/tools/assemble.py"""
import os, re
GAME = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(GAME, 'index.dev.html'), encoding='utf-8').read()
read = lambda rel: open(os.path.normpath(os.path.join(GAME, rel)), encoding='utf-8').read()
css = '\n'.join(read(h) for h in re.findall(r'<link rel="stylesheet" href="([^"]+)">', src))
src = re.sub(r'<!--STYLE-->.*?<!--/STYLE-->', lambda m: '<style>\n' + css + '\n</style>', src, flags=re.S)
block = re.search(r'<!--SCRIPTS-->(.*?)<!--/SCRIPTS-->', src, re.S)
# data-later: a file another order brings; left out until it is there
has = lambda f: os.path.exists(os.path.normpath(os.path.join(GAME, f)))
files = [f for f, later in re.findall(r'<script src="([^"]+)"( data-later="\d+")?></script>', block.group(1)) if has(f) or not later]
js = '\n'.join('<script>/* ' + f + ' */\n' + read(f).replace('</script', '<\\/script') + '\n</script>' for f in files)
out = src[:block.start()] + js + src[block.end():]
os.makedirs(os.path.join(GAME, 'dist'), exist_ok=True)
path = os.path.join(GAME, 'dist', 'aldria_game.html')
open(path, 'w', encoding='utf-8').write(out)
print('wrote', path, round(len(out.encode()) / 1e6, 2), 'MB')
