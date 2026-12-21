# Make the game-ready Spine export from the Pose Studio rig data (char.json).
#  1. Bake the studio's default "lock weapon to hand" (WTUNE.lock, on by default in Pose Studio):
#     weapon local rotation = setup - 78 + grip(move), replacing the weapon rotate timelines.
#  2. Drop the studio-only "grip" key (now baked) and empty timeline arrays
#     (an empty "events" array makes spine-core compute the animation duration as NaN).
# usage: python3 bake_spine.py CHAR_JSON OUT_JSON
import json
import sys

LOCK = -78.0
WEAPONS = ('weapon_f', 'weapon_b')

o = json.load(open(sys.argv[1]))
sk = o['skeleton']
bones = {b['name']: b for b in sk['bones']}
for w in WEAPONS:
    bones[w]['rotation'] = round(bones[w].get('rotation', 0) + LOCK, 3)

for name, an in sk['animations'].items():
    grip = an.pop('grip', {})
    bt = an.setdefault('bones', {})
    for w in WEAPONS:
        g = grip.get(w, 0)
        if isinstance(g, list):
            keys = [{'time': k.get('time', 0), 'value': k.get('value', 0)} for k in g]
        else:
            keys = [{'time': 0, 'value': g}]
        bt.setdefault(w, {})['rotate'] = keys
    for k in [k for k, v in an.items() if isinstance(v, (list, dict)) and not v]:
        del an[k]

json.dump(sk, open(sys.argv[2], 'w'), ensure_ascii=False, separators=(',', ':'))
print('baked', len(sk['animations']), 'animations ->', sys.argv[2])
