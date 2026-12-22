// browser.js: ส่วนที่ต้องใช้เบราว์เซอร์: ที่เก็บในเครื่อง ขอที่เก็บถาวร ไฟล์ และก้อปข้อความ
(function (root) {
  'use strict';
  // localStorage ถ้าใช้ได้ ไม่ได้คืน null (AldriaSaves.open(null) เล่นได้แต่ปิดแล้วหาย)
  function local() { try { const s = root.localStorage, k = 'aldria_saves_try'; s.setItem(k, '1'); s.removeItem(k); return s; } catch (e) { return null; } }
  // ขอให้เบราว์เซอร์ไม่ล้างเซฟเองเมื่อเครื่องที่เต็ม  คืน true ได้แล้ว / false ยังไม่ให้ / null เครื่องนี้ไม่มี
  async function persist(ask) { try { const s = root.navigator && root.navigator.storage; if (!s || !s.persisted) return null; return (await s.persisted()) || (ask !== false && s.persist ? await s.persist() : false); } catch (e) { return null; } }
  function toFile(text, d) {
    d = new Date(d || Date.now()); const p = n => String(n).padStart(2, '0'), a = document.createElement('a'), url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    a.href = url; a.download = `aldria-save-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.txt`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 20000);
  }
  async function copy(text) { try { await navigator.clipboard.writeText(text); return true; } catch (e) { const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (x) { /* ก้อปเองไม่ได้ */ } t.remove(); return ok; } }
  root.AldriaSaves = Object.assign(root.AldriaSaves || {}, { local, persist, toFile, copy });
})(window);
