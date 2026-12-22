#!/usr/bin/env python3.12
# webkit.py — เล่นเกมใน WebKit (เครื่องยนต์เดียวกับ Safari) แทน iPhone จริง: เริ่มเกม คุย เปิดทุกหน้า สู้ เข้าร้าน ปิดแล้วเปิดใหม่
#   apt install gir1.2-webkit2-4.1 python3-gi-cairo xvfb     xvfb-run -a python3.12 game/qa/78/tools/webkit.py เกม.html โฟลเดอร์ภาพ [กว้าง สูง]
import gi, sys, os, time, tempfile
gi.require_version('Gtk', '3.0'); gi.require_version('WebKit2', '4.1'); gi.require_foreign('cairo')
from gi.repository import Gtk, WebKit2, GLib
GAME, OUT = os.path.abspath(sys.argv[1]), sys.argv[2]; w, h = (int(x) for x in (sys.argv[3:5] or (844, 390))); os.makedirs(OUT, exist_ok=True); T0 = time.time()
# แสร้งเป็นจอสัมผัส และเก็บ error ทุกแบบไว้
PRE = """window.__err = []; addEventListener('error', e => __err.push('error ' + (e.error && e.error.stack || e.message))); addEventListener('unhandledrejection', e => __err.push('promise ' + (e.reason && e.reason.stack || e.reason)));
for (const k of ['error', 'warn']) { const f = console[k]; console[k] = (...a) => { __err.push(k + ' ' + a.map(x => x && x.stack || String(x)).join(' ')); f.apply(console, a); }; }
const mm = window.matchMedia.bind(window); window.matchMedia = q => /pointer: *coarse|hover: *none/.test(q) ? Object.assign(Object.create(EventTarget.prototype), { matches: true, media: q, addEventListener() {}, addListener() {} }) : mm(q); try { Object.defineProperty(navigator, 'maxTouchPoints', { get: () => 5 }); } catch (e) {}
window.__w = ms => new Promise(r => setTimeout(r, ms)); window.__till = async (f, s) => { const t = Date.now(); while (Date.now() - t < s * 1000) { try { if (f()) return true; } catch (e) {} await __w(150); } return false; };
window.__tap = re => { const b = [...document.querySelectorAll('button')].find(b => b.offsetParent && !b.disabled && new RegExp(re).test(b.textContent)); if (b) b.click(); return !!b; };
window.__play = () => !!(window.G && G.W && G.W.world && G.UI.cur === 'play' && !G.paused); setInterval(() => window.__tap('เล่นแนวตั้งไปก่อน'), 700);"""
page = lambda p: (p, f"__tap('^{p}'); await __w(2600); return true;", "__tap('กลับไปเดิน') || document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await __w(500); return __till(__play, 8);")
STEPS = [
  ('หน้าแรก', "return __till(() => window.G && G.UI && [...document.querySelectorAll('button')].some(b => /เริ่มเกม|ตัวใหม่/.test(b.textContent)), 60);", None),
  ('เลือกอัศวิน', "__tap('เริ่มเกม|ตัวใหม่'); await __w(2500); return true;", None),
  ('เมืองหลวง', "__tap('เริ่มผจญภัย'); await __w(5000); if (G.cine) G.cine.skip(); const ok = await __till(__play, 90); await __w(5200); return ok;", None),
  ('ไปหาเพนนี', "const e = document.querySelector('.aq .tk.lead'); if (e) e.click(); return __till(() => !G.W.path && /คุยกับ/.test((document.querySelector('.ah .use:not([hidden])') || {}).textContent || ''), 60);", None),
  ('คุย', "document.querySelector('.ah .use').click(); await __w(2500); return !!document.querySelector('#stage.wtalk');", "for (let i = 0; i < 40 && !__play(); i++) { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await __w(250); } return __play();"),
  page('ตัวละคร'), page('กระเป๋า'), page('สกิล'), page('ต้นไม้'), page('ภารกิจ'), page('แผนที่โลก'),
  ('สู้ในทุ่ง', "G.world.go('z01_f2', { heal: true }); await __till(() => __play() && G.W.world.id === 'z01_f2', 60); G.botOn = true; const k = await __till(() => G.W.kills >= 4, 90); return k;", "G.botOn = false; return true;"),
  ('เมืองกังหัน', "G.world.go('z01_town', { heal: true }); const ok = await __till(() => __play() && G.W.world.id === 'z01_town', 60); await __w(4500); return ok;", None),
  ('ร้านค้า', "G.UI.town('shop'); await __w(4000); return G.UI.cur === 'town';", "__tap('กลับไปเดิน'); return __till(__play, 10);"),
  ('คอกสัตว์', "G.UI.town('mounts'); await __w(3000); return G.UI.cur === 'town';", "__tap('กลับไปเดิน'); return __till(__play, 10);"),
  ('เจ้าถิ่น', "G.world.go('z02_f2', { heal: true }); await __till(() => __play() && G.W.world.id === 'z02_f2', 60); G.pl.level = 30; G.sys.setPlayer(G.pl.inv, { lv: 30 }); G.typicalGear(G.pl); G.autoBuild(G.pl); G.world.go('z02_f2', { heal: true }); await __w(1500); await __till(__play, 60); const q = G.W.lords[0]; G.W.player.x = q.g.x - 420; G.W.player.z = q.g.y; G.botOn = true; const ok = await __till(() => G.W.boss, 30); await __w(9000); return ok;", "G.botOn = false; G.save(); return true;"),
]
S = WebKit2.Settings(); S.set_enable_webaudio(True); S.set_enable_write_console_messages_to_stdout(False); S.set_allow_file_access_from_file_urls(True); S.set_property('media-playback-requires-user-gesture', False)
M = WebKit2.UserContentManager(); M.add_script(WebKit2.UserScript.new(PRE, WebKit2.UserContentInjectedFrames.ALL_FRAMES, WebKit2.UserScriptInjectionTime.START, None, None))
tmp = tempfile.mkdtemp(); C = WebKit2.WebContext.new_with_website_data_manager(WebKit2.WebsiteDataManager(base_data_directory=tmp, base_cache_directory=tmp))      # เซฟของรอบนี้เท่านั้น
v = WebKit2.WebView(web_context=C, settings=S, user_content_manager=M); W = Gtk.OffscreenWindow(); W.set_default_size(w, h); W.add(v); W.show_all(); bad = 0
def js(code, then):
    def done(o, r):
        try: x = v.call_async_javascript_function_finish(r).to_string()
        except Exception as e: x = 'ERR ' + str(e)
        then(x)
    v.call_async_javascript_function(code, -1, None, None, None, None, done)
