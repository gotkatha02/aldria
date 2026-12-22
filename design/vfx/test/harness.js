// เปิด game/src/46_vfx.js ใน node ด้วย WebGL ปลอม แล้วเก็บจุดสามเหลี่ยมที่จะวาดในแต่ละชั้น
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '../../..');
module.exports = function load(file, iso) {
  let last = null; const K = { ACTIVE_UNIFORMS: 7, LINK_STATUS: 8, COMPILE_STATUS: 9 };
  const gl = new Proxy({}, { get: (_, k) => k in K ? K[k] : k === 'getProgramParameter' ? (p, q) => q !== 7 && true : k === 'isContextLost' ? () => false : k === 'bufferSubData' ? (a, b, d) => { last = d.slice(); } : /^[A-Z0-9_]+$/.test(String(k)) ? 1 : () => ({}) });
  const canvas = () => ({ width: 0, height: 0, getContext: () => gl, addEventListener() {} });
  let now = 0; const G = { VIEW: { w: 1280, h: 720 }, toScreen: iso ? (W, x, z, y) => [x + 640, z * 0.5 + 400 - (y || 0)] : (W, x, z, y) => [x - W.cam.x, 380 + z - (y || 0)] };
  const box = { G, document: { createElement: canvas }, performance: { now: () => (now += 16) }, matchMedia: () => ({ matches: false }), console, Math, Float32Array, Uint32Array }; vm.createContext(box);
  const src = fs.readFileSync(file || path.join(ROOT, 'game/src/46_vfx.js')); vm.runInContext((/gz$/.test(file) ? require('zlib').gunzipSync(src) : src).toString('utf8'), box);
  const W = { cam: { x: 0 }, helpers: [], player: null };
  return { G, V: G.Vfx, W, ST: 11, UN: 56,
    // จุดของหนึ่งชั้น: Float32Array ทีละ 11 ช่อง (x, y ช่อง 0 1 คูณ 56 ได้พิกเซลจอ y กลับหัว, ความทึบช่อง 6)
    layer(l) { last = null; G.Vfx.draw({ drawImage() {} }, W, l); return last || new Float32Array(0); } };
};
