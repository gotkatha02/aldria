/* Aldria build planner engine: the same math as the balance tools.
 *   damage   design/build/tools/sim_builds.py (make_mods, FullSim) and skills/tools/sim_balance.py
 *   defence  design/monsters/tools/build_monsters.py (defence) and sim_survival.py (sustain, fights)
 * Checked against the Python tools by tools/test_engine.js (tools/parity_cases.json).
 * Works in the browser (window.AldriaEngine) and in Node (require).
 */
(function (root) {
  'use strict';

  function create(D) {
    const C = D.consts;
    const GEM = new Map(D.gems.map(g => [g.name, g]));
    const GEM_BY_ID = new Map(D.gems.map(g => [g.id, g]));
    const RUNE = new Map(D.runes.map(r => [r.name, r]));
    const NODE = new Map(D.tree.nodes.map(n => [n.id, n]));
    const ASC = new Map(D.ascs.map(a => [a.name, a]));
    const SIN = new Map(D.sins.map(s => [s.name, s]));
    const AFF = new Map(D.affixes.map(a => [a.key, a]));
    const PWR = new Map(D.powers.map(p => [p.name, p]));
    const SET = new Map(D.sets.map(s => [s.name, s]));
    const PWR_FITS = new Map(D.powers.map(p => [p.name, new Set(p.fits)]));
    const SET_FITS = new Map(D.sets.map(s => [s.name, new Set(s.fits)]));
    const RUNE_FITS = new Map(D.runes.map(r => [r.name, new Set(r.fits)]));
    const ADJ = new Map();
    for (const n of D.tree.nodes) ADJ.set(n.id, []);
    for (const [a, b] of D.tree.edges) { ADJ.get(a).push(b); ADJ.get(b).push(a); }
    const SV = D.survival;
    const P = SV.PLAYER;
    const CASTER = new Set(C.CASTER);
    const SLOT = { w: 'อาวุธ', a: 'เครื่องประดับ', h: 'หมวก', t: 'เสื้อ', b: 'กางเกง (รวมรองเท้า)', s: 'มือรอง: โล่' };
    const SLOT_ORDER = [SLOT.w, SLOT.a, SLOT.h, SLOT.t, SLOT.b, SLOT.s];

    // ------------------------------------------------------------ level rules (sim_builds.py)
    const socketsAt = L => (L < 15 ? 1 : (L < 57 ? 2 : 3));
    const tierAt = L => (L < 35 ? 0 : (L < 70 ? 1 : 2));
    const ascPointsAt = L => (L < 29 ? 0 : L < 57 ? 2 : L < 85 ? 4 : L < 99 ? 6 : 8);
    const slotsAt = L => (L < 43 ? 4 : (L < 71 ? 5 : 6));
    const treePointsAt = L => Math.max(0, L - 1);
    const affixCountAt = L => (L < 25 ? 1 : (L < 60 ? 2 : 3));
    const qTypical = L => 0.85 + 0.15 * Math.min(1.0, L / C.LEVEL);
    const effAt = L => 1 + 0.014 * (Math.min(C.GEM_MAX_REQ, L) - 1);
    const powerAt = L => D.power[Math.max(1, Math.min(99, L)) - 1];
    const mainDps = L => powerAt(L) * C.D0 * effAt(L);
    const affixFull = (key, L) => { const a = AFF.get(key); return a.lv1 + (a.lv99 - a.lv1) * (Math.min(99, Math.max(1, L)) - 1) / 98; };

    function gemLevelAt(g, L) {
      const base = g.lvl;
      if (L < base) return 0;
      let lv = 1;
      for (let n = 2; n <= 20; n++) if (base + Math.round((n - 1) * (96 - base) / 19) <= L) lv = n;
      return lv;
    }

    // ------------------------------------------------------------ rune and item models (build_runes / build_items)
    const BS = C.BUILD_SHARE, CDS = C.CD_SHARE, DEFR = C.DEF_REDUCTION, PIERCING = new Set(C.PIERCING);
    const V = v => [v, v];
    const MODELS = {
      more: (p) => V(1 + p.x),
      echo: (p) => V(1 + p.x),
      split: (p, c) => [1 - p.less, (1 - p.less) * (c.pack + 0.45 * p.n) / c.pack],
      pierce: (p, c) => [1 - p.less, (1 - p.less) * (PIERCING.has(c.shape) ? 1.0 : Math.max(1.0, 3.0 / c.pack))],
      chain: (p, c) => [1.0, (c.pack + 0.8 * p.n * p.x) / c.pack],
      farshot: (p) => V(1 + 0.6 * p.x),
      shotgun: (p) => [0.95 * (1 + 2 * p.x), 0.95 * (1 + 0.5 * p.x)],
      fragment: (p, c) => [1.0, (c.pack + 0.5 * p.n * p.x) / c.pack],
      return_: (p, c) => (c.shape !== 'return' ? [1 + 0.8 * p.x, 1 + p.x] : [1.0, 1.0]),
      ricochet: (p, c) => [c.shape !== 'chain' ? 1 + p.m * p.x : 1.0, (c.pack + 0.7 * p.n * p.x) / c.pack],
      area: (p) => [1.0, 1 + 0.7 * p.a],
      conc: (p) => [1 + p.x, (1 + p.x) * 0.72],
      linger: (p) => V(1 + 0.75 * p.d * p.x),
      linger_ch: (p) => V(1 + 0.75 * p.x),
      pull: () => [1.0, 1.08],
      corpse: (p) => [1.0, 1 + 0.6 * p.x],
      heavy: (p) => V((1 + p.x) / (1 + p.s)),
      cond: (p) => V(1 + p.share * p.x),
      dot_add: (p) => V(1 + 1.1 * p.x),
      taken: (p) => V(1 + p.x / BS),
      proc_area: (p, c) => { const cc = p.cc == null ? 1 : p.cc; return [cc * (1 + p.eff * p.x), cc * (1 + p.eff * p.x * p.tg / c.pack)]; },
      proc_chain: (p, c) => [1.0, 1 + 0.8 * p.n * p.x / c.pack],
      proc_st: (p, c) => { const k = p.dot ? 1.1 : 1.0; return [1 + k * p.x, 1 + k * p.x / c.pack]; },
      boss: (p, c) => [1 + p.x, 1 + p.x / c.pack],
      lowlife: (p) => V(1 + 0.4 * p.x),
      pen: (p) => V((1 - DEFR * (1 - p.p)) / (1 - DEFR)),
      haste_stack: (p) => [1 + 5 * p.x, 1 + 1.5 * p.x],
      wound_stack: (p) => [1 + 5 * p.x, 1 + 2 * p.x],
      splash: (p, c) => [0.95, 0.95 * (c.pack + 2 * p.x) / c.pack],
      charge: (p) => V(1 + CDS * 1.75 * p.x / BS),
      cdr_hit: (p) => V(1 + CDS * Math.min(1.0, p.sec / 0.8) / BS),
      ambush: (p) => [1.0, 1 + 0.5 * p.x],
      fast: (p) => V((1 - p.less) / (1 - p.s)),
      moon: (p) => V((1 + p.x + 0.9) / 2),
      util: () => [1.0, 1.0],
      thorn_apply: (p) => [1 + 0.015 * 10 / BS, 1 + 0.015 * Math.min(10, 2 + 2 * p.n) / BS],
      thorn_amp: (p) => [1 + 10 * p.x, 1 + 3 * p.x],
      thorn_burst: (p, c) => [1 + 0.4 * p.x, 1 + 0.4 * p.x * 3.5 / c.pack],
      thorn_spread: (p) => [1.0, 1 + 0.04 * p.n],
      minion: (p) => V(1 + p.x),
      cond_area: (p) => [1 + p.share * p.x, (1 + p.share * p.x) * (1 + 0.7 * p.a)],
      width_more: (p) => [p.cc * (1 + p.x), p.cc * (1 + p.x) * (1 + 0.5 * p.w)],
      more_frag: (p, c) => [1 + p.x, (1 + p.x) * (c.pack + 0.15 * p.n) / c.pack],
      pk_more: (p) => [1 + p.x, (1 + p.x) * p.g],
      area_more: (p) => [1 + p.x, (1 + p.x) * (1 + 0.7 * p.a)],
      jump: (p, c) => [1.0, 1 + 0.7 * p.n * p.x / c.pack],
      seekers: (p, c) => [1 + 0.5 * p.n * p.x, 1 + p.n * p.x / c.pack],
      flat: (p) => V(1 + p.share / BS),
      chain_more: (p, c) => [1 + p.x, (1 + p.x) * (c.pack + 0.8 * p.n) / c.pack],
      hooks: (p, c) => [1 + p.x, (1 + p.x) * (c.pack + 0.9 * (p.n - 1)) / c.pack],
      // items only
      proc_nth_st: (p, c) => [1 + p.y / p.n, 1 + p.y / (p.n * c.pack)],
      proc_nth_area: (p, c) => [1 + p.y / p.n, 1 + p.y * p.tg / (p.n * c.pack)],
      proc_chance_area: (p, c) => [1 + p.c * p.y, 1 + p.c * p.y * p.tg / c.pack],
      minion_fast: (p) => V((1 + p.s) * (1 + p.x)),
      splash_free: (p, c) => [1.0, (c.pack + 2 * p.x) / c.pack],
      helpers: (p) => [1 + p.share * p.n * p.up / BS, 1 + p.share * p.n / (BS * 2.0)],
      helpers_rel: (p) => [1 + p.y * p.n * p.up, 1 + p.y * p.n / 2.0],
      meteor_rel: (p, c) => [1 + p.sec / p.cd, 1 + p.sec / p.cd * p.tg / c.pack],
    };

    // ------------------------------------------------------------ modifiers (sim_builds.Mods)
    class Mods {
      constructor() {
        this.gm = new Map(); this.inc = new Map(); this.inc_min = 0; this.inc_all = 0;
        this.eff = new Map(); this.time = new Map(); this.cdm = new Map(); this.costm = new Map();
        this.hpcost = new Set(); this.aura = {}; this.taken_rune = 0; this.wounds = 0; this.taken_st = 0;
        this.selfm = [1, 1]; this.minm = [1, 1]; this.procs = [];
        this.sp = 0; this.regen = 0; this.cost = 0; this.blood = false; this.min_speed = 0; this.charge = 0;
        this.cdr_hit = 0; this.aura_eff = new Map(); this.overload = 0; this.shadow_per = 0; this.shadow_n = 0;
        this.minion_share = 0; this.crit_g = new Map(); this.inc_min_scope = new Map(); this.hybrid = 0;
        this.wound_amp = 0; this.notes = [];
        // totals of the ninja nodes and what they come to (averageNinja): damage of the whole build, of a skill used after
        // the right thing, and of the clones, each as [single target, pack]
        this.nt = {}; this.live = [1, 1]; this.boost = new Map(); this.clone_s = 0; this.clone_up = 1; this.clone_k = 1;
      }
      gmOf(n) { let v = this.gm.get(n); if (!v) { v = [1, 1]; this.gm.set(n, v); } return v; }
      g_mul(n, st, pk) { const v = this.gmOf(n); v[0] *= st; v[1] *= pk; }
      one(map, n) { return map.has(n) ? map.get(n) : 1.0; }
      zero(map, n) { return map.has(n) ? map.get(n) : 0.0; }
      mulm(map, n, x) { map.set(n, this.one(map, n) * x); }
      addm(map, n, x) { map.set(n, this.zero(map, n) + x); }
      a(k) { return this.aura[k] || 0; }
      adda(k, x) { this.aura[k] = (this.aura[k] || 0) + x; }
    }

    const isDmg = g => Boolean(g.damage) && g.role !== 'summon';

    function scopeFits(scope, g, weapon) {
      if (scope === 'all') return true;
      if (scope.startsWith('w:')) {
        if (!scope.slice(2).split('|').includes(weapon)) return false;
        return CASTER.has(weapon) ? g.tags.includes('เวท') : g.tags.includes('โจมตี');
      }
      if (scope === 'กายภาพ!') return g.element === 'กายภาพ';
      const ninja = ninjaScope(scope, g);
      return ninja === null ? g.tags.includes(scope) : ninja;
    }

    // ------------------------------------------------------------ the ninja nodes of the tree as averages
    // (design/build/tools/ninja_tree.py; a fight in the game takes them out again and does the real thing)
    const NJ = C.NINJA, NT = NJ.tree, HARD = ['มึน', 'แช่แข็ง', 'ตรึง', 'ใบ้'], HIDERS = ['ซ่อนตัว', 'อำพรางกาย', 'ระเบิดควันนินจา'];
    const NT_SUMS = new Set(['chakra', 'chakra_regen', 'afterdodge', 'control', 'seal', 'lowhp', 'unseen', 'clones', 'rx', 'rx_mark', 'rx_spread', 'rx_rest']);
    const NT_PAIRS = new Set(['sunder', 'dream', 'clone_life', 'kill_stealth', 'bottomless', 'held']), NT_LAST = new Set(['boss_control', 'one_bar']);
    const oneTarget = g => g.ctx.shape === 'st' || g.ctx.shape === 'st2';
    const hardest = (g, f) => Math.max(0, ...(g.ccv || []).filter(c => HARD.includes(c[0])).map(f));

    // one mod of a ninja node; false when it is a mod of another kind
    function ninjaMod(t, m) {
      const k = m[0], add = (key, v) => { t[key] = (t[key] || 0) + v; };
      if (NT_SUMS.has(k)) add(k, m[1]);
      else if (NT_PAIRS.has(k)) { add(k, m[1]); add(k + '2', m[2]); }
      else if (NT_LAST.has(k)) t[k] = Math.max(t[k] || 0, m[1]);
      else if (k === 'chakra_kill') add(m.length > 2 ? 'chakra_kill_own' : k, m[1]);
      else if (k === 'weave') add('weave_' + m[1], m[2]);
      else if (k === 'clone_swap') t[k] = 1;
      else return false;
      return true;
    }
    // null when the scope is an ordinary one
    function ninjaScope(scope, g) {
      if (scope === 'นินจา') return Boolean(g.school);
      if (scope === 'ติดธาตุ') return Boolean(g.rx && g.rx.length);
      if (scope === 'ร่างแยก!') return Boolean(g.s.clones);
      const [kind, name] = scope.split(':');
      return kind === 'สำนัก' ? g.school === name : kind === 'นอก' ? g.school !== name : null;
    }
    // damage of elemental reactions as a share of the build's DPS: the main attack keeps its element on the target all
    // the time, a second one has to land while the first still sticks, and the target rests after every reaction
    function reactionShare(gems, rate, main, markS, restS, spread, pack) {
      const always = new Set(), often = {};
      for (const g of gems) for (const el of g.rx || []) {
        if (g.name === main) always.add(el);
        else if (rate.has(g.name)) often[el] = (often[el] || 0) + rate.get(g.name);
      }
      const hits = NJ.reactions.map(r => {
        const [a, b] = r.pair, A = often[a] || 0, B = often[b] || 0;
        const n = always.has(a) || always.has(b) ? (always.has(a) ? B : A) : B * (1 - Math.exp(-A * markS)) + A * (1 - Math.exp(-B * markS));
        return [n, r.dps_s, pack ? (NT.rx_targets[r.key] + spread) / NT.pack : 1.0];
      });
      const busy = 1 + hits.reduce((q, h) => q + h[0], 0) * restS;
      return hits.reduce((q, [n, d, k]) => q + n / busy * d * k, 0);
    }
    function averageNinja(M, gems, main) {
      const get = k => M.nt[k] || 0, S = NJ.sunder, rate = new Map();
      for (const g of gems) if (g.cooldown_s && !['spam', 'channel', 'aura'].includes(g.role)) rate.set(g.name, 1 / Math.max(0.8, g.cooldown_s * M.one(M.cdm, g.name) / (1 + M.a('cdr'))));
      const cast = gems.filter(g => rate.has(g.name)), hits = cast.filter(isDmg), live = M.live = [1 + NT.low_hp * get('lowhp'), 1 + NT.low_hp * get('lowhp')];
      const n = [0, 0];                                 // enemies just out of control
      for (const g of cast) { const v = hardest(g, c => c[2]) * rate.get(g.name); n[0] += v; n[1] += v * (oneTarget(g) ? 1 / NT.pack : 1.0); }
      const held = [0, 0];                              // seconds of control per second on a target: alone, each of a pack
      for (const g of cast) { const s = hardest(g, c => c[1] * c[2]) * rate.get(g.name); held[0] += s; held[1] += s / (oneTarget(g) ? NT.pack : 1); }
      for (const i of [0, 1]) { live[i] *= 1 + get('dream') * Math.min(1.0, get('dream2') * n[i]); const q = Math.min(1.0, NT.held_share[i] * held[i] * (1 + get('control'))); live[i] *= 1 + get('held') * q - get('held2') * (1 - q); }
      for (const g of cast) {
        const r = rate.get(g.name);
        if (g.s.sp.includes('sunder')) {
          const more = (S.taken + get('sunder')) * Math.min(1.0, (S.seconds + get('sunder2')) * r) - S.taken * Math.min(1.0, S.seconds * r);
          live[0] *= 1 + more; live[1] *= 1 + more / NT.pack;
        }
        if (g.name === 'ผนึกวิชา') {
          const v = g.effects.find(f => f.label === 'เป้ารับดาเมจเพิ่ม %').L20 / 100;
          live[1] *= 1 + v * M.one(M.eff, g.name) * Math.min(1.0, g.duration_s * r) * get('seal') / NT.pack;
        }
      }
      if (['rx', 'rx_mark', 'rx_spread', 'rx_rest'].some(k => get(k))) {
        const K = NJ.marks;
        for (const i of [0, 1]) {
          const was = reactionShare(gems, rate, main, K.seconds, K.cooldown_s, 0, i);
          live[i] *= 1 + reactionShare(gems, rate, main, K.seconds + get('rx_mark'), K.cooldown_s + get('rx_rest'), get('rx_spread'), i) * (1 + get('rx')) - was;
        }
      }
      for (const g of gems) if (g.s.clones && (get('clones') || get('clone_life'))) {
        const k = (g.s.n + get('clones')) / g.s.n, r = rate.get(g.name);
        M.g_mul(g.name, k, k);
        M.clone_s = get('clone_life');
        M.clone_up = Math.min(1.0, (g.duration_s + M.clone_s) * r) / Math.min(1.0, g.duration_s * r);
        M.clone_k = k * M.clone_up;
      }
      // skills that are stronger the next time only: the share of their uses that gets it
      const total = L => L.reduce((q, g) => q + rate.get(g.name), 0), m = GEM.get(main);
      const boost = (L, x, often, always) => {
        for (const i of [0, 1]) {
          const f = always ? 1.0 : L.length ? Math.min(1.0, often[i] / total(L)) : 0.0;
          for (const g of L) { if (!M.boost.has(g.name)) M.boost.set(g.name, [1, 1]); M.boost.get(g.name)[i] *= 1 + x * f; }
        }
      };
      if (get('unseen')) { const q = total(cast.filter(g => HIDERS.includes(g.name))); boost(hits, get('unseen'), [q + NT.calm_per_s[0], q + NT.calm_per_s[1] + (get('kill_stealth') ? NT.shadow_per_s : 0)]); }
      if (get('afterdodge')) { const q = total(cast.filter(g => g.role === 'move')); boost(hits.filter(g => g.school === 'กระบวนท่า'), get('afterdodge'), NT.dodge_per_s.map(x => q + x)); }
      // hidden after a kill: only a pack gives kills
      if (get('kill_stealth2')) for (const g of gems) if (g.damage && g.school === 'ลอบสังหาร') { if (!M.boost.has(g.name)) M.boost.set(g.name, [1, 1]); M.boost.get(g.name)[1] *= 1 + get('kill_stealth2') * NT.hidden_share; }
      if (get('weave_chakra')) { const q = total(cast.filter(g => !g.school)); boost(hits.filter(g => g.school), get('weave_chakra'), [q, q], Boolean(m && !m.school)); }
      if (get('weave_sp')) { const q = total(cast.filter(g => g.school)); boost(hits.filter(g => !g.school), get('weave_sp'), [q, q], Boolean(m && m.school)); }
    }
    // the chakra bar: SP bonuses of items, tree and runes do nothing for it. `pack`: kills give chakra too
    const chakraFull = M => (NJ.chakra.max + (M.nt.chakra || 0)) * (1 + (M.nt.bottomless || 0));
    const chakraOwn = (M, L) => (M.nt.bottomless ? 0 : (NJ.chakra.regen + NJ.chakra.regen_per_level * L) * (1 + (M.nt.chakra_regen || 0)));
    function chakraIncome(M, gems, pack) {
      // own regen, and the hits of the main attack: in the game it swings on while skills are cast
      const t = M.nt, v = chakraOwn(M, C.LEVEL) + NJ.chakra.main_attack_per_s * (1 + ((t.bottomless2 || 1) - 1) * NT.swing_share);      // a boss fight has pauses
      if (!pack || !(t.chakra_kill || t.chakra_kill_own)) return v;
      const mine = gems.filter(g => g.school === 'ลอบสังหาร' && g.damage), main = gems.find(g => g.role === 'spam' || g.role === 'channel');
      return v + NT.kills_per_s * ((t.chakra_kill || 0) + (t.chakra_kill_own || 0) * (mine.includes(main) ? 0.7 : mine.length ? 0.3 : 0));
    }
    // what the nodes keep away from the hero: share of a pack's attacks that never come, the same for a boss, and more
    // basic attacks that go to the clones
    function ninjaGuard(t, gems) {
      const share = NJ.control.boss_share, held = [0, 0], get = k => t[k] || 0;
      for (const g of gems) if (g.cooldown_s) { const s = hardest(g, c => c[1] * c[2]) / g.cooldown_s; held[0] += s / (oneTarget(g) ? NT.pack : 1); held[1] += s; }
      return { pack: Math.min(0.5, held[0] * get('control') + 0.3 * Math.min(1.0, NT.kills_per_s * get('kill_stealth'))),
               boss: Math.min(0.5, held[1] * (Math.max(share, get('boss_control')) * (1 + get('control')) - share)),
               clones: gems.some(g => g.s.clones) ? SV.MINION_AGGRO[0] * (get('clones') / 3 + 0.5 * get('clone_life2')) : 0 };
    }

    const DEF_MODS = new Set(['def', 'hp', 'mdef', 'flee', 'res', 'dr', 'leech', 'regen_hp', 'move', 'unbreakable']);

    function applyMod(M, m, build) {
      const k = m[0];
      const names = build.gems;
      const gems = names.map(n => GEM.get(n));
      const W = build.weapon;
      switch (k) {
        case 'inc':
          for (const g of gems) {
            if (g.role === 'summon' && ninjaScope(m[1], g) === null) {
              if (m[1] === 'มินเนียน') { M.addm(M.inc, g.name, m[2]); M.addm(M.inc_min_scope, g.name, m[2]); }
            } else if (scopeFits(m[1], g, W)) {
              const part = (m[1] === 'ต่อเนื่อง' && g.role !== 'dot') ? 0.4 : 1.0;
              M.addm(M.inc, g.name, m[2] * part);
            }
          }
          if (m[1] === 'all') {
            M.inc_all += m[2];
            for (const g of gems) if (g.role === 'summon') M.addm(M.inc, g.name, m[2]);
          }
          break;
        case 'more':
          for (const g of gems) if ((g.role !== 'summon' || ninjaScope(m[1], g) !== null) && scopeFits(m[1], g, W)) M.g_mul(g.name, 1 + m[2], 1 + m[2]);
          break;
        case 'more_pack':
          for (const g of gems) if (g.role !== 'summon' && scopeFits(m[1], g, W)) M.g_mul(g.name, 1.0, 1 + m[2]);
          break;
        case 'more_st':
          for (const g of gems) if (g.role !== 'summon' && scopeFits(m[1], g, W)) M.g_mul(g.name, 1 + m[2], 1.0);
          break;
        case 'cond':
          for (const mm of [M.selfm, M.minm]) { mm[0] *= 1 + m[1] * m[2]; mm[1] *= 1 + m[1] * m[2]; }
          break;
        case 'cond_tag':
          for (const g of gems) if (g.tags.includes(m[1])) M.g_mul(g.name, 1 + m[2] * m[3], 1 + m[2] * m[3]);
          break;
        case 'speed': case 'crit': case 'critdmg': case 'cdr': case 'taken':
          M.adda(k === 'speed' ? 'spd_all' : k, m[1]);
          break;
        case 'speed_cast': M.adda('spd_matk', m[1]); break;
        case 'speed_tag':
          for (const g of gems) {
            if (g.tags.includes(m[1]) && (g.role === 'spam' || g.role === 'channel')) {
              M.g_mul(g.name, 1.0, 1.0);
              M.time.set(g.name, M.one(M.time, g.name) / (1 + m[2]));
            }
          }
          break;
        case 'crit_tag':
          for (const g of gems) {
            if (g.tags.includes(m[1]) || (m[1] === 'โจมตี' && g.role === 'summon' && g.power === 'ATK')) M.addm(M.crit_g, g.name, m[2]);
          }
          break;
        case 'crit_w': if (m[1].split('|').includes(W)) M.adda('crit', m[2]); break;
        case 'taken_st': M.taken_st += m[1]; break;
        case 'pen': {
          const f = (1 - DEFR * (1 - m[1])) / (1 - DEFR);
          for (const g of gems) if (g.tags.includes('โจมตี')) M.g_mul(g.name, f, f);
          break;
        }
        case 'area':
          for (const g of gems) if (g.tags.includes('พื้นที่')) M.g_mul(g.name, 1.0, 1 + 0.7 * m[1]);
          break;
        case 'proc': {
          const tag = m.length > 5 ? m[5] : 'all';
          const main = build.main;
          if (tag === 'all' || (main && GEM.get(main).tags.includes(tag))) M.procs.push([m[1], m[2], m[3]]);
          break;
        }
        case 'minion': M.minm[0] *= 1 + m[1]; M.minm[1] *= 1 + m[1]; break;
        case 'minion_pack': M.minm[1] *= 1 + m[1]; break;
        case 'minion_speed': M.min_speed += m[1]; break;
        case 'sp': M.sp += m[1]; break;
        case 'regen': M.regen += m[1]; break;
        case 'cost': M.cost += m[1]; break;
        case 'blood_pact': M.blood = true; break;
        case 'still':
          for (const mm of [M.selfm, M.minm]) { mm[0] *= 1 + m[1] * m[2]; mm[1] *= 1 + m[1] * m[2]; }
          break;
        case 'frenzy':
          for (const mm of [M.selfm, M.minm]) { mm[0] *= 1 + 0.25 * m[1]; mm[1] *= 1 + m[1]; }
          break;
        case 'focus':
          for (const mm of [M.selfm, M.minm]) { mm[0] *= 1 + m[1]; mm[1] *= 1 - m[2]; }
          break;
        case 'overload': M.overload = m[1]; break;
        case 'hybrid': M.hybrid = m[1]; break;
        case 'minion_share':
          M.minm[0] *= 1 + m[1]; M.minm[1] *= 1 + m[1]; M.selfm[0] *= 1 - m[2]; M.selfm[1] *= 1 - m[2];
          break;
        case 'gem': if (names.includes(m[1])) M.g_mul(m[1], 1 + m[2], 1 + m[2]); break;
        case 'tag':
          for (const g of gems) if (g.name !== m[3] && g.tags.includes(m[1])) M.g_mul(g.name, 1 + m[2], 1 + m[2]);
          break;
        case 'heal_buff':
          if (names.includes(m[1])) {
            const cd = GEM.get(m[1]).cooldown_s || 10;
            const up = Math.min(1.0, m[3] / cd);
            M.selfm[0] *= 1 + m[2] * up; M.selfm[1] *= 1 + m[2] * up;
          }
          break;
        case 'aura': if (names.includes(m[1])) M.mulm(M.aura_eff, m[1], 1 + m[2]); break;
        case 'minion_up': {
          const f = 1 + m[1] * Math.min(1.0, m[2] / m[3]);
          M.minm[0] *= f; M.minm[1] *= f;
          break;
        }
        case 'envy': M.shadow_per = m[1]; break;
        case 'form': {
          const up = C.FORM_UPTIME;
          M.selfm[0] *= 1 + m[1] * up; M.selfm[1] *= 1 + m[1] * up;
          for (const sub of m[2]) applyFormSub(M, sub, build, up);
          break;
        }
        case 'power':
          for (const mm of [M.selfm, M.minm]) { mm[0] *= 1 + m[1]; mm[1] *= 1 + m[1]; }
          break;
        case 'speed_atk': M.adda('spd_atk', m[1]); break;
        case 'speed_atk_wounded': M.adda('spd_atk', m[1] * 0.7); break;
        case 'aura_all':
          for (const g of gems) {
            if (g.role === 'aura') M.mulm(M.aura_eff, g.name, 1 + m[1]);
            else if (g.role === 'buff' || g.role === 'curse') M.mulm(M.eff, g.name, 1 + m[1]);
          }
          break;
        case 'wounds': M.wounds = Math.max(M.wounds, m[1]); break;
        case 'wound_amp': M.wound_amp += m[1]; break;
        case 'own': M.selfm[0] *= 1 + m[1]; M.selfm[1] *= 1 + m[1]; break;        // your own damage, not that of minions and clones
        case 'slower': for (const g of gems) if (scopeFits(m[1], g, W)) M.mulm(M.cdm, g.name, 1 + m[2]); break;
        default:
          if (!ninjaMod(M.nt, m) && !DEF_MODS.has(k)) throw new Error('unknown mod ' + JSON.stringify(m));
      }
    }

    function applyFormSub(M, sub, build, up) {
      const k = sub[0];
      if (k === 'formx') { M.selfm[0] *= 1 + sub[1] * up; M.selfm[1] *= 1 + sub[1] * up; }
      else if (k === 'tag_form') { for (const n of build.gems) if (GEM.get(n).tags.includes(sub[1])) M.g_mul(n, 1 + sub[2] * up, 1 + sub[2] * up); }
      else if (k === 'minion_form') { M.minm[0] *= 1 + sub[1] * up; M.minm[1] *= 1 + sub[1] * up; }
      else if (k === 'envy_form') { M.shadow_n += sub[1] * up; }
      else if (k === 'proc_form') { M.procs = M.procs.map(([s, p, u]) => [s * (1 + sub[1] * up), p, u]); }
      else if (k === 'speed' || k === 'crit' || k === 'critdmg' || k === 'cdr') { M.adda(k === 'speed' ? 'spd_all' : k, sub[1] * up); }
      else if (k === 'def') { /* defence only */ }
      else throw new Error('unknown form mod ' + JSON.stringify(sub));
    }

    function applyRune(M, gname, rune, ti) {
      const g = GEM.get(gname);
      const t = rune.tiers[ti];
      const p = t.params;
      const model = rune.model;
      if (rune.name === 'รูนเลือด') M.hpcost.add(gname);
      else if (t.sp_mult) M.mulm(M.costm, gname, t.sp_mult);
      if (model === 'taken') { M.taken_rune = Math.max(M.taken_rune, p.x); return; }
      if (model === 'charge') { M.charge = Math.max(M.charge, p.x); return; }
      if (model === 'cdr_hit') { M.cdr_hit = Math.max(M.cdr_hit, p.sec); return; }
      if (model === 'thorn_apply') { M.wounds = Math.max(M.wounds, p.n); return; }
      if (model === 'flat') { M.procs.push([p.share * 1.9, 3.5, 1.0]); return; }
      if ((model === 'thorn_amp' || model === 'thorn_burst') && !M.wounds) M.notes.push(rune.name + ' ไม่มีผลเพราะไม่มีรูนหนามปัก');
      const [st, pk] = MODELS[model](p, g.ctx);
      if (['buff', 'aura', 'curse', 'heal', 'shield'].includes(g.role) && !g.damage) {
        if (model === 'fast') { M.mulm(M.cdm, gname, 1 - p.s); M.mulm(M.eff, gname, 1 - p.less); }
        else M.mulm(M.eff, gname, st);
        return;
      }
      if (g.role === 'summon' && (model === 'fast' || model === 'heavy')) {
        if (model === 'fast') { M.mulm(M.cdm, gname, 1 - p.s); M.g_mul(gname, 1 - p.less, 1 - p.less); }
        else M.g_mul(gname, (1 + p.x) / (1 + p.s), (1 + p.x) / (1 + p.s));
        return;
      }
      if (model === 'fast') {
        M.mulm(M.time, gname, 1 - p.s); M.mulm(M.cdm, gname, 1 - p.s); M.g_mul(gname, 1 - p.less, 1 - p.less);
      } else if (model === 'heavy') {
        M.mulm(M.time, gname, 1 + p.s); M.mulm(M.cdm, gname, 1 + p.s); M.g_mul(gname, 1 + p.x, 1 + p.x);
      } else M.g_mul(gname, st, pk);
    }

    function finish(M, build) {
      const s = SIN.get(build.sin).model;
      if (s.self) { M.selfm[0] *= s.self[0]; M.selfm[1] *= s.self[1]; }
      if (s.minion) { M.minm[0] *= s.minion[0]; M.minm[1] *= s.minion[1]; }
      if (s.short) {
        for (const n of build.gems) {
          const g = GEM.get(n);
          if (g.role === 'spam' || g.role === 'channel' || (isDmg(g) && (g.cooldown_s || 99) <= 4)) M.g_mul(n, 1 + s.short, 1 + s.short);
        }
      }
      if (s.shadows) {
        const per = M.shadow_per || s.shadows;
        const n = 2 + M.shadow_n;
        for (const mm of [M.selfm, M.minm]) { mm[0] *= 1 + n * per; mm[1] *= 1 + n * per; }
      }
      if (M.hybrid) {
        const gems = build.gems.map(n => GEM.get(n));
        const own = gems.filter(isDmg).map(g => g.name);
        const mins = gems.filter(g => g.role === 'summon').map(g => g.name);
        if (own.length && mins.length) {
          const minBonus = Math.max(...mins.map(n => M.zero(M.inc_min_scope, n)));
          const ownBonus = own.reduce((a, n) => a + (M.zero(M.inc, n) - M.inc_all), 0) / own.length;
          for (const n of own) M.addm(M.inc, n, M.hybrid * minBonus);
          for (const n of mins) M.addm(M.inc, n, M.hybrid * ownBonus);
        }
      }
      if (M.wounds) {
        const w = 0.015 * (1 + M.wound_amp);
        M.taken_st += w * 10;
        M.aura.taken_pk_w = w * Math.min(10, 2 + 2 * M.wounds);
      }
      M.adda('taken', M.taken_rune);
      if (Object.keys(M.nt).length) averageNinja(M, build.gems.map(n => GEM.get(n)), build.main);
      return M;
    }

    // ------------------------------------------------------------ items
    function isHybrid(build) {
      const gems = build.gems.map(n => GEM.get(n));
      return gems.some(g => g.role === 'summon') && gems.some(isDmg);
    }

    function applyPower(M, name, ti, build) {
      const p = PWR.get(name);
      if (p.sim.needs === 'hybrid' && !isHybrid(build)) return;
      const prm = p.tiers[ti].params;
      if (p.kind === 'tag') {
        const fits = PWR_FITS.get(name);
        for (const n of build.gems) {
          if (!fits.has(n)) continue;
          const [st, pk] = MODELS[p.sim.model](prm, GEM.get(n).ctx);
          M.g_mul(n, st, pk);
        }
      }
      for (const [kind, key] of p.sim.mods) applyMod(M, [kind, prm[key]], build);
    }

    function applySet(M, name, ti, build) {
      const s = SET.get(name);
      const prm = s.tiers[ti].params;
      const model = s.sim.model;
      if (model === 'flat') M.procs.push([prm.share * 1.9, 3.5, 1.0]);
      else if (model === 'helpers') M.procs.push([prm.share * prm.n * 1.9, 1.75, prm.up]);
      else {
        const fits = SET_FITS.get(name);
        for (const n of build.gems) {
          if (!fits.has(n)) continue;
          const [st, pk] = MODELS[model](prm, GEM.get(n).ctx);
          M.g_mul(n, st, pk);
        }
      }
      if (name === 'เซ็ตหมูป่าตะกละ') M.wounds = Math.max(M.wounds, 2);
    }

    function applyItems(M, build, items) {
      if (!items) return;
      for (const slot of Object.keys(items.slots || {})) {
        const it = items.slots[slot];
        for (const [key, v] of it.aff || []) {
          const mod = AFF.get(key).sim_mod;
          if (!mod) continue;
          applyMod(M, mod[0] === 'inc' ? [mod[0], mod[1], v / 100] : [mod[0], v / 100], build);
        }
      }
      for (const slot of Object.keys(items.slots || {})) {
        const it = items.slots[slot];
        if (it.pow && PWR.get(it.pow[0]).cat !== 'def') applyPower(M, it.pow[0], it.pow[1], build);
      }
      if (items.set) applySet(M, items.set[0], items.set[1], build);
    }

    function makeMods(build, cfg) {
      const M = new Mods();
      if (cfg) {
        for (const id of cfg.nodes || []) for (const m of NODE.get(id).mods) applyMod(M, m, build);
        const asc = cfg.asc ? ASC.get(cfg.asc) : null;
        if (asc) for (const n of asc.notables) if ((cfg.notables || []).includes(n.name)) for (const m of n.mods) applyMod(M, m, build);
        for (const gname of build.gems) for (const [rn, ti] of (cfg.runes || {})[gname] || []) applyRune(M, gname, RUNE.get(rn), ti);
        applyItems(M, build, cfg.items);
        for (const n of cfg.mute || []) M.eff.set(n, 0);     // the game: this buff or curse has no effect (what is it worth?)
      }
      return finish(M, build);
    }

    // ------------------------------------------------------------ fight simulation (sim_builds.FullSim)
    const FIGHT = C.FIGHT, DMAIN = C.DMAIN, MAXSP = C.MAXSP, REGEN = C.REGEN, BASE_CRIT = C.BASE_CRIT;
    const EFFECTS = C.EFFECTS;
    const STATUS_WANT = { 'ระเบิดพิษ': ['พิษ'], 'ผลิบานโลหิต': ['เลือดไหล'], 'ผลึกระเบิด': ['ช้าลง', 'แช่แข็ง'] };
    const next6 = g => g.effects.some(f => f.label.startsWith('ดาเมจ 6 นัด'));

    class FullSim {
      constructor(names, pack, unlimited, M) {
        this.M = M; this.g = names.map(n => GEM.get(n)); this.pack = pack; this.unlimited = unlimited;
        this.t = 0.0;
        let res = 0;
        for (const g of this.g) if (g.role === 'aura' && !M.hpcost.has(g.name) && !M.blood) res += g.reserve || 0;
        res /= 100;
        this.maxsp = MAXSP * (1 + M.sp) * (1 - res);
        this.regen = MAXSP * (1 + M.sp) * REGEN * (1 + M.regen);
        // the second bar: ninja gems pay chakra
        let hold = 0;
        for (const g of this.g) if (!M.hpcost.has(g.name) && !M.blood) hold += g.chakra_reserve || 0;
        this.fullch = chakraFull(M); this.maxch = this.fullch - hold; this.chregen = chakraIncome(M, this.g, pack);
        this.one = M.nt.one_bar;
        if (this.one) {                               // one bar in % of the old ones
          this.maxsp = 100 * this.one - 100 * res - 100 * hold / this.fullch;
          this.regen = NT.one_bar_regen * (100 * REGEN * (1 + M.regen) + 100 * this.chregen / this.fullch);
        }
        this.sp = this.maxsp; this.ch = this.maxch;
        this.spent = new Map();                       // energy of each gem over the fight
        this.cd = new Map(this.g.map(g => [g.name, 0.0]));
        this.buffs = []; this.minions = [];
        this.dmg = 0.0; this.starved = 0.0; this.charges = 0; this.main_uses = 0;
        this.rec = new Map();
        this.aura = Object.assign({}, M.aura);
        for (const g of this.g) {
          if (g.role !== 'aura') continue;
          const ef = M.one(M.eff, g.name) * M.one(M.aura_eff, g.name);
          for (const f of g.effects) {
            if (EFFECTS[f.label]) {
              const [k, mm] = EFFECTS[f.label];
              this.aura[k] = (this.aura[k] || 0) + f.L20 / 100 * mm * ef;
            }
          }
        }
      }
      fx() {
        const out = Object.assign({}, this.aura);
        for (const [end, eff] of this.buffs) if (end > this.t) for (const k in eff) out[k] = (out[k] || 0) + eff[k];
        return out;
      }
      mult(g, f, minion, generic) {
        const M = this.M;
        const pw = g ? (g.s.pw || g.power) : 'ATK';
        const atk = pw === 'ATK' || (g && g.power === 'ATK');
        const F = k => f[k] || 0;
        let baseInc = F('dmg_all') + (atk ? F('dmg_atk') + F('dmg_atk_min') : F('dmg_matk'));
        if (minion) baseInc = F('dmg_min') + F('dmg_atk_min') + F('dmg_all');
        if (g && (g.element || '').includes('ไฟ')) baseInc += F('dmg_fire');
        const treeInc = generic ? M.inc_all : M.zero(M.inc, g.name);
        const crit = BASE_CRIT + F('crit') + (generic ? 0 : M.zero(M.crit_g, g.name) + g.scrit);
        let cdmg = F('critdmg');
        if (M.overload) cdmg = 0.0;
        let cf = (1 + crit * (0.5 + cdmg)) / (1 + BASE_CRIT * 0.5);
        if (M.overload) cf *= 1 + M.overload * (1 - Math.pow(1 - Math.min(crit, 1.0), 8.0));
        let taken = 1 + F('taken') + (minion ? 1.5 * F('taken_min2') : F('taken_min2'));
        taken += !this.pack ? M.taken_st : F('taken_pk_w');
        return (1 + baseInc + treeInc) * cf * taken * M.live[this.pack ? 1 : 0];
      }
      speed(g, f) {
        return 1 + (f.spd_all || 0) + (g.power === 'ATK' ? (f.spd_atk || 0) + (f.spd_atk_min || 0) : (f.spd_matk || 0));
      }
      price(g) {                                       // before the blood keystone and the blood rune, which pay with HP
        const M = this.M; if (this.one && (g.role === 'spam' || g.role === 'channel')) return 0;      // one bar: the main skill is free
        if (g.school) { const c = Math.min(this.maxch, (g.chakra || 0) * M.one(M.costm, g.name)); return this.one ? 100 * c / this.fullch : c; }
        const c = g.sp_cost, v = c ? c.L20 * M.one(M.costm, g.name) * Math.max(0.5, 1 - M.cost) : 0;
        return this.one ? 100 * v / (MAXSP * (1 + M.sp)) : v;
      }
      own_bar(g) { return Boolean(g.school) && !this.one; }
      record(key, amt) { this.rec.set(key, (this.rec.get(key) || 0) + amt); }
      advance(dt) {
        const M = this.M, f = this.fx(), x = this.pack ? 1 : 0;
        for (const [end, dps, g] of this.minions) {
          const live = Math.max(0.0, Math.min(end, this.t + dt) - this.t);
          const spd = 1 + (f.spd_atk_min || 0) + M.min_speed;
          const v = this.mult(g, f, true, false);
          const amt = dps * live * v * spd * (this.pack ? (g.s.mpack != null ? g.s.mpack : 1.0) : 1) * M.gmOf(g.name)[x] * M.minm[x];
          this.dmg += amt; this.record('min:' + g.name, amt);
        }
        for (const [share, pk, up] of M.procs) {
          const v = this.mult(null, f, false, true);
          const amt = share * DMAIN * dt * (this.pack ? pk : up) * v * M.selfm[x];
          this.dmg += amt; this.record('proc', amt);
        }
        this.minions = this.minions.filter(m => m[0] > this.t + dt);
        for (const [k, v] of this.cd) this.cd.set(k, Math.max(0.0, v - dt * (1 + (f.cdr || 0))));
        this.sp = Math.min(this.maxsp, this.sp + this.regen * dt);
        this.ch = Math.min(this.maxch, this.ch + this.chregen * dt);
        this.t += dt;
      }
      hit(g, amount, key) {
        const M = this.M, f = this.fx(), x = this.pack ? 1 : 0;
        const pk = this.pack ? g.pack : 1;
        if (g.s.sp.includes('bonus_status') && this.appliesStatus(g)) amount *= 1.5;
        for (const k in C.CLONE_BONUS) if (g.s.sp.includes(k) && this.g.some(o => o.s.clones)) amount *= 1 + C.CLONE_BONUS[k] * M.clone_k;
        amount *= g.savg[x] * (M.boost.has(g.name) ? M.boost.get(g.name)[x] : 1.0);
        const v = this.mult(g, f, false, false);
        const amt = amount * v * pk * M.gmOf(g.name)[x] * M.selfm[x];
        this.dmg += amt; this.record(key || g.name, amt);
      }
      appliesStatus(g) {
        const want = STATUS_WANT[g.name] || [];
        for (const o of this.g) {
          if (o === g) continue;
          const st = o.dot ? o.dot.status : undefined;
          if (want.includes(st) || o.cc.some(c => want.includes(c))) return true;
        }
        return false;
      }
      has(g) { return this.unlimited || (this.own_bar(g) ? this.ch : this.sp) >= this.cost(g); }
      cost(g) { return this.M.blood || this.M.hpcost.has(g.name) ? 0 : this.price(g); }
      pay(g, share) {
        const k = share == null ? 1 : share, c = this.cost(g) * k;
        if (this.own_bar(g)) this.ch -= c; else this.sp -= c;
        this.spent.set(g.name, (this.spent.get(g.name) || 0) + this.price(g) * k);
      }
      ready(g) { return this.cd.get(g.name) <= 0 && this.has(g); }
      use(g, cd) { this.pay(g); this.cd.set(g.name, cd * this.M.one(this.M.cdm, g.name)); }
      run() {
        const M = this.M, x = this.pack ? 1 : 0;
        const spam = this.g.filter(g => (g.role === 'spam' || g.role === 'channel') && !g.s.sp.includes('spam_dot'));
        const key = g => g.spam * (this.pack ? g.pack : 1) * M.gmOf(g.name)[x] / M.one(M.time, g.name);
        let main = null;
        for (const g of spam) if (main === null || key(g) > key(main)) main = g;
        this.main = main;
        const procs = [];
        for (const g of this.g) {
          if (g.role !== 'aura') continue;
          const ef = M.one(M.eff, g.name) * M.one(M.aura_eff, g.name);
          for (const f of g.effects) if (f.label.includes('(% ')) procs.push([g, f.L20 / 100 * g.s.proc * ef]);
        }
        const DMG_READY = new Set(['burst', 'dot', 'trap', 'util']);
        while (this.t < FIGHT) {
          const f = this.fx();
          let acted = false;
          for (const g of this.g) {
            const role = g.role, e = g.s;
            if (role === 'buff' && this.ready(g) && !this.buffs.some(b => b[2] === g && b[0] > this.t + 1)) {
              const eff = {};
              for (const fx of g.effects) if (EFFECTS[fx.label]) { const [k, mm] = EFFECTS[fx.label]; eff[k] = (eff[k] || 0) + fx.L20 / 100 * mm * M.one(M.eff, g.name); }
              if (next6(g)) eff.dmg_all = (eff.dmg_all || 0) + 0.40 * 1.4 * 0.5 * M.one(M.eff, g.name);
              this.buffs.push([this.t + e.t + (e.dur || 6), eff, g]);
              this.use(g, e.cd); this.advance(e.t || 0.3); acted = true; break;
            }
            if (role === 'curse' && this.ready(g) && !this.buffs.some(b => b[2] === g && b[0] > this.t)) {
              const eff = {};
              for (const fx of g.effects) if (EFFECTS[fx.label]) { const [k, mm] = EFFECTS[fx.label]; eff[k] = (eff[k] || 0) + fx.L20 / 100 * mm * M.one(M.eff, g.name) * M.one(M.aura_eff, g.name); }
              this.buffs.push([this.t + e.dur, eff, g]);
              this.use(g, e.cd); this.advance(e.t || 0.3); acted = true; break;
            }
            if (role === 'summon' && this.ready(g)) {
              const live = this.minions.filter(m => m[2] === g), more = e.clones ? M.clone_s : 0;
              const cap = e.cap || e.n || 1;
              const perMinion = g.damage.L20 / 100 / e.every;
              if (e.dur == null) {
                if (live.length) continue;
                this.minions.push([1e9, perMinion * (e.n || 1), g]);
              } else if (e.cap) {
                if (live.length >= cap) continue;
                const k = Math.min(e.n, cap - live.length);
                for (let i = 0; i < k; i++) this.minions.push([this.t + e.dur + more, perMinion, g]);
              } else {
                if (live.length && live[0][0] - this.t > e.cd * M.one(M.cdm, g.name)) continue;
                this.minions = this.minions.filter(m => m[2] !== g);
                this.minions.push([this.t + e.dur + more, perMinion * (e.n || 1), g]);
              }
              this.use(g, e.cd); this.advance(0.5); acted = true; break;
            }
          }
          if (acted) continue;
          let best = null, bestV = 0;
          for (const g of this.g) {
            if (!DMG_READY.has(g.role) || !g.damage || !this.ready(g)) continue;
            const v = g.use * (this.pack ? g.pack : 1) * M.gmOf(g.name)[x];
            if (best === null || v > bestV) { best = g; bestV = v; }
          }
          if (best) {
            const g = best, e = g.s;
            const needMinion = e.sp.includes('needs_minion') && !this.minions.length;
            if (!needMinion) {
              const bonus = M.charge ? 1 + this.charges * M.charge : 1;
              this.charges = 0;
              this.use(g, e.cd);
              this.hit(g, g.use * bonus);
              const dt = e.t * M.one(M.time, g.name) / this.speed(g, f);
              for (const [pg, d] of procs) this.hit(pg, d * dt, 'aura:' + pg.name);
              this.advance(dt);
              continue;
            }
          }
          if (main && this.has(main)) {
            const e = main.s;
            let dt;
            if (main.role === 'channel') {
              dt = 0.25;
              this.pay(main, dt);
              this.hit(main, main.spam * dt * this.speed(main, f));
            } else {
              dt = e.t * M.one(M.time, main.name) / this.speed(main, f);
              this.use(main, 0);
              this.hit(main, main.spam * e.t);
            }
            this.main_uses += 1;
            if (M.charge && this.main_uses % 4 === 0) this.charges = Math.min(3, this.charges + 1);
            if (M.cdr_hit) {
              const cut = Math.min(M.cdr_hit, dt);
              for (const [k, v] of this.cd) if (k !== main.name) this.cd.set(k, Math.max(0.0, v - cut));
            }
            for (const [pg, d] of procs) this.hit(pg, d * dt, 'aura:' + pg.name);
            this.advance(dt);
          } else {
            this.starved += 0.8;
            const amt = 1.0 * ((this.pack && main) ? main.pack : 1) * M.selfm[x];
            this.dmg += amt; this.record('basic', amt);
            this.advance(0.8);
          }
        }
        return [this.dmg / FIGHT, this.starved / FIGHT];
      }
    }

    // ------------------------------------------------------------ one build
    function simBuild(cfg) {
      return { title: cfg.title || 'บิ้ว', sin: cfg.sin, weapon: cfg.weapon, gems: cfg.gems.slice(), main: null };
    }

    function evaluate(cfg) {
      const build = simBuild(cfg);
      if (!build.gems.length) return null;
      const base = new FullSim(build.gems, false, true, makeMods(build, null));
      base.run();
      build.main = base.main ? base.main.name : null;
      const M = makeMods(build, cfg);
      const run = (pack, unlimited) => { const s = new FullSim(build.gems, pack, unlimited, M); const r = s.run(); return [r, s]; };
      const [[[st_u], simU], [[pk_u], simV], [[st_b, s1], simSt], [[pk_b, s2], simPk]] = [run(false, true), run(true, true), run(false, false), run(true, false)];
      const perSec = sim => Object.fromEntries([...sim.spent].map(([k, v]) => [k, v / FIGHT]));
      const share = sim => {
        const out = {};
        for (const [k, v] of sim.rec) {
          const name = k.includes(':') ? k.split(':').slice(1).join(':') : k;
          out[name] = (out[name] || 0) + v;
        }
        return out;
      };
      return { main: build.main, st_u, pk_u, st_b, pk_b, starve: Math.max(s1, s2), M,
               share_st: share(simSt), share_pk: share(simPk), share_u: share(simU),
               // SP or chakra per second each gem asks for when used on cooldown (level 96 numbers, also when HP pays it)
               spend: Object.assign(perSec(simV), perSec(simU)), notes: M.notes,
               // chakra per second the ninja gems would use on cooldown, and what comes in
               chakra: build.gems.some(n => GEM.get(n).chakra) && !M.blood && !M.nt.one_bar
                 ? { want: build.gems.reduce((a, n) => a + (GEM.get(n).chakra && !M.hpcost.has(n) ? (simU.spent.get(n) || 0) / FIGHT : 0), 0), have: simU.maxch / FIGHT + simU.chregen } : null };
    }

    // ------------------------------------------------------------ defence (build_monsters.defence with explicit items)
    const DEF_KEYS = ['hp', 'def', 'mdef', 'flee', 'res', 'dr', 'leech', 'regen_hp'];

    function treeDefence(nodes) {
      const out = {}; for (const k of DEF_KEYS) out[k] = 0.0;
      out.keystones = [];
      for (const id of nodes) {
        for (const m of NODE.get(id).mods) {
          if (k_in(out, m[0]) && m.length > 1 && typeof m[1] === 'number') out[m[0]] += m[1];
          else if (m[0] === 'blood_pact' || m[0] === 'unbreakable') out.keystones.push(m[0]);
        }
      }
      return out;
    }
    function k_in(o, k) { return DEF_KEYS.includes(k); }

    const armourLine = w => SV.ARMOUR_LINE[w] || 'เกราะหนัก';
    const armourAt = (line, L) => D.armour[line][Math.max(1, Math.min(99, L)) - 1];
    const shieldWeapon = w => SV.SHIELD_WEAPONS.includes(w);

    // planner-only extras (not in the balance tools): resistance, regen, leech and block affixes, the other
    // defence powers and the 2-piece set bonuses. Elements: res affixes name one element.
    function defence(cfg, L, opt) {
      const extras = !(opt && opt.extras === false);
      const tree = treeDefence(cfg.nodes || []);
      const line = armourLine(cfg.weapon);
      const arm = armourAt(line, L);
      const g = k => arm[k] || 0;
      const d = { hp_pct: tree.hp, def_: tree.def + g('def'), mdef: tree.mdef + g('mdef'), flee: tree.flee + g('flee') + 2 * g('agi'),
                  hit: g('hit') + 2 * g('dex'), res: tree.res, dr: tree.dr, leech: tree.leech, regen: tree.regen_hp, block: 0.0,
                  hp_flat: g('hp_flat'), kill_heal: 0.0, dodge_power: 0.0, res_el: {}, shield_ps: 0.0, notes: [], keystones: tree.keystones };
      d.hp_pct += g('vit') / 100;
      d.def_ += 2 + L / 6;
      d.mdef += 1 + L / 8;
      const items = cfg.items || { slots: {} };
      if (items.shield && shieldWeapon(cfg.weapon)) { d.def_ += 4 + L / 4; d.block += 0.10; }
      for (const slot of Object.keys(items.slots || {})) {
        const it = items.slots[slot];
        for (const a of it.aff || []) {
          const key = a[0], v = a[1];
          if (key === 'hp') d.hp_pct += v / 100;
          else if (key === 'def') d.def_ += v;
          else if (key === 'mdef') d.mdef += v;
          else if (key === 'flee') d.flee += v;
          else if (key === 'dr') d.dr += v / 100;
          else if (!extras) continue;
          else if (key === 'res') { const el = a[2] || 'ไฟ'; d.res_el[el] = (d.res_el[el] || 0) + v / 100; }
          else if (key === 'hp_regen') d.regen += v / 100;
          else if (key === 'leech') d.leech += v / 100;
          else if (key === 'block') d.block += v / 100;
        }
        if (it.pow) {
          const [name, ti] = it.pow;
          const prm = PWR.get(name).tiers[ti].params;
          if (name === 'หินผา') d.dr += prm.x;
          else if (name === 'อัศวินจันทรา') { d.hp_pct += prm.x; d.regen += 0.005; }
          else if (!extras) { /* balance-tool defence: only the two powers above */ }
          else if (name === 'เงาหมอก') d.dodge_power = 1 - (1 - d.dodge_power) * (1 - prm.x);
          else if (name === 'ปีกค้างคาว') d.leech += prm.x;
          else if (name === 'กวางเขางาม') d.kill_heal += prm.x;
          else if (name === 'เปลือกไม้ผี') { d.dr += prm.x * 0.4; d.regen += 0.01 * 0.4; }
          else if (name === 'ดีบุกเด็กฝึก') d.shield_ps += prm.x / 60 * SV.HEAL_EFF;
          else if (name === 'วิญญาณพงไพร') d.regen_mult = (d.regen_mult || 1) * (1 + prm.r);
          else if (PWR.get(name).cat === 'def') d.notes.push(name);
        }
      }
      if (items.set && extras) {
        const s = items.set[0];
        if (s === 'เซ็ตนายอำเภอหลับใหล') d.dr += 0.12;
        else if (s === 'เซ็ตหมูป่าตะกละ') d.kill_heal += 0.02;
        else if (s === 'เซ็ตคางคกมือปืนทอง') d.leech += 0.009;
        else if (s === 'เซ็ตจิ้งจอกในหมอก') d.dodge_power = 1 - (1 - d.dodge_power) * (1 - 0.15);
        else if (s === 'เซ็ตอัศวินงูเชิดหุ่น') d.dodge_power = 1 - (1 - d.dodge_power) * (1 - 0.15 * 0.8);
        else if (s === 'เซ็ตกระทิงลาวา') d.res_el['ไฟ'] = (d.res_el['ไฟ'] || 0) + 0.30;
        else d.notes.push(SET.get(s).two);
      }
      if (d.regen_mult) d.regen *= d.regen_mult;
      if (cfg.sin === 'โลภ') d.leech += 0.01;
      if (cfg.sin === 'ตะกละ') d.kill_heal += 0.01;
      const hpBase = P.hp_base[0] + P.hp_base[1] * L;
      d.max_hp = (hpBase + d.hp_flat) * (1 + d.hp_pct);
      d.dr = Math.min(d.dr, P.dr_cap);
      d.block = Math.min(d.block, P.block_cap);
      d.leech_hps = Math.min(P.leech_rate * d.leech, P.leech_cap);
      return d;
    }

    // the defence items build_monsters.defence assumes a typical player wears (used by presets)
    function typicalDefenceItems(weapon, L, q) {
      const k = affixCountAt(L);
      q = q == null ? qTypical(L) : q;
      const line = armourLine(weapon);
      const ev = (line === 'หนังเบา' || line === 'พราน') ? 'flee' : 'def';
      const val = key => affixFull(key, L) * q;
      const ti = tierAt(L);
      return {
        t: ['hp', ev, 'mdef'].slice(0, k).map(key => [key, val(key)]),
        b: ['hp', ev, 'dr'].slice(0, k).map(key => [key, val(key)]),
        h: ['hp', 'def'].slice(0, k - 1).map(key => [key, val(key)]),
        tp: L >= 45 ? ['หินผา', ti] : null,
        bp: L >= 60 ? ['อัศวินจันทรา', ti] : null,
      };
    }

    // ------------------------------------------------------------ the build's own heals and shields (sim_survival)
    const GROUND = SV.GROUND_WORDS;

    function gemUptime(g, main) {
      if (main || !g.cooldown_s) return 1.0;
      if (g.role_th === 'กดค้าง') return 0.5;
      return Math.min(1.0, (g.duration_s || 1.5) / g.cooldown_s);
    }

    function gemSustain(gems, L) {
      const out = { heal: 0.0, less: 1.0, hp: 1.0, def_mult: 1.0, dodge: 0.0, kill_heal: 0.0, leech: 0.0, leech_temp: [],
                    onhit: 0.0, drain: 0.0, heal_enemy: 0.0, minion_gems: 0, sources: [] };
      gems.forEach((name, i) => {
        const g = GEM.get(name);
        const lv = gemLevelAt(g, L);
        if (!lv) return;
        const cd = g.cooldown_s;
        const up = gemUptime(g, i === 0);
        const ground = g.role_th === 'พื้นที่ต่อเนื่อง' || GROUND.slice(2).some(w => g.desc.includes(w));
        const before = JSON.stringify(out);
        if (g.role_th === 'เรียกมินเนียน') out.minion_gems += 1;
        for (const e of g.effects) {
          const v = (e.L1 + (e.L20 - e.L1) * (lv - 1) / 19) / 100;
          const lab = e.label;
          if ((lab === 'ฟื้น HP %' || lab === 'ฟื้น HP % ตลอดเวลา') && cd) out.heal += v / cd * SV.HEAL_EFF;
          else if (lab.startsWith('ฟื้น HP % ต่อวิ')) out.heal += v * up * ((ground || GROUND.slice(0, 2).some(w => lab.includes(w))) ? SV.FIELD_STAND : 1.0);
          else if (lab === 'โล่ดูดซับ % HP' && cd) out.heal += v / cd * SV.HEAL_EFF;
          else if (lab === 'โล่ % HP ทุก 5 วิ') out.heal += v / 5 * SV.HEAL_EFF * up;
          else if (lab === 'ฟื้น HP % เมื่อตีโดน') out.onhit += v * SV.HITS_PER_S * up;
          else if (lab === 'ฟื้น HP % เมื่อศัตรูตายใกล้ตัว') out.kill_heal += v;
          else if (lab === 'ลดดาเมจที่ได้รับ %') out.less *= 1 - v * up;
          else if (lab === 'มินเนียนรับดาเมจแทน %') out.less *= 1 - v;
          else if (lab === 'DEF %') out.def_mult *= 1 + v * up;
          else if (lab === 'DEF % ต่อชั้น') out.def_mult *= 1 + v * 4;
          else if (lab === 'HP %') out.hp *= 1 + v * up;
          else if (lab === 'ดูดเลือด % ของดาเมจ') out.leech_temp.push([v, up]);
          else if (lab === 'เสีย HP % ต่อวิ') out.drain += v * up;
          else if (lab === 'จ่าย HP ปัจจุบัน %' && cd) out.drain += v * 0.7 / cd;
          else if (lab.startsWith('หลบ %') && cd) out.dodge = 1 - (1 - out.dodge) * (1 - v * Math.min(1.0, 4 / cd) * 0.7);
        }
        const t = SV.TEXT_SUSTAIN[name] || {};
        if (t.onhit != null) out.onhit += t.onhit * up * 0.8;
        if (t.heal_cast != null && cd) out.heal += t.heal_cast / cd;
        if (t.hp != null) out.hp *= 1 + t.hp;
        if (t.heal_enemy != null && cd) out.heal_enemy += t.heal_enemy / cd;
        if (t.leech != null) out.leech += t.leech * up;
        if (t.cost != null && cd) out.drain += t.cost * 0.7 / cd;
        if (JSON.stringify(out) !== before) out.sources.push(name);
      });
      return out;
    }

    function fullDefence(cfg, L, d) {
      d = Object.assign({}, d || defence(cfg, L));
      const gs = gemSustain(cfg.gems, L);
      d.def_ *= gs.def_mult;
      d.max_hp *= gs.hp;
      d.less = gs.less;
      d.dodge_extra = 1 - (1 - gs.dodge) * (1 - (d.dodge_power || 0));
      d.kill_heal += gs.kill_heal;
      d.heal = gs.heal - gs.drain + (d.shield_ps || 0);
      d.leech_perm = d.leech + gs.leech;
      d.leech_temp = gs.leech_temp;
      d.onhit = gs.onhit;
      d.heal_enemy = gs.heal_enemy;
      const nt = {}; for (const id of cfg.nodes || []) for (const m of NODE.get(id).mods) ninjaMod(nt, m);
      const guard = ninjaGuard(nt, cfg.gems.map(n => GEM.get(n)));
      d.held = guard.pack; d.held_boss = guard.boss;
      d.aggro = Math.min(SV.MINION_AGGRO[1], SV.MINION_AGGRO[0] * gs.minion_gems + guard.clones);
      d.gem_sources = gs.sources;
      return d;
    }

    function onhitPs(d, enemies) {
      const extra = d.onhit + d.heal_enemy * Math.min(enemies, 6);
      let h = Math.min(P.leech_cap, P.leech_rate * d.leech_perm + extra);
      for (const [v, up] of d.leech_temp) h = up * Math.min(P.leech_cap, P.leech_rate * (d.leech_perm + v) + extra) + (1 - up) * h;
      return h;
    }

    // ------------------------------------------------------------ monsters and fights (sim_survival)
    const cut = (D_, Lm) => Math.min(P.def_cap, D_ / (D_ + P.def_k[0] * Lm + P.def_k[1]));
    const dodgeOf = (flee, Lm) => (flee > 0 ? Math.min(P.dodge_cap, flee / (flee + P.flee_k * Lm)) : 0.0);
    const takenPhys = (d, Lm) => (1 - cut(d.def_, Lm)) * (1 - d.dr) * (1 - d.block * P.block_cut);
    const takenMagic = (d, Lm, el) => {
      const r = Math.min(P.res_cap, d.res + ((d.res_el && el) ? (d.res_el[el] || 0) : 0));
      return (1 - cut(d.mdef, Lm)) * (1 - r) * (1 - d.dr) * (1 - d.block * P.block_cut);
    };
    const monLevel = L => D.mon_levels[Math.max(1, Math.min(99, L)) - 1];
    const unitAt = L => monLevel(L).unit;
    const MON_BY = new Map(D.monsters.map(m => [m.dungeon + ':' + m.name, m]));

    // Python's round(): halves go to the even number
    function pyRound(x) {
      const f = Math.floor(x), d = x - f;
      if (d > 0.5) return f + 1;
      if (d < 0.5) return f;
      return f % 2 === 0 ? f : f + 1;
    }

    function numbersAt(mon, L) {
      const hp = pyRound(monLevel(L).hp[mon.kind] * mon.hp_mult);
      return { hp, hit: unitAt(L) * mon.dmg_mult };
    }

    function swingShare(mon) {
      let busy = 0;
      for (const sk of mon.skills) if (sk.cd) busy += (sk.tele + 1.0) / sk.cd;
      return Math.max(0.3, 1.0 - busy);
    }

    function incoming(mon, L, d, kind, reach, n, tele, weapon, kite) {
      n = n == null ? 1.0 : n; tele = tele == null ? 1.0 : tele; kite = kite == null ? 1.0 : kite;
      const hit = unitAt(L) * mon.dmg_mult;
      const magic = SV.MAGIC_ROLES.includes(mon.role);
      const el = mon.element;
      const taken = magic ? takenMagic(d, L, el) : takenPhys(d, L);
      const dodge = Math.min(P.dodge_cap, 1 - (1 - dodgeOf(d.flee, L)) * (1 - (d.dodge_extra || 0.0)));
      if ((mon.melee === undefined ? true : mon.melee) && weapon) reach *= (SV.REACH_BY_WEAPON[weapon] != null ? SV.REACH_BY_WEAPON[weapon] : 1.0);
      const aggro = (d.aggro || 0.0) * ((kind === 'miniboss' || kind === 'boss') ? 0.5 : 1.0);
      let dps = hit / mon.interval * reach * kite * (1 - aggro) * (1 - dodge) * taken * swingShare(mon);
      for (const sk of mon.skills) {
        if (!sk.dmg || !sk.cd) continue;
        const tk = sk.type === 'magic' ? takenMagic(d, L, el) : takenPhys(d, L);
        const land = sk.dodge ? (1 - dodge) : SV.HIT_TELE[kind] * tele;
        let perUse = hit * sk.dmg;
        if (['poison_pool', 'spores', 'fire_trail'].includes(sk.key)) perUse *= 2.0;
        else if (sk.key === 'whirl') perUse *= 6 * 0.5;
        dps += perUse / sk.cd * land * tk;
      }
      return dps * n * (d.less == null ? 1.0 : d.less) * (1 - ((kind === 'boss' ? d.held_boss : d.held) || 0));
    }

    function fight(kind, mons, L, d, weapon, stDps, pkDps, opt) {
      opt = opt || {};
      const mods = opt.mods || [], scale = opt.scale || 1.0, tele = opt.tele == null ? 1.0 : opt.tele, power = opt.power || 1.0;
      stDps *= power; pkDps *= power;
      const kite = tele >= 1 ? 1.0 : 0.85;
      let hpMult = 1.0, dmgMult = 1.0, extra = 0.0;
      for (const m of mods) {
        hpMult *= m.hp == null ? 1.0 : m.hp;
        dmgMult *= (m.dmg == null ? 1.0 : m.dmg) * (m.atk_speed == null ? 1.0 : m.atk_speed);
        extra += m.extra_dps || 0.0;
      }
      let incOther = 0.0, inc, t, kills, enemies;
      if (kind === 'pack') {
        let totalHp = 0.0; inc = 0.0; kills = 0;
        for (const mon of mons) {
          const n = SV.PACK_COUNT[mon.role];
          const hp = numbersAt(mon, L).hp;
          const split = mon.skills.some(s => s.key === 'split');
          totalHp += n * hp * (split ? 1.5 : 1.0);
          kills += n * (split ? 3 : 1);
          inc += incoming(mon, L, d, 'pack', SV.IN_REACH[mon.role], n, tele, weapon, kite);
        }
        totalHp *= hpMult; inc *= dmgMult;
        t = totalHp / pkDps;
        enemies = mons.reduce((a, m) => a + SV.PACK_COUNT[m.role], 0);
      } else {
        const boss = mons[0];
        const hp = numbersAt(boss, L).hp * hpMult;
        t = hp / stDps;
        inc = incoming(boss, L, d, kind, SV.REACH_BIG[kind], 1.0, tele, weapon, kite) * dmgMult;
        inc += unitAt(L) * boss.dmg_mult * extra * takenPhys(d, L) * (d.less == null ? 1.0 : d.less);
        kills = 0; enemies = 1;
        if (kind === 'elite') {
          for (const esc of mons.slice(1)) {
            incOther += incoming(esc, L, d, 'pack', SV.IN_REACH[esc.role], 2, tele, weapon, kite) * 0.5;
            kills += 2; enemies += 2;
          }
        }
        if (kind === 'boss') {
          inc *= 1.10;
          if (t > SV.ENRAGE_AT) {
            const over = t - SV.ENRAGE_AT;
            inc *= (SV.ENRAGE_AT + over * (1.5 + 0.25 * over / 60)) / t;
          }
        }
      }
      inc = inc * scale + incOther;
      const perS = onhitPs(d, enemies) + d.regen + (d.heal || 0.0);
      const sustain = perS * d.max_hp * t + d.kill_heal * d.max_hp * kills;
      const lost = (inc * t - sustain) / d.max_hp / power;
      return { kill_s: t, lost: Math.max(0.0, lost), in_ps: inc / d.max_hp, heal_ps: perS };
    }

    // the four fights of one dungeon (sim_survival.setups); difficulty: level and multipliers
    function dungeonFights(no, difficulty) {
      const dun = SV.DUNGEONS.find(d => d.no === no);
      const sel = D.monsters.filter(m => m.dungeon === no);
      const normals = sel.filter(m => m.kind === 'normal');
      const elite = sel.find(m => m.kind === 'elite');
      const mini = sel.find(m => m.kind === 'miniboss');
      const boss = sel.find(m => m.kind === 'boss');
      const hi = dun.lv[1];
      const dif = SV.DIFFICULTY[difficulty || 0];
      const lv = L => (difficulty ? (dif.level.startsWith('99') ? 99 : Math.min(99, L + 3)) : L);
      const sinMod = SV.SIN_MODS[dun.sin].sim;
      const escort = normals.filter(m => m.role !== 'ฝูง').slice(0, 1);
      const difMod = { hp: dif.hp, dmg: dif.dmg };
      const eliteMods = [];
      for (let i = 0; i < dif.elite_mods; i++) eliteMods.push(SV.AVG_MODS);
      return {
        dungeon: dun, difficulty: dif,
        pack: { mons: normals, L: lv(hi - 1), mods: difficulty ? [difMod] : [] },
        elite: { mons: [elite].concat(escort), L: lv(elite.level[0]), mods: eliteMods.concat([sinMod]).concat(difficulty ? [difMod] : []) },
        miniboss: { mons: [mini], L: lv(hi - 1), mods: difficulty ? [difMod] : [] },
        boss: { mons: [boss], L: lv(hi), mods: difficulty ? [difMod] : [] },
      };
    }

    // ------------------------------------------------------------ the planner's whole report for one build
    function report(cfg, opts) {
      opts = opts || {};
      const L = cfg.level;
      const r = evaluate(cfg);
      if (!r) return null;
      const main = mainDps(L);
      const st = main * r.st_b / DMAIN, pk = main * r.pk_b / DMAIN;
      const d = defence(cfg, L);
      const fd = fullDefence(cfg, L, d);
      const out = { L, r, dps_st: st, dps_pk: pk, x_st: r.st_b / DMAIN, x_pk: r.pk_b / DMAIN, main_dps: main, def: d, fdef: fd };
      // compare with the sample builds at this level (level_curve.json: typical items at that level)
      const c = curveAt(L);
      if (c) {
        const vals = Object.values(c);
        const ms = vals.reduce((a, v) => a + v[0], 0) / vals.length, mp = vals.reduce((a, v) => a + v[1], 0) / vals.length;
        out.cmp = { ms, mp, st: out.x_st / ms, pk: out.x_pk / mp, score: 2 / (ms / out.x_st + mp / out.x_pk) };
      }
      const fights = {};
      const no = opts.dungeon || dungeonForLevel(L);
      const set = dungeonFights(no, opts.difficulty || 0);
      for (const kind of ['pack', 'elite', 'miniboss', 'boss']) {
        const s = set[kind];
        const a = fight(kind, s.mons, s.L, fd, cfg.weapon, st, pk, { mods: s.mods });
        const g = fight(kind, s.mons, s.L, fd, cfg.weapon, st, pk, { mods: s.mods, tele: 0.5 });
        fights[kind] = { L: s.L, kill_s: a.kill_s, lost: a.lost, lost_skilled: g.lost, in_ps: a.in_ps, heal_ps: a.heal_ps };
      }
      out.fights = fights; out.dungeon = set.dungeon; out.difficulty = set.difficulty;
      out.burst = bossBurst(set, fd);
      return out;
    }

    function bossBurst(set, d) {
      const boss = set.boss.mons[0], L = set.boss.L;
      const hit = unitAt(L) * boss.dmg_mult * (set.boss.mods[0] ? set.boss.mods[0].dmg : 1);
      let big = null;
      for (const sk of boss.skills) {
        if (!sk.dmg) continue;
        const tk = sk.type === 'magic' ? takenMagic(d, L, boss.element) : takenPhys(d, L);
        const v = hit * sk.dmg * tk / d.max_hp;
        if (!big || v > big.share) big = { name: sk.name, share: v };
      }
      const lethal = boss.skills.find(s => s.lethal);
      let leth = null;
      if (lethal) {
        const raw = unitAt(L) * SV.LETHAL_SHARE / SV.HIT_SHARE;
        const tk = boss.element === 'ดิน' || boss.element === 'ไม่มีธาตุ' ? takenPhys(d, L) : takenMagic(d, L, boss.element);
        leth = { name: lethal.name, share: raw * tk / d.max_hp };
      }
      return { basic: hit * takenPhys(d, L) / d.max_hp, big, lethal: leth };
    }

    // the last dungeon whose boss the player has reached (its level), or dungeon 1
    function dungeonForLevel(L) {
      let no = SV.DUNGEONS[0].no;
      for (const d of SV.DUNGEONS) if (d.lv[1] <= L) no = d.no;
      return no;
    }

    function curveAt(L) {
      const cv = D.curve;
      if (L <= cv[0].lv) return cv[0].builds;
      for (let i = 0; i + 1 < cv.length; i++) {
        const a = cv[i], b = cv[i + 1];
        if (a.lv <= L && L <= b.lv) {
          const t = (L - a.lv) / (b.lv - a.lv), out = {};
          for (const k in a.builds) {
            const va = a.builds[k], vb = b.builds[k];
            out[k] = [0, 1].map(j => Math.exp(Math.log(va[j]) + t * (Math.log(vb[j]) - Math.log(va[j]))));
          }
          return out;
        }
      }
      return cv[cv.length - 1].builds;
    }

    // ------------------------------------------------------------ rules for the editor
    const REQ_GROUPS = {
      melee: ['ประชิดมือเดียว', 'ประชิดสองมือ', 'ถือคู่'], shield: ['ประชิดมือเดียว'], dual: ['ถือคู่'], ranged: ['ยิง/ขว้าง'],
      line: ['เส้น'], phys: ['ประชิดมือเดียว', 'ประชิดสองมือ', 'ถือคู่', 'ยิง/ขว้าง', 'เส้น'], spell: null, any: null,
    };
    const groupOf = w => (D.weapons.find(g => g.types.includes(w)) || {}).group;
    function gemFitsWeapon(g, weapon, shield) {
      const groups = REQ_GROUPS[g.req];
      if (!groups) return true;
      if (!groups.includes(groupOf(weapon))) return false;
      if (g.req === 'shield' && !shield) return false;
      return true;
    }
    const weaponClass = w => (CASTER.has(w) ? 'อาวุธร่าย' : 'อาวุธกายภาพ');
    const runesFor = gname => { const g = GEM.get(gname); return D.runes.filter(r => RUNE_FITS.get(r.name).has(g.id)); };
    const affixPool = (slot, weapon) => D.affixes.filter(a => a.slots.includes(slot) && (a.only == null || a.only === weaponClass(weapon)));
    const powerPool = slot => D.powers.filter(p => p.slots.includes(slot) && !p.lord);      // พลังของเจ้าถิ่นได้จากเจ้าถิ่นเท่านั้น
    const startNode = sin => D.tree.nodes.find(n => n.kind === 'start' && n.sector === sin).id;

    function pathTo(target, have) {
      if (have.has(target)) return [];
      const prev = new Map(), seen = new Set(have), q = Array.from(have);
      for (let i = 0; i < q.length; i++) {
        const u = q[i];
        for (const v of ADJ.get(u)) {
          if (seen.has(v) || NODE.get(v).kind === 'start') continue;       // a start can only be yours, never a way through
          seen.add(v); prev.set(v, u); q.push(v);
          if (v === target) {
            const path = []; let w = v;
            while (!have.has(w)) { path.push(w); w = prev.get(w); }
            return path.reverse();
          }
        }
      }
      return null;
    }

    // ---- a typical player's build at level L (sim_builds.nodes_at, level_setup and items_at)

    // sim_builds.walk_to: walk to the build's own later nodes, each with the nodes on the shortest way to it
    // (the breadth-first search runs from the tree in allocation order, as in Python); returns the points left
    function walkTo(order, have, left, targets) {
      for (const v of targets) {
        if (left <= 0) break;
        if (have.has(v)) continue;
        const path = pathTo(v, have);
        if (!path || path.length > left) continue;
        for (const w of path) { order.push(w); have.add(w); }
        left -= path.length;
      }
      return left;
    }

    // the sample build's tree at level L (sim_builds.nodes_at): its levelling guide's nodes first, 70% of the points
    // along its damage path, the rest along its own defence plan (a node too far for the points left is skipped),
    // then more of its damage path
    function presetTree(p, L) {
      const pts = treePointsAt(L), start = startNode(p.sin);
      let offN = Math.min(p.off, pyRound(pts * C.OFFENCE_SHARE));
      const rush = (p.guide || []).filter(([lv]) => L >= lv).map(([, id]) => id);   // the build's levelling guide
      const rushCost = n => {
        const order = [start, ...p.nodes.slice(0, n)], have = new Set(order), k = order.length;
        walkTo(order, have, Infinity, rush);
        return order.length - k;
      };
      while (rush.length && offN > 0 && rushCost(offN) > pts - offN) offN--;
      const order = [start, ...p.nodes.slice(0, offN)], have = new Set(order);
      let left = walkTo(order, have, pts - offN, rush);
      left = walkTo(order, have, left, p.nodes.slice(p.off));
      walkTo(order, have, left, p.nodes.slice(offN, p.off));
      return order.slice(1);
    }

    // a sample build as the level curve gives it at level L: the gems and runes that fit, the tree above, the
    // curve's ascendancy notables, legendaries with affixes and powers by level (no boss set), typical defence items
    function presetAt(p, L) {
      const nSlots = slotsAt(L), sockets = socketsAt(L), nAsc = ascPointsAt(L) / 2, k = affixCountAt(L);
      const gems = p.gems.slice(0, nSlots);
      const runes = {};
      for (const g of gems) runes[g] = (p.runes[g] || []).slice(0, sockets);
      const slots = {};
      for (const s of SLOT_ORDER) slots[s] = { aff: [], pow: null };
      const ty = p.typical;
      slots[SLOT.w].aff = (ty.aff[SLOT.w] || []).slice(0, k).map(key => [key]);
      slots[SLOT.a].aff = (ty.aff[SLOT.a] || []).slice(0, k).map(key => [key]);
      slots[SLOT.h].aff = L >= 30 ? (ty.aff[SLOT.h] || []).map(key => [key]) : [];
      const atk = ty.pow.filter(n => PWR.get(n).cat === 'atk').slice(0, L < 25 ? 0 : (L < 60 ? 1 : 2));
      atk.forEach((n, i) => { slots[i ? SLOT.a : SLOT.w].pow = n; });
      const sup = ty.pow.filter(n => PWR.get(n).cat === 'sup');
      if (sup.length && L >= 45) slots[SLOT.h].pow = sup[0];
      const t = typicalDefenceItems(p.weapon, L);
      slots[SLOT.t].aff = t.t.map(([key]) => [key]);
      slots[SLOT.b].aff = t.b.map(([key]) => [key]);
      slots[SLOT.h].aff = slots[SLOT.h].aff.concat(t.h.map(([key]) => [key])).slice(0, 3);
      if (t.tp) slots[SLOT.t].pow = t.tp[0];
      if (t.bp) slots[SLOT.b].pow = t.bp[0];
      const run = nAsc ? (ty.asc || []).find(([a, b]) => a <= L && L <= b) : null;
      return { gems, runes, nodes: presetTree(p, L), asc: run ? p.asc : null, notables: run ? run[2].slice(0, nAsc) : [],
               items: { slots, set: null, shield: shieldWeapon(p.weapon) } };
    }

    // planner build (cfg) from a state like presetAt's, with affixes at quality q (default: typical for the level)
    function cfgFromState(s, L, q) {
      const ti = tierAt(L), qq = q == null ? qTypical(L) : q;
      const runes = {};
      for (const g of s.gems) runes[g] = (s.runes[g] || []).map(r => [r, ti]);
      const slots = {};
      for (const slot of SLOT_ORDER) {
        const it = s.items.slots[slot] || { aff: [], pow: null };
        const val = key => affixFull(key, L) * qq;
        slots[slot] = { aff: it.aff.map(a => (a[1] ? [a[0], val(a[0]), a[1]] : [a[0], val(a[0])])), pow: it.pow ? [it.pow, ti] : null };
      }
      return { title: s.title || 'บิ้ว', sin: s.sin, weapon: s.weapon, level: L, gems: s.gems.slice(), runes,
               nodes: s.nodes.slice(), asc: s.asc, notables: s.notables.slice(),
               items: { slots, set: s.items.set ? [s.items.set, ti] : null, shield: Boolean(s.items.shield) } };
    }

    function connectedFrom(start, nodes) {
      const set = new Set(nodes), seen = new Set([start]), q = [start];
      for (let i = 0; i < q.length; i++) for (const v of ADJ.get(q[i])) if (set.has(v) && !seen.has(v)) { seen.add(v); q.push(v); }
      return seen;
    }

    // problems with a build: {t: text, w: true for a note that does not make the build impossible to compare}
    function validate(cfg) {
      const L = cfg.level, out = [];
      const issues = { push: t => out.push({ t, w: false }), note: t => out.push({ t, w: true }) };
      const slots = slotsAt(L);
      if (cfg.gems.length > slots) issues.push(`ใส่เจม ${cfg.gems.length} อัน แต่เลเวล ${L} มีช่องสกิล ${slots} ช่อง`);
      for (const n of cfg.gems) {
        const g = GEM.get(n);
        if (g.lvl > L) issues.note(`${n} ต้องการเลเวล ${g.lvl} (ใช้จริงยังไม่ได้ เจมทุกตัวมีงบดาเมจเท่ากัน จึงใช้แทนเจมเลเวลต่ำได้)`);
        if (!gemFitsWeapon(g, cfg.weapon, cfg.items && cfg.items.shield)) issues.push(`${n} ใช้กับ${cfg.weapon}ไม่ได้ (${g.req_th})`);
        const rs = (cfg.runes || {})[n] || [];
        if (rs.length > socketsAt(L)) issues.push(`${n}: ใส่รูน ${rs.length} อัน แต่มีช่องรูน ${socketsAt(L)} ช่อง`);
        if (rs.filter(([rn]) => RUNE.get(rn).kind === C.CLEAR).length > 1) issues.push(`${n}: ใส่รูนเคลียร์ฝูงได้อันเดียว`);
      }
      const pts = (cfg.nodes || []).length, maxPts = treePointsAt(L);
      if (pts > maxPts) issues.push(`ใช้แต้มต้นไม้ ${pts} แต้ม แต่เลเวล ${L} มี ${maxPts} แต้ม`);
      const conn = connectedFrom(startNode(cfg.sin), cfg.nodes || []);
      if ((cfg.nodes || []).some(id => !conn.has(id))) issues.push('มีโหนดที่ไม่ต่อกับจุดเริ่มของบาป');
      if ((cfg.nodes || []).some(id => NODE.get(id).kind === 'start' && NODE.get(id).sector !== cfg.sin)) issues.note('บิ้วเก่านี้เดินผ่านจุดเริ่มของบาปอื่น: ใช้ต่อได้ แต่เลือกใหม่ไม่ได้แล้ว');
      const nAsc = ascPointsAt(L) / 2;
      if ((cfg.notables || []).length > nAsc) issues.push(`เลือกโหนดแขนงบาป ${(cfg.notables || []).length} อัน แต่เลเวล ${L} มีแต้มพอ ${nAsc} อัน`);
      if (cfg.asc && ASC.get(cfg.asc).sin !== cfg.sin) issues.push('แขนงบาปไม่ตรงกับบาปที่เลือก');
      const it = cfg.items || { slots: {} };
      const used = new Set();
      for (const [slot, s] of Object.entries(it.slots || {})) {
        if ((s.aff || []).length > 3) issues.push(`${slot}: ค่าสุ่มเกิน 3 ค่า`);
        if (s.pow) {
          if (used.has(s.pow[0])) issues.push(`พลัง ${s.pow[0]} ใส่ได้ชิ้นเดียว`);
          used.add(s.pow[0]);
          if (!PWR.get(s.pow[0]).slots.includes(slot)) issues.push(`พลัง ${s.pow[0]} ใส่ใน${slot}ไม่ได้`);
        }
      }
      if (it.shield && !shieldWeapon(cfg.weapon)) issues.push(`ถือโล่ได้เมื่อใช้อาวุธประชิดมือเดียว (${SV.SHIELD_WEAPONS.join(' ')})`);
      return out;
    }

    return {
      D, C, GEM, GEM_BY_ID, RUNE, NODE, ASC, SIN, AFF, PWR, SET, ADJ, SLOT, SLOT_ORDER,
      socketsAt, tierAt, ascPointsAt, slotsAt, treePointsAt, affixCountAt, qTypical, effAt, powerAt, mainDps, affixFull,
      gemLevelAt, pyRound, MODELS, makeMods, FullSim, evaluate, defence, typicalDefenceItems, gemSustain, fullDefence, onhitPs, chakraFull, chakraOwn, ninjaGuard,
      fight, incoming, swingShare, dungeonFights, report, curveAt, dungeonForLevel, numbersAt, unitAt, takenPhys,
      takenMagic, cut, dodgeOf, gemFitsWeapon, groupOf, weaponClass, runesFor, affixPool, powerPool, startNode, pathTo,
      connectedFrom, validate, treeDefence, armourLine, shieldWeapon, presetTree, presetAt,
      cfgFromState,
    };
  }

  const api = { create };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.AldriaEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