def say(ok, t):
    global bad; bad += not ok; print(('✓ ' if ok else '✗ ') + t, f'({time.time() - T0:.0f} วิ)', flush=True)
def finish():
    def end(x): say(x == '0', 'error ในหน้า ' + x); print('ผ่านหมด' if not bad else f'ไม่ผ่าน {bad}'); Gtk.main_quit()
    js("return __err.length ? __err.length + '\\n' + __err.slice(0, 8).map(e => e.slice(0, 400)).join('\\n') : '0';", end)
def run(i):
    if i == len(STEPS): return again()
    name, code, after = STEPS[i]
    def shot(ok):
        def got(o, r):
            v.get_snapshot_finish(r).write_to_png(f'{OUT}/{i + 1:02d}_{name}.png'); say(ok == 'true', name + ('' if ok == 'true' else ' ' + ok))
            js(after, lambda x: (x == 'true' or say(False, 'หลัง ' + name + ' ' + x), run(i + 1))) if after else run(i + 1)
        v.get_snapshot(WebKit2.SnapshotRegion.VISIBLE, WebKit2.SnapshotOptions.NONE, None, got)
    js(code, shot)
state = {'n': 0, 'was': ''}
def again():      # ปิดแล้วเปิดใหม่ เล่นต่อได้ที่เดิม
    def kept(x): state['was'] = x; v.reload()
    js("const e = __err.slice(); G.save(); window.onbeforeunload = null; sessionStorage.__e = JSON.stringify(e); return G.W.world.id + ' Lv ' + G.pl.level + ' ทอง ' + Math.round(G.pl.inv.gold);", kept)
def loaded(view, ev):
    if ev != WebKit2.LoadEvent.FINISHED: return
    state['n'] += 1
    if state['n'] == 1: GLib.timeout_add(800, lambda: run(0) or False)
    else: js("__err.push(...JSON.parse(sessionStorage.__e || '[]')); await __till(() => __tap('เล่นต่อ'), 60); await __till(__play, 90); await __w(2500); return G.W.world.id + ' Lv ' + G.pl.level + ' ทอง ' + Math.round(G.pl.inv.gold);", lambda x: (say(x == state['was'], f"เปิดใหม่แล้วเล่นต่อ: {state['was']} → {x}"), finish()))
v.connect('load-changed', loaded); GLib.timeout_add_seconds(900, lambda: (print('หมดเวลา'), Gtk.main_quit())); v.load_uri('file://' + GAME); Gtk.main(); sys.exit(1 if bad else 0)
