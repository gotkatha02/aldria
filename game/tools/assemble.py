#!/usr/bin/env python3
"""Build game/dist/aldria_game.html: one file with the styles, the planner data and engine, rig.js, the game code
and the two heroes' skeletons and pictures inlined (opens by double-click, no server needed).
usage: python3 game/tools/assemble.py"""
import base64, json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
GAME = os.path.join(ROOT, 'game')
src = open(os.path.join(GAME, 'index.dev.html'), encoding='utf-8').read()

def read(rel):
    return open(os.path.normpath(os.path.join(GAME, rel)), encoding='utf-8').read()

css = '\n'.join(read(h) for h in re.findall(r'<link rel="stylesheet" href="([^"]+)">', re.search(r'<!--STYLE-->(.*?)<!--/STYLE-->', src, re.S).group(1)))
src = re.sub(r'<!--STYLE-->.*?<!--/STYLE-->', lambda m: '<style>\n' + css + '\n</style>', src, flags=re.S)

block = re.search(r'<!--SCRIPTS-->(.*?)<!--/SCRIPTS-->', src, re.S).group(1)
parts = []
for m in re.finditer(r'<script src="([^"]+)"></script>', block):
    js = read(m.group(1)).replace('</script', '<\\/script')
    parts.append('<script>/* ' + m.group(1) + ' */\n' + js + '\n</script>')

# assets: skeletons as objects, pictures as data URLs
def png(rel):
    return 'data:image/png;base64,' + base64.b64encode(open(os.path.normpath(os.path.join(GAME, rel)), 'rb').read()).decode()
chars = {}
for cid, skel, imgdir, extra in [('wolf8k', '../rig/wolf/spine/wolf.json', '../rig/wolf/studio/chars/wolf8k/images/', []),
                                  ('samurai', '../rig/samurai/spine/samurai.json', '../rig/wolf/studio/chars/samurai/images/', ['katana'])]:
    sk = json.loads(read(skel))
    imgs = {n: png(imgdir + n + '.png') for n in ['head', 'torso', 'arm_front', 'arm_back', 'leg_front', 'leg_back', 'tail', 'sword', 'axe'] + extra}
    # keep only the skins the game uses (default and its weapons) to save space
    keep = {'default'} | {'weapon_f/' + w for w in ['sword', 'axe', 'katana']} | {'weapon_b/' + w for w in ['sword', 'axe', 'katana']}
    sk['skins'] = [s for s in sk['skins'] if s['name'] in keep]
    chars[cid] = {'skel': sk, 'images': imgs}
assets = '<script>G.ASSETS = { chars: ' + json.dumps(chars, ensure_ascii=False, separators=(',', ':')) + ' };</script>'
out = src.replace(block, '\n' + '\n'.join(parts) + '\n' + assets + '\n')
out = out.replace('<!--SCRIPTS-->', '').replace('<!--/SCRIPTS-->', '')
os.makedirs(os.path.join(GAME, 'dist'), exist_ok=True)
path = os.path.join(GAME, 'dist', 'aldria_game.html')
open(path, 'w', encoding='utf-8').write(out)
print('wrote', path, round(len(out.encode()) / 1e6, 2), 'MB')
