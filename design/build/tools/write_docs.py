# -*- coding: utf-8 -*-
"""Write the tables in design/build/README.md from sins.json, passive_tree.json and ascendancy.json.

usage (repo root):  python3 design/build/tools/write_docs.py
"""
import json
import os
import sys
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
BUILD_DIR = os.path.dirname(HERE)
REPO = os.path.dirname(os.path.dirname(BUILD_DIR))
sys.path.insert(0, os.path.join(REPO, 'design', 'skills', 'tools'))
import build_skills as BS  # noqa: E402
from tree_spec import SECTORS, TREE, SMALL  # noqa: E402

KIND_TH = {'sig': 'ประจำแขนง', 'skill': 'เจม', 'form': 'ร่างตื่น'}


def load(name):
    return json.load(open(os.path.join(BUILD_DIR, name), encoding='utf-8'))


def sin_table():
    sins = load('sins.json')['sins']
    L = ['| บาป | ดินแดนของดัน | พลังบาป | ค่าที่คาด | แขนงบาป | จุดเริ่มบนต้นไม้ |', '|---|---|---|---|---|---|']
    for s in sins:
        L.append(f"| {s['name']} | {s['realm']} | {s['power']} | {s['expected']} | {', '.join(s['ascendancies'])} | "
                 f"{TREE[s['name']]['theme']} |")
    return '\n'.join(L)


def tree_tables():
    t = load('passive_tree.json')
    nodes = t['nodes']
    c = Counter(n['kind'] for n in nodes)
    L = [f"ทั้งหมด {len(nodes)} โหนด: จุดเริ่ม {c['start']} · โหนดเล็ก {c['small']} · โหนดเด่น {c['notable']} · "
         f"คีย์สโตน {c['keystone']} · เส้นเชื่อม {len(t['edges'])}", '']
    L.append('**โหนดเล็ก** (บนทางเดินระหว่างโหนดเด่น แต่ละเส้นทางใช้ค่าของโหนดเด่นที่มันพาไป)')
    L.append('')
    used = Counter(n.get('small') for n in nodes if n['kind'] == 'small')
    L.append('| ค่า | จำนวนบนต้นไม้ |')
    L.append('|---|---|')
    for k, n in used.most_common():
        L.append(f'| {SMALL[k][0]} | {n} |')
    L.append('')
    for sin in SECTORS:
        sec = TREE[sin]
        L.append(f'### {sin}: {sec["theme"]}\n')
        L.append('| ตำแหน่ง | โหนดเด่น | ผล |')
        L.append('|---|---|---|')
        by_slot = {n['slot']: n for n in nodes if n['sector'] == sin and n['slot']}
        for slot in ('A1', 'A2', 'B1', 'B2', 'B3', 'C1', 'C2', 'D1', 'D2', 'D3', 'E1', 'E2', 'F1', 'F2', 'F3', 'R1', 'R2'):
            n = by_slot[slot]
            L.append(f"| {slot} | {n['name']} | {n['text']} |")
        for slot, where in (('K', 'คีย์สโตนวงใน'), ('K2', 'คีย์สโตนขอบนอก')):
            k = by_slot[slot]
            L.append(f"| {where} | **{k['name']}** | {k['text']} |")
        L.append('')
        L.append('โหนดเล็กของบาปนี้วนเป็น: ' + ', '.join(SMALL[x][0] for x in sec['small']))
        L.append('')
    L.append('### ระหว่างบาป: วงป้องกันและคีย์สโตนคู่\n')
    L.append('| ระหว่าง | วงป้องกัน | ผล | คีย์สโตนคู่ | ผล |')
    L.append('|---|---|---|---|---|')
    for sin in SECTORS:
        g, x = (next(n for n in nodes if n['sector'] == sin and n['slot'] == slot) for slot in ('G', 'X'))
        L.append(f"| {sin} กับ{g['sector2']} | {g['name']} | {g['text']} | **{x['name']}** | {x['text']} |")
    L += ['', '### นินจา: วงจักระกลางต้นไม้ และดอกนินจาที่ขอบ 7 ดอก\n',
          'ไม่ได้เป็นของบาปไหน ทุกบาปลงแต้มได้ (id 707–770) แต่ละดอกมีโหนดเล็ก 5 อันกับโหนดเด่น 2 อันรอบคีย์สโตน '
          'จุดเริ่มของบาปอื่นลงแต้มและเดินผ่านไม่ได้ วงกลางจึงไม่เป็นทางลัด\n',
          '| ที่ | โหนดเล็ก | โหนดเด่น | คีย์สโตน |', '|---|---|---|---|']
    flowers = {}
    for n in nodes:
        if n.get('ninja'):
            flowers.setdefault(n['ninja'], []).append(n)
    for name, f in flowers.items():
        k = next((n for n in f if n['kind'] == 'keystone'), None)
        L.append(f"| **{name}** {'กลางต้นไม้' if k is None else k['sector'] + '–' + k['sector2']} | "
                 + ' สลับกับ '.join(dict.fromkeys(n['text'] for n in f if n['kind'] == 'small')) + ' | '
                 + '<br>'.join(f"**{n['name']}** {n['text']}" for n in f if n['kind'] == 'notable') + ' | '
                 + (f"**{k['name']}** {k['text']}" if k else 'ไม่มี') + ' |')
    return '\n'.join(L)


def asc_tables():
    a = load('ascendancy.json')
    L = []
    for sin in ['เกียจคร้าน', 'ตะกละ', 'โลภ', 'ราคะ', 'ริษยา', 'โทสะ', 'หยิ่งผยอง']:
        L.append(f'### {sin}\n')
        for asc in a['ascendancies']:
            if asc['sin'] != sin:
                continue
            L.append(f"**{asc['name']}** (จากคลาส {asc['from_class']}, แท็กของแขนง: {asc['skill_tag']})")
            if asc['note']:
                L.append('')
                L.append(asc['note'])
            L.append('')
            L.append('| แบบ | notable | ผล |')
            L.append('|---|---|---|')
            for n in asc['notables']:
                text = n['text']
                if n['kind'] == 'form':
                    text = text.split(' และ', 1)[-1] if ' และ' in text else text
                    text = 'ระหว่างร่างตื่น ดาเมจ +20% และ' + text
                L.append(f"| {KIND_TH[n['kind']]} | {n['name']} | {text} |")
            L.append('')
    return '\n'.join(L)


def splice(path, marker, text):
    s = open(path, encoding='utf-8').read()
    a, b = f'<!-- {marker} START -->', f'<!-- {marker} END -->'
    i, j = s.index(a) + len(a), s.index(b)
    open(path, 'w', encoding='utf-8').write(s[:i] + '\n' + text + '\n' + s[j:])


if __name__ == '__main__':
    readme = os.path.join(BUILD_DIR, 'README.md')
    splice(readme, 'SIN TABLE', sin_table())
    splice(readme, 'TREE TABLES', tree_tables())
    splice(readme, 'ASC TABLES', asc_tables())
    print('README tables written')
