#!/usr/bin/env python3
"""play.py — เกมจริงในเบราว์เซอร์: ทุกท่าของมอนทุกตัวต้องมีภาพของ game/foefx ขึ้นจริง
  python3 game/foefx/test/play.py           บังคับมอนทุกตัวใช้ทุกท่าทีละท่า ในดันของมันเอง (ราว 3 นาที)
  python3 game/foefx/test/play.py --bot     ให้บอตเล่นดัน 1-7 ตามปกติ แล้วนับว่าเจอท่าอะไรบ้าง (ราว 10 นาที)
ต้องมี: pip install playwright && playwright install chromium"""
import json, os, sys, time
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..')); sys.path.insert(0, os.path.join(ROOT, 'game', 'tools'))
import browser as B

DUNGEONS = [int(a) for a in sys.argv[1:] if a.isdigit()] or range(1, 8)
# ท่าที่กติกาของเกมยังไม่เรียก (game/src/54_monsters.js คืน false)  เทสต์นี้สั่งวงเตือนแทนกติกา เพื่อยืนยันว่ากติกามาเมื่อไรภาพขึ้นเอง
NOT_IN_RULES = {('ภูตหมอกเงา', 'hollow'), ('ร่างเงาหมาป่า', 'hollow'), ('อัศวินระฆังกลวง', 'hollow'), ('นางพญามดทอง', 'bomb')}
SETUP = """()=>{ G.calls=0; const D=G.drawWorld; let n=0; G.drawWorld=(W,dt,real)=>{ if(++n%G.every===0) D(W,dt,real); else if(G.foeFx) G.foeFx.frame(W,dt); }; G.every=9; }"""
START = "([no,sin])=>{const d=G.dunInfo(no);G.pl=G.testHero(sin,Math.round(d.lv[0]+6),G.stylesOf(sin)[0].title);G.pl.cleared=no-1;G.pl.seen={};G.thriftFixed=1;G.setThrift(0);G.stageR.auto=false}"

def enter(g, no, floor, sin='โทสะ'):
    g.evaluate(START, [no, sin]); g.evaluate(f'void G.jumpTo({no},{floor})'); B.settle(g, 60000)
    for _ in range(80):
        g.evaluate('__step(15)')
        if g.evaluate("G.cine?(G.cine.skip(),true):false"): break

# ล้างห้อง วางมอนตัวเดียว ให้ใช้ท่าเดียว แล้วรอจนภาพขึ้น
FORCE = """([name,key,boss,secs])=>{ const W=G.W,p=W.player,S=G.foeFx.stats,want=name+'|'+key.replace(/^boss:/,''); S.pairs.delete(want);
  let e=null; if(boss){ e=W.boss; if(!e) return 'ไม่มีบอส'; } else { for(const o of W.ents) if(o.team==='m'){ o.dead=true; o.deadT=9; if(o.m)o.m.dead=true; } W.asleep=[]; const q=G.freeSpot(W,p.x+230,p.z+30,26,p), D=G.MON.monsters.find(m=>m.name===name); e=G.spawnMon(W,name,W.monLevel||10,{x:q.x,z:q.z,kind:D.kind}); }
  W.warns=[]; W.zones=[]; W.proj=[]; e.mods=[]; e.wait=0; e.wake=0; e.windup=0; e.onWind=null; e.hidden=false; e.dash=null; p.iframe=0;
  if(key==='heal'){ const q=G.freeSpot(W,e.x+60,e.z+60,26,p), k=G.spawnMon(W,name,W.monLevel||10,{x:q.x,z:q.z}); k.hp=k.maxHp*0.4; k.skills=[]; k.wait=0; }
  const sk=e.skills.find(s=>s.key===key); if(!sk) return 'ไม่มีสกิลนี้ในตัวมอน'; let t=0; const hp=()=>{ p.hp=p.maxHp; p.dead=false; e.hp=Math.max(e.hp,e.maxHp*0.5); if(boss) e.hp=e.maxHp*0.29; };
  for(;t<secs*60;t++){ hp(); for(const s of e.skills) s.cdT=s===sk&&t%240<200&&!(e.windup>0)?0:Math.max(s.cdT||0,5); e.atkT=9; if(e.sleeping) e.sleeping=0; const d=G.dd(e.x,e.z,p.x,p.z); if(d>420&&!e.dash&&!(e.windup>0)&&!e.hidden){ const q=G.freeSpot(W,p.x+220,p.z,30,p); e.x=q.x; e.z=q.z; } if(key==='split'&&t===20){ e.hp=1; hp.x=1; } if(key==='split'&&t>20&&!e.dead){ G.dropDead(W,e); } if(e.role==='ระเบิด'){ e.atkT=0; }
    __step(1); if(S.pairs.has(want)) { for(let i=0;i<110;i++){ hp(); __step(1); } return ''; } if(!G.W||G.W.over) return 'ฉากจบก่อน'; }
  return 'ไม่ขึ้นใน '+secs+' วิ'; }"""

