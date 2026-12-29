// 11.13 훈련: 점령 순서, 나머지 부대의 도움, 카메라 맞추기, 화살표, 훈련 창 자리. tutor.js와 radio12.js 뒤에 덧붙는다
(function (G) {
const M = G.M, $ = i => document.getElementById(i), T0 = G.Tutor, hyp = Math.hypot, X = G.TR13;
const EDGE = 62; // 알파가 마을 가운데에서 이만큼 안으로 들어오면 적이 나타난다(m)
G.Tutor = class extends T0 {
  constructor(u) {
    super(u); const s = u.sim, L = this.L, O = s.T.objective, F = f => L.findIndex(f), sm = L[F(q => q.say === 's8s')], cv = L[F(q => q.say === 's8c')], cap = L[F(q => q.k === 'cap')];
    if (!sm || !cv || !cap) return console.warn('train13: 단계 없음');
    this.g13 = null; const in0 = sm.in;
    sm.in = () => { in0(); this.gun9(); this.g13 = null; this.cv = 0; this.lull(); const r = s.byId.rc, D = M.places.find(p => p.name === '아군 참호'), c = s.mid(r); if (s.ok(r).length && hyp(c.x - D.x, c.z - D.y) > 22) { r.roe = 'free'; r.steps = [{ act: 'move', x: D.x - 7, z: D.y, sub: 1 }]; r.step = r.path = null; } };
    const go = { S: 8, now: 1, say: 's9', h: X.h, t: X.t, cmd: '알파 마을 공격', who: 'p1', acts: ['attack', 'move', 'clear'], at: () => { const p = u.proj(O.x, M.h(O.x, O.y) + 6, O.y); return p && { left: p[0] - 26, top: p[1] - 26, right: p[0] + 26, bottom: p[1] + 26, width: 52, height: 52, w: 1 }; },
      in: () => { const c = s.mid(s.byId.p1); R9(u.rig, c, O); }, ok: () => this.toO() && !!this.start(), why: o => o.g.some(g => g.ids.includes('p1')) ? X.why : '' };
    cv.skip = () => this.g13 && [s.byId.p2.step, ...s.byId.p2.steps].some(k => k && (k.cov || k.act === 'cover')); Object.assign(cap, { say: '', cmd: '', in: () => { this.start(); }, at: null, h: X.cap });
    // 박격포는 표적과 함께 보이도록 가까운 자리에 미리 놓는다
    const mo = L[F(q => q.say === 's4m')], in1 = mo?.in, PR = M.places.find(p => p.name === '포격장'); const gun9 = (at, T) => { const [x, z] = M.nearWalk(...at), q = s.byId.mt; if (hyp(s.gun.x - x, s.gun.z - z) < 12 || !s.ok(q).length) return; q.step = q.path = null; q.steps = []; q.mq = []; Object.assign(s.gun, { x, z, dir: Math.atan2(T.x - x, T.y - z), st: 'set' }); q.men.forEach((m, i) => { if (m.state !== 'ok') return; [m.x, m.z] = s.crew(i); m.dir = s.gun.dir; m.goal = m.path = m.task = null; }); const c = s.mid(q); q.ax = c.x; q.az = c.z; }; if (mo) mo.in = () => { if (hyp(s.gun.x - PR.x, s.gun.z - PR.y) > 80) gun9(X.gun, PR); in1(); }; this.gun9 = () => gun9(X.gun2, O);
    // 브라보에게 엄호를 맡기는 법을 배우는 동안에는 다른 건의가 끼어들지 않는다. 건의는 찰리가 강가에 닿으면 따로 배운다
    const of0 = s.offer; s.offer = function (...a) { if (tu.end || tu.g8d) return of0.apply(this, a); }; const tu = this;
    const i = L.indexOf(sm); L.splice(L.indexOf(cv), 1); L.splice(i + 1, 0, go, cv);
    u.cmap.pad = () => this.end || $('tut').classList.contains('hide') && !this.on ? 0 : $('tut').offsetWidth * G.UZ + 14;
  }
  // 알파가 마을로 가라는 명령을 받았는가
  toO() { const s = this.u.sim, O = s.T.objective, q = s.byId.p1; return [q.step, ...q.steps].some(k => k && k.x !== undefined && ['attack', 'move', 'clear'].includes(k.act) && hyp(k.x - O.x, k.z - O.y) < 45); }
  // 포격 뒤 남은 적은 건물과 풀숲에 숨어, 알파가 다가갈 때까지 보이지도 쏘지도 않는다
  lull() { const s = this.u.sim; this.h13 = s.men.filter(m => m.side && m.state === 'ok'); for (const m of this.h13) Object.assign(m, { state: 'off', seen: false, known: false, tgt: null, goal: null, path: null }); s.view.enemies.length = 0; for (const m of s.men) if (!m.side) { m.tgt = m.lock = null; m.vis.clear(); } for (const q of s.squads) if (!q.side) { q.thr = q.supp = null; q.contactT = -99; } }
  rise() { for (const m of this.h13 || []) { m.state = 'ok'; m.vis.clear(); m.vy = undefined; } this.h13 = null; this.live(); }
  // 강가: 아군 참호에서 마을 쪽으로 나가 물을 만나기 바로 앞
  bank() { const O = this.u.sim.T.objective, D = M.places.find(p => p.name === '아군 참호'), L = hyp(O.x - D.x, O.y - D.y), a = (O.x - D.x) / L, b = (O.y - D.y) / L; let k = 12; for (; k < L - 38; k++) if (M.wet[M.ci(D.x + a * (k + 6) - b * 12, D.y + b * (k + 6) + a * 12)]) break; return M.nearWalk(D.x + a * k - b * 12, D.y + b * k + a * 12); }
  start() {
    if (this.g13) return this.g13; const s = this.u.sim, O = s.T.objective, g = this.g13 = { t: s.t }; this.cv = s.t; s.learn = false;
    const own = (q, k, st) => { q.steps = st; q.step = q.path = null; q.roe = 'free'; if (k) s.say(q, [k], 1); };
    { const q = s.byId.p3, w = this.bank(); if (s.ok(q).length) { own(q, 'move', [{ act: 'move', x: w[0], z: w[1], name: X.bank }]); s.rec(q, '자체 판단', X.r3); } }
    { const q = s.byId.mt; if (s.ok(q).length && s.gun.st === 'set') { q.he = Math.max(q.he || 0, 4); q.sm = Math.max(q.sm || 0, 3); s.assign(q, [{ act: 'fire', place: { x: O.x + 9, y: O.y + 22, name: X.back } }, { act: 'smoke', place: { x: O.x, y: O.y, name: O.name } }], 0, true); s.rec(q, '자체 판단', X.rm); } }
    return g;
  }
  war13() {
    const g = this.g13, s = this.u.sim, O = s.T.objective, t = s.t; if (!g || s.over) return; const A = s.ok(s.byId.p1), near = r => A.filter(m => hyp(m.x - O.x, m.z - O.y) < r).length;
    // 알파가 들어갈 때까지 연막이 걷히지 않게 한다
    if (!g.in) for (const q of M.smokes) if (hyp(q.x - O.x, q.z - O.y) < 75) q.end = Math.max(q.end, t + 12);
    if (!g.up && (near(EDGE) > 1 || t - g.t > 60)) { g.up = t; this.rise(); const q = s.byId.rc; if (s.ok(q).length) { q.roe = 'free'; s.assign(q, [{ act: 'snipe', place: { x: O.x, y: O.y, r: O.r, name: O.name } }], 0, true); s.rec(q, '자체 판단', X.rr); } }
    if (!g.mq && near(50)) { g.mq = 1; const q = s.byId.mt; q.mq = (q.mq || []).filter(k => k.act !== 'fire'); } // 알파가 가까워지면 고폭탄은 쏘지 않는다
    if (near(34) > 2) g.in ||= t;
    // 알파가 마을을 장악하면 지원하던 찰리도 들어간다
    if (g.up && !g.c && s.holdT > 2.5) { const q = s.byId.p3; if (s.ok(q).length) { g.c = t; q.stay = null; s.assign(q, [{ act: 'move', place: { x: O.x - 6, y: O.y - 4, name: O.name } }, { act: 'defend', place: { x: O.x, y: O.y, r: 14, name: O.name } }], 0, true); s.rec(q, '자체 판단', X.r3b); } }
  }
  tick(now) { super.tick(now); if (!this.end) this.war13(); }
  live() { if (this.v13) return; super.live(); this.v13 = 1; }
  jump(k) { this.g13 = this.h13 = null; this.v13 = 0; this.cv = 0; super.jump(k); }
  last9() { }
  // 쏘는 부대와 표적을 양쪽 창 사이의 빈 가운데에 함께 담는다. 부대 뒤쪽에서 표적을 바라본다
  fit9(P, a, o = {}) {
    const R = this.u.rig, cam = G.cam, W = innerWidth, H = innerHeight, box = i => { const b = $(i)?.getBoundingClientRect(); return b && b.width ? b : null; }, l0 = Math.max(12, ...['squads', 'tkb'].map(i => box(i)?.right || 0)) + 12, l = l0 + (this.pos ? 12 : $('tut').offsetWidth * G.UZ + 20), r = Math.min(W - 12, ...['mapw', 'logw'].map(i => box(i)?.left || W)) - 24, x0 = l / W * 2 - 1, x1 = r / W * 2 - 1, y1 = 1 - 2 * 96 / H, y0 = -1 + 2 * 150 / H, tn = Math.tan((R.f0 || cam.fov) * Math.PI / 360), as = W / H, Q = P.flatMap(([x, z, w = 3]) => [[x - w, z, 0], [x + w, z, 0], [x, z - w, 0], [x, z + w, 0], [x, z, 3]]).map(([x, z, h]) => [x, M.h(x, z) + h, z]);
    let b = null, bc = 1e9; const A = P[0], B = P[P.length - 1]; for (const dy of [.3, -.3, .6, -.6, 0, .95, -.95]) for (const p of [.42, .52, .64, .78]) for (const k of [.35, .45, .55, .65]) for (let d = 30; d <= 150; d += 5) {
      const yaw = a + dy, x = A[0] + (B[0] - A[0]) * k, z = A[1] + (B[1] - A[1]) * k, sy = Math.sin(yaw), cy = Math.cos(yaw), cp = Math.cos(p), sp = Math.sin(p), ty = M.h(x, z) + 1, C = [x + sy * cp * d, ty + sp * d, z + cy * cp * d]; if (C[1] < M.h(C[0], C[2]) + 3) continue;
      if (!Q.every(q => { const vx = q[0] - C[0], vy = q[1] - C[1], vz = q[2] - C[2], f = -vx * sy * cp - vy * sp - vz * cy * cp, X1 = (vx * cy - vz * sy) / (f * tn * as), Y1 = (-vx * sy * sp + vy * cp - vz * cy * sp) / (f * tn); return f > 2 && X1 > x0 && X1 < x1 && Y1 > y0 && Y1 < y1; })) continue;
      const see = P.reduce((n, q) => n + (M.los(C[0], C[1], C[2], q[0], M.h(q[0], q[1]) + 1.4, q[1]) >= 0 ? 0 : 1), 0), tr = (M.trees || []).filter(e => { const L = hyp(B[0] - C[0], B[1] - C[2]), f = ((e.x - C[0]) * (B[0] - C[0]) + (e.z - C[2]) * (B[1] - C[2])) / L / L; if (f < .05 || f > .97) return false; const h = C[1] + (M.h(B[0], B[1]) + 1.5 - C[1]) * f; return hyp(C[0] + (B[0] - C[0]) * f - e.x, C[2] + (B[1] - C[2]) * f - e.z) < 3 && h < M.h(e.x, e.z) + 8 * (e.s || 1); }).length, c = d + tr * 22 + see * 45 + Math.abs(dy) * 12 + (p - .42) * 14; if (c < bc) { bc = c; b = { x, z, d, p, y: yaw }; } break;
    }
    if (!b) return false; const w = v => Math.atan2(Math.sin(v), Math.cos(v)); b.y = R.yaw + w(b.y - R.yaw); R.seq([{ ...b, T: o.T || 1.1, hold: .1 }]); this.fit = b; this.park = [this.on, l0]; this.place(true); return true;
  }
  // 전술지도에서는 창을 지도 왼쪽 빈자리에 두고, 지도는 그 오른쪽에 넓게 놓는다. 들린 말 창은 가리지 않는다
  place(first) {
    const T = $('tut'), Z = G.UZ || 1; if (this.on?.map && this.u.big()) { const b = $('bwrap').getBoundingClientRect(); if (first || !this.m13) { this.m13 = 1; this.put([b.left + 6, b.top + 6]); } return; }
    const back = this.m13; this.m13 = 0; if (!this.pos) { if (this.park && this.park[0] === this.on) { if (first || back) this.put([this.park[1], 60]); return; } return super.place(first || back); } const m = $('micx').getBoundingClientRect(), W = T.offsetWidth * Z, H = T.offsetHeight * Z; let [x, y] = this.pos; if (m.width && x < m.right + 6 && x + W > m.left - 6 && y < m.bottom + 6 && y + H > m.top - 6) y = Math.max(6, m.top - H - 10); if (first || back || !this.xy || Math.abs(this.xy[0] - x) + Math.abs(this.xy[1] - y) > 2) { const k = [Math.max(6, Math.min(innerWidth - W - 6, x)), Math.max(6, Math.min(innerHeight - H - 6, y))]; if (first || back || !this.xy || Math.abs(this.xy[0] - k[0]) + Math.abs(this.xy[1] - k[1]) > 2) this.put(k); }
  }
  // 큰 화살표가 가리키는 쪽으로 움직이고, 칸 테두리는 깜박이며, 나머지 화면은 살짝 어두워진다
  point() {
    super.point(); const P = $('ptr'), S = $('spot'), r = !P.classList.contains('hide') && this.on?.at?.(); document.body.classList.toggle('sp13', !!r && !S.classList.contains('hide')); if (!r) return; const w = 78, h = 98, cx = r.left + r.width / 2, cy = r.top + r.height / 2, W = innerWidth, H = innerHeight;
    const [x, y, a] = r.w ? [cx, r.top - 22 - h / 2, 0] : r.right < W * .34 ? [r.right + 16 + h / 2, cy, 90] : r.left > W * .66 && r.height > 60 ? [r.left - 16 - h / 2, cy, -90] : r.top < h + 30 ? [cx, r.bottom + 16 + h / 2, 180] : [cx, r.top - 16 - h / 2, 0];
    P.style.transform = `translate(${Math.max(h / 2, Math.min(W - h / 2, x)) - w / 2}px,${Math.max(w / 2, Math.min(H - w / 2, y)) - h / 2}px) rotate(${a}deg)`;
  }
  off() { super.off(); document.body.classList.remove('sp13'); }
};
const R9 = (R, c, O) => R.fly(c.x + (O.x - c.x) * .42, c.z + (O.y - c.z) * .42, Math.max(92, hyp(O.x - c.x, O.y - c.z) * 1.05), .55, Math.atan2(c.x - O.x, c.z - O.y));
})(window);
