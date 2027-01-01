// 11.29 벙커 안의 북한군: 사수가 중기관총 손잡이를 잡고 쏘고 부사수가 탄띠를 받친다. 저격에 사수가 쓰러지면 부사수가 이어받고 교대병이 들어온다.
// 벙커와 지붕 있는 초소 안의 적은 사기가 천천히 떨어지고, 박격포 같은 보통 포격에는 자리를 뜨지 않는다. K9, C4, 판처파우스트, 안으로 들어온 수류탄에는 전과 같이 흔들린다
(function (G) {
const M = G.M, S = G.Sim.prototype, T = G.THREE || window.THREE, hyp = Math.hypot, near = (a, b) => hyp(a.x - b.x, a.z - b.z), clamp = M.clamp, B = G.BUNK29 = { sup: .27, blast: .3, stun: 1.5, in: 2.9 }; // sup 1초에 늘 수 있는 제압(저절로 가라앉는 몫 0.07~0.2를 빼면 천천히 쌓인다), blast 보통 포격이 주는 충격의 비율, stun 박격포에 기관총이 멈추는 초(전에는 3초)
// ---------- 사기 ----------
const fort = (sim, m) => { if (!m.side || m.state !== 'ok') return false; for (const a of sim.armor || []) if (a.bk && a.state === 'ok' && hyp(a.x - m.x, a.z - m.z) < 2.6) return true; return M.nests.some(n => n.roof && !n.gone && hyp(n.x - m.x, n.z - m.z) < B.in); };
const bl0 = S.blast; S.blast = function (x, z, r, by, s, pz) {
  if (M.isC || this.learn || s > 3 || pz) { const q = bl0.call(this, x, z, r, by, s, pz); for (const m of this.men) if (m.side && hyp(m.x - x, m.z - z) < 16) m.bg29 = this.t; return q; }
  const L = this.men.filter(m => hyp(m.x - x, m.z - z) < r + 20 && fort(this, m)).map(m => [m, m.sup, m.panic, m.goal, m.path]), A = (this.armor || []).filter(a => a.bk && a.state === 'ok').map(a => [a, a.stun]), q = bl0.call(this, x, z, r, by, s, pz);
  for (const [a, w] of A) if (a.stun > w && by && !(by.side) && hyp(a.x - x, a.z - z) > 0) a.stun = Math.max(w, Math.min(a.stun, this.t + B.stun));
  for (const [m, su, pa, g, p] of L) { if (m.state !== 'ok') continue; if (hyp(m.x - x, m.z - z) < 2.2) { m.bg29 = this.t; continue; } m.sup = Math.min(m.sup, su + Math.max(0, m.sup - su) * B.blast); m.panic = pa; m.goal = g; m.path = p; m.bh29 = this.t; m.su29 = m.sup; } return q;
};
const mn0 = S.man; S.man = function (m, dt) {
  if (!m.side || M.isC || this.learn) return mn0.call(this, m, dt); if (!((m.fk29 = (m.fk29 || 0) - dt) > 0)) { m.fk29 = .5; m.fo29 = fort(this, m); } const in9 = m.fo29 && !(this.t - (m.bg29 ?? -99) < 8); if (!in9) { m.su29 = m.sup; return mn0.call(this, m, dt); }
  m.sup = Math.min(m.sup, (m.su29 ?? m.sup) + B.sup * dt); if (m.panic) m.panic = 0; const g = m.goal, r = mn0.call(this, m, dt); if (m.panic) m.panic = 0; if (m.goal && m.goal !== g && this.t - (m.bh29 ?? -99) < 15 && !m.s.step) { m.goal = m.path = null; } m.su29 = m.sup; return r;
};
// ---------- 벙커 안의 사람 ----------
const so = G.Soldiers; if (!so || !T) return; const P = G.BRP ||= {};
P.dshk = [.84, -.1, .2, .16, 0, -.3, 0, 0, 0, 0, 0, 0, .17, .09, .1, -.17, .09, -.1, .12, 1.19, .42, -.12, 1.19, .42, 1, .1]; // 손잡이 둘을 두 손으로 잡고 몸을 붙인다
P.dbelt = [.84, -.04, .2, .18, 0, -.16, 0, 0, 0, 0, 0, 0, .17, .09, .12, -.17, .09, -.14, .22, 1.16, .42, -.16, 1.12, .4, 1, .1]; // 탄띠를 받친다
P.dduck = [.52, -.06, .5, .34, 0, .1, 0, 0, 0, 0, 0, 0, .2, .09, .3, -.18, .12, -.34, .2, .72, .4, -.2, .72, .4, 1, .26];
const crew = (sim, a) => a.cr29 ||= (() => { const e = sim.men.find(m => m.side && m.kit !== undefined) || sim.men.find(m => m.side); if (!e) return []; const ok = sim.men.filter(m => m.side && m.w?.g === 'rifle'), one = k => { const o = ok[(a.i * 3 + k * 5) % (ok.length || 1)] || e; return { ...o, i: 20000 + a.i * 10 + k, x: a.x, z: a.z, state: 'ok', st: 0, mv: 0, spd: 0, up: .001, seen: true, known: true, side: 1, goal: null, path: null, task: null, tgt: null, anim: null, cl: null, lock: null, cb: null, panic: 0, sup: 0, hurt: 0, rag: null, pose: (k ? P.dbelt : P.dshk).slice(), f20: null, d15: 0, vy: undefined, act: '벙커 사격', nog29: 1, s: { side: 1, id: 'bk', name: '적 벙커', men: [] }, vis: new Map(), rpg: 0, pz: 0, gear: o.gear && { ...o.gear, pack: false } }; }; return [one(0), one(1), one(2)]; })();
// 총: 받침 기둥, 몸통, 두 손잡이, 탄통과 탄띠. 총열은 전부터 있던 것을 쓴다
const gun = a => { const o = a.o29b; if (!o || o.gn29) return; o.gn29 = 1; const mt = new T.MeshStandardMaterial({ color: 0x24262a, roughness: .55, metalness: .5 }), br = new T.MeshStandardMaterial({ color: 0x8a6a2c, roughness: .45, metalness: .6 }), gr = new T.MeshStandardMaterial({ color: 0x39402a, roughness: .8 }), wd = new T.MeshStandardMaterial({ color: 0x3a2415, roughness: .8 }), add = (p, g, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); p.add(q); return q; }, bx = (w, h, d) => new T.BoxGeometry(w, h, d), cy = (r, l) => new T.CylinderGeometry(r, r, l, 8);
  const t = o.tur; add(t, bx(.62, .16, .13), mt, -.42, 0, 0); add(t, bx(.1, .2, .17), mt, -.74, 0, 0); for (const s of [-1, 1]) { add(t, bx(.1, .025, .025), mt, -.82, .05, s * .1); add(t, bx(.1, .025, .025), mt, -.82, -.07, s * .1); add(t, cy(.018, .15), wd, -.86, -.01, s * .1); } add(t, bx(.05, .07, .02), mt, -.5, .12, 0);
  add(t, bx(.3, .22, .16), gr, -.34, -.12, -.24); for (let i = 0; i < 7; i++) add(t, cy(.011, .11), br, -.3 - i * .004, .03 - i * i * .002, -.09 - i * .025, 0, 0, Math.PI / 2); // 총 옆 탄통에서 올라오는 탄띠
  const h = new T.Group(); h.position.copy(t.position); add(h, cy(.045, 1.15), mt, -.3, -.68, 0); add(h, bx(.5, .05, .5), mt, -.3, -1.25, 0); o.g.add(h); o.ps29 = h; };
const local = (a, u, v) => { const s = Math.sin(a.dir), c = Math.cos(a.dir); return [a.x + s * u + c * v, a.z + c * u - s * v]; };
const V = new T.Vector3();
const place = (sim, a, t, dt) => {
  const L = crew(sim, a), o = a.o29b; if (!L.length) return L; gun(a); if (o.ps29) o.ps29.visible = a.state === 'ok'; const g = L[a.gi29 || 0], yw = a.tur - a.dir, fx = Math.sin(yw), fz = Math.cos(yw);
  const at = (m, u, v, f) => { u = clamp(u, -1.25, 1.0); v = clamp(v, -1.15, 1.15); const [x, z] = local(a, u, v); m.x = x; m.z = z; m.dir = m.face = f; m.up = Math.max(.001, (o ? o.g.position.y : M.h(x, z)) - M.h(x, z)) + 0; if (o) m.up = o.g.position.y - M.h(x, z) || .001; };
  const shk = t - a.fireT < .2 ? Math.sin(t * 90) * .012 : 0, duck = t < a.stun && !(t < (a.sd29 || 0));
  L.forEach((m, k) => { const r = (k - (a.gi29 || 0) + 3) % 3; m.p9 = null; m.state = 'ok'; if (m.gear?.pack) m.gear = { ...m.gear, pack: false }; m.sup = duck ? .7 : 0;
    if (r === 0) { at(m, 1.35 - 1.15 * fz + shk, -1.15 * fx, a.tur); m.p9 = duck ? 'dduck' : 'dshk'; if (t < (a.sd29 || 0)) { m.state = 'dead'; m.p9 = null; m.dv ??= 0; } }
    else if (r === 1) { const w = clamp((t - (a.in29 ?? -99)) / 3, 0, 1); at(m, 1.35 - .62 * fz + .68 * fx, -.62 * fx + .68 * fz, w < 1 ? a.dir + .4 : a.tur - .75); if (w < 1) { const [x, z] = local(a, -2.8 + 3.5 * w, .68 * w); m.x = x; m.z = z; m.mv = 1; m.spd = 1.6; } else { m.mv = 0; m.spd = 0; m.p9 = duck ? 'dduck' : 'dbelt'; } }
    else { m.out29 = !(a.sn29 > 0); at(m, -1.1, .95, a.dir + 1.9); m.state = 'dead'; } });
  return L.filter(m => !m.out29);
};
// 저격으로 사수를 맞히면(js/fort.js의 slitTick이 기관총을 멈춘다) 쓰러지고, 기관총이 다시 살아날 때 부사수가 이어받는다
const sl0 = S.slitTick; S.slitTick = function (a) { const w = a.stun, r = sl0.call(this, a); if (a.stun > w && a.stun - this.t > 8) { a.sn29 = (a.sn29 || 0) + 1; a.sd29 = a.stun - 2.5; a.sw29 = 1; } if (a.sw29 && this.t > a.sd29) { a.sw29 = 0; a.gi29 = ((a.gi29 || 0) + 1) % 3; a.in29 = this.t; } return r; };
const bunks = sim => (sim.armor || []).filter(a => a.bk && a.state === 'ok' && (a.known || a.seen || sim.over));
G.Soldiers = class extends so { constructor(scene, sim, ...a) { const A = (sim.armor || []).filter(a => a.bk), n = sim.men; if (A.length) sim.men = n.concat(A.flatMap(a => crew(sim, a))); try { super(scene, sim, ...a); } finally { sim.men = n; } } };
const u0 = so.prototype.update; so.prototype.update = function (dt, t, show) { const sim = this.sim, A = bunks(sim); if (!A.length || M.isC) return u0.call(this, dt, t, show); const n = sim.men, E = new Set(); try { for (const a of A) for (const m of place(sim, a, t, dt)) E.add(m); } catch (e) { if (!G.err29b) console.warn(G.err29b = '벙커 ' + e.message); } sim.men = n.concat([...E]); try { return u0.call(this, dt, t, m => E.has(m) || show(m)); } finally { sim.men = n; } };
})(window);