# วงเตือนแบบที่กติกาควรสั่ง: ท่าง้างของมอน + G.addWarn ที่มี src
FAKE = """([name,key])=>{ const W=G.W,p=W.player,S=G.foeFx.stats,want=name+'|'+key; for(const o of W.ents) if(o.team==='m'){ o.dead=true; o.deadT=9; if(o.m)o.m.dead=true; } W.asleep=[]; const q=G.freeSpot(W,p.x+230,p.z+30,26,p), D=G.MON.monsters.find(m=>m.name===name), e=G.spawnMon(W,name,W.monLevel||10,{x:q.x,z:q.z,kind:D.kind}); e.wait=0; e.mods=[]; __step(9); e.windup=9; e.view.play('windup',{skill:key,dur:1.2});
  G.addWarn(W,{shape:'circle',x:key==='bomb'?e.x:p.x,z:key==='bomb'?e.z:p.z,r:key==='bomb'?115:70,tele:1.2,dmg:1,el:e.element,src:e}); const h=G.foeFx.stats.hits; h.clear(); for(let i=0;i<110;i++){ p.hp=p.maxHp; __step(1); } return S.pairs.has(want)&&h.size?'':'ภาพไม่ขึ้น'; }"""

def main():
    bot = '--bot' in sys.argv; M = json.load(open(os.path.join(ROOT, 'design/monsters/monsters.json'), encoding='utf-8')); t0 = time.time()
    moves = [(m['dungeon'], m['name'], s if isinstance(s, str) else s['key'], m['kind']) for m in M['monsters'] for s in m.get('skills', [])]; g = B.session(vw=1000, vh=560, dpr=1, touch=False); g.evaluate(SETUP); ok, bad, off = 0, [], 0; seen = set()
    for no in DUNGEONS:
        mine = [m for m in moves if m[0] == no]
        if bot:
            for floor in (1, 2, 3, 4):
                enter(g, no, floor); g.evaluate('G.botOn=true'); g.evaluate('G.every=40')
                for _ in range(26):      # เวลาในเกมราว 100 วิต่อชั้น
                    if g.evaluate("()=>{for(let i=0;i<240;i++){const W=G.W;if(!W||W.over)return true;const p=W.player;if(p.hp<p.maxHp*.6)p.hp=p.maxHp;__step(1)}return false}"): break
            P = set(g.evaluate("[...G.foeFx.stats.pairs]")); hit = [m for m in mine if f"{m[1]}|{m[2].replace('boss:', '')}" in P]; seen |= P; print(f'ดัน {no}: บอตเจอ {len(hit)}/{len(mine)} ท่า  ยังไม่เจอ:', ', '.join(m[1] + ' ' + m[2] for m in mine if m not in hit) or '-', flush=True); ok += len(hit); continue
        for floor in (1, 4):
            L = [m for m in mine if (m[3] == 'boss') == (floor == 4)]; enter(g, no, floor)
            for _, name, key, kind in L:
                if (name, key) in NOT_IN_RULES:
                    r = g.evaluate(FAKE, [name, key]); off += 1
                    if r: bad.append(f'ดัน {no} {name} {key} (สั่งแทนกติกา): {r}')
                    continue
                r = g.evaluate(FORCE, [name, key, kind == 'boss', 14]); 
                if r: bad.append(f'ดัน {no} {name} {key}: {r}')
                else: ok += 1
        print(f'ดัน {no}: ผ่าน {ok} ท่า ({round(time.time() - t0)} วิ)', flush=True)
    st = g.evaluate("()=>{const s=G.foeFx.stats,o={};for(const k in s)if(k!=='pairs')o[k]=[...s[k]];return o}"); print('โดน', len(st['hits']), 'แบบ  ลูกยิง', st['shots'], ' ของค้าง', st['haz'], ' ม็อด', st['mods'])
    for e in g.er[:5]: print('ERR', e)
    for b in bad: print('ไม่ผ่าน', b)
    print(f'{"บอตเจอ" if bot else "ผ่าน"} {ok} จาก {len([m for m in moves if m[0] in DUNGEONS])} ท่า' + (f'  (อีก {off} ท่ากติกาเกมยังไม่เรียก สั่งวงแทนแล้วภาพขึ้นครบ)' if off else '')); g.close_all(); sys.exit(1 if (bad or g.er) and not bot else 0)
main()
