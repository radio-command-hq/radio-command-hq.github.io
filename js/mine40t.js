// 12.1 지뢰: 방어하거나 기다리는 분대가 적이 올 길목에 스스로 설치하고, 설치한 자리에 이름표를 보인다 (이름 끝 40t)
(function (G) {
const S = G.Sim.prototype, M = G.M, hyp = Math.hypot, P4 = s => !s.side && /^p[1-4]$/.test(s.id), WAIT = ['defend', 'halt', 'ambush', 'cover'], DEF = ['defend', 'ambush'];
const C = G.MINE40T = { calm: 12, def: 4, cl: 10, idle: 15, near: 55, start: 25, keep: 42, reach: 100, log: 0 };
const NM = { cl: '크레모아', fl: '조명지뢰', at: '대전차지뢰' }, kindOf = s => s.cl0 ? 'cl' : s.fl0 ? 'fl' : s.tm0 ? 'at' : null, left = (s, k) => s[k === 'at' ? 'tm' : k] || 0;
const foes = sim => sim.view.enemies.filter(e => !e.gone);
// ---------- 적이 올 길 ----------
// 알고 있는 적, 마지막으로 총알이 온 쪽, 아직 못 잡은 목표, 전장의 앞쪽 차례로 본다. 숨은 적의 실제 자리는 쓰지 않는다
const from = (sim, s, c) => {
  const e = foes(sim).filter(e => hyp(e.x - c.x, e.y - c.z) < 220).sort((a, b) => hyp(a.x - c.x, a.y - c.z) - hyp(b.x - c.x, b.y - c.z))[0]; if (e) return [e.x, e.y]; const R = sim.ctr; if (R && sim.t - R.t < 240 && hyp(R.x - c.x, R.z - c.z) > 30) return [R.x, R.z]; /* 대대본부가 알린 역습 방향 */ let a = null, O = sim.T.objective;
  if (s.thr && hyp(s.thr.x - c.x, s.thr.z - c.z) > 12) a = Math.atan2(s.thr.x - c.x, s.thr.z - c.z); else if (!sim.df && !sim.ms?.cm && !(sim.holdT > 0) && hyp(O.x - c.x, O.y - c.z) > 60) return [O.x, O.y]; else a = M.hdg;
  for (let r = 110; r > 30; r -= 12) { const x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r; if (x > 5 && z > 5 && x < M.MW - 5 && z < M.MD - 5) return [x, z]; } return null;
};
S.route40t = function (s) {
  const c = this.mid(s), o = s.rt40t; if (o && this.t - o.t < 15 && hyp(o.x - c.x, o.z - c.z) < 5) return o; const q = s.rt40t = { t: this.t, x: c.x, z: c.z, P: null }, f = from(this, s, c); if (!f || hyp(f[0] - c.x, f[1] - c.z) < 14) return q;
  const L = M.path(f[0], f[1], c.x, c.z); if (!L?.length) return q; const P = [[f[0], f[1]], ...L], e = P[P.length - 1]; if (hyp(e[0] - c.x, e[1] - c.z) > 9) return q; q.P = P; return q;
};
// 길을 분대 쪽에서 거슬러 r m 떨어진 자리와 그곳에서 적 쪽을 보는 방향
const at = (q, r) => { if (!q.P) return null; for (let i = q.P.length - 1; i > 0; i--) { const a = q.P[i], b = q.P[i - 1], D = hyp(b[0] - a[0], b[1] - a[1]); for (let t = 0; t <= D; t += 1) { const k = D ? t / D : 0, x = a[0] + (b[0] - a[0]) * k, z = a[1] + (b[1] - a[1]) * k; if (hyp(x - q.x, z - q.z) >= r) return { x, z, dir: Math.atan2(b[0] - a[0], b[1] - a[1]) }; } } return null; };
const dir0 = S.clayDir; S.clayDir = function (s) { if (P4(s) && !this.df) { const q = this.route40t(s), p = at(q, 17); if (p) return Math.atan2(p.x - q.x, p.z - q.z); } return dir0.call(this, s); };
const bad = (x, z) => { const i = M.ci(x, z); return x < 6 || z < 6 || x > M.MW - 6 || z > M.MD - 6 || !M.walk[i] || M.wet[i] || M.bld[i] >= 0 || M.trenchG[i] || !!M.deckAt?.(x, z) || !!G.in40t?.(x, z); };
const safe = (sim, p) => !foes(sim).some(e => hyp(e.x - p.x, e.y - p.z) < 32);
// ---------- 적이 들어오는 길 ----------
// 역습이 들어올 수 있는 입구를 모두 본다. 그중 어디로 올지는 미리 알지 못하고, 대대본부가 방향을 알리면 그쪽을 더 친다
const OPN = G.SO9 ? '' : M.op, CITY = M.N9?.SP?.counter || [];
const GATE = () => { const O = [G.sim.T.objective.x, G.sim.T.objective.y], N = M.N9?.rein?.P; return { dike: [[[7, 116], [140, 128], O], [[8, 78], [130, 96], O], [[8, 212], [128, 196], O], [[8, 150], [138, 160], O], [[8, 100], [136, 112], O]],
  port: [[[6, 146], [150, 139], [226, 180], [262, 194], O], [[207, 6], [214, 62], [244, 138], [276, 178], O], [[394, 106], [344, 118], [318, 152], [300, 182], O]], city: CITY.map(r => [...r, O]),
  town: [[[4, 214], O], [[4, 118], O], [[214, 296], O]], field: [[[395, 143], O], [[395, 62], O], [[352, 295], O]], mount: [[[190, 4], O], [[326, 4], O], [[44, 6], O]], junc: [[[326, 4], O], [[394, 40], O], [[200, 5], O]] }[OPN] || (N ? N.map(p => [p, O]) : []); };
const PORT = OPN === 'port';
// 적 차량이 역습에 실제로 쓰는 길이 있는 작전에서만 대전차지뢰를 스스로 묻는다: [들어오는 곳, 처음 멈추는 곳]
const CAR = { dike: [[[8, 114], [122, 131]]], port: [[[6, 146], [150, 139]], [[207, 6], [214, 62]], [[394, 106], [344, 118]]], mine: [[[394, 194], [346, 150]], [[326, 294], [346, 212]]], city: CITY.map(r => [r[0], r[1]]) }[OPN] || [];
const step3 = P => { const L = []; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], D = hyp(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(D / 3)); for (let k = 0; k < n; k++) L.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } L.push(P[P.length - 1]); return L; };
const walk = W => { let P = [W[0]]; for (let i = 1; i < W.length; i++) { const a = W[i - 1], b = W[i], q = M.path(a[0], a[1], b[0], b[1]); P.push(...(q?.length ? q : [b])); } return step3(P); };
const gates = (sim, all) => { const C = sim.gt40t ||= { W: GATE(), L: [] }; do { if (C.L.length < C.W.length) C.L.push(walk(C.W[C.L.length])); } while (all && C.L.length < C.W.length); return C.L; }; // 한 번에 하나씩 미리 찾아 둔다
const HOLD0 = ['dike', 'port'].includes(OPN);
S.routes40t = function (s) {
  const c = this.mid(s), O = this.T.objective; if (!foes(this).some(e => hyp(e.x - c.x, e.y - c.z) < 90) && (HOLD0 || hyp(O.x - c.x, O.y - c.z) < 70)) { const L = gates(this, 1), R = this.ctr && this.t - this.ctr.t < 240 ? this.ctr : null; if (L.length) { const Z = L.map(P => ({ P, w: R && hyp(P[0][0] - R.x, P[0][1] - R.z) < 90 ? 3 : 1 })); if (hyp(O.x - c.x, O.y - c.z) > 20) { /* 목표를 지나 분대 쪽으로 오는 길 */ let e = s.ex40t; if (!e || hyp(e.x - c.x, e.z - c.z) > 5) e = s.ex40t = { x: c.x, z: c.z, P: walk([[O.x, O.y], [c.x, c.z]]) }; Z.push({ P: e.P, w: 1.5 }); } return Z; } }
  const o = s.fan40t; if (o && this.t - o.t < 20 && hyp(o.x - c.x, o.z - c.z) < 5) return o.L; const f = from(this, s, c), L = []; if (f) { const a = Math.atan2(f[0] - c.x, f[1] - c.z), D = hyp(f[0] - c.x, f[1] - c.z); for (const k of [0, .5, -.5]) { const x = c.x + Math.sin(a + k) * D, z = c.z + Math.cos(a + k) * D; if (x < 5 || z < 5 || x > M.MW - 5 || z > M.MD - 5) continue; L.push({ P: walk([[x, z], [c.x, c.z]]), w: k ? .6 : 1.4 }); } } s.fan40t = { t: this.t, x: c.x, z: c.z, L }; return L;
};
// 적이 지날 자리가 부채꼴 안에 많이 들고, 가리는 것이 없고, 아군이 앞에 없는 자리를 고른다
const ys = (x, z, X, Z) => { const l = M.los(x, M.h(x, z) + .5, z, X, M.h(X, Z) + 1, Z); return l >= 0 && l <= 1.4; };
const wrp = a => Math.atan2(Math.sin(a), Math.cos(a));
// 길은 분대와 가장 가까워지는 곳까지만 본다. 그 뒤는 분대를 이미 지나친 자리다
const upto = (P, c) => { let b = 0, d = 1e9; P.forEach((p, i) => { const e = hyp(p[0] - c.x, p[1] - c.z); if (e < d - .5) { d = e; b = i; } }); return P.slice(0, b + 2); };
// 분대를 본 적은 길을 벗어나 분대로 곧장 온다: 40m 밖에서 분대 쪽으로 꺾은 선
const turn = (P, c) => { const a = P.findLast(p => hyp(p[0] - c.x, p[1] - c.z) > 40); return a ? step3([a, [c.x, c.z]]) : []; };
S.pick40t = function (s, n) {
  const c = this.mid(s), R = this.routes40t(s).flatMap(r => { const P = upto(r.P, c); return [{ P, w: r.w }, { P: turn(P, c), w: r.w * 1.5 }]; }).concat({ P: step3([[c.x + Math.sin(M.hdg) * 40, c.z + Math.cos(M.hdg) * 40], [c.x, c.z]]), w: 1.5 }), /* 전장의 앞쪽 */ F = this.men.filter(m => !m.side && (m.state === 'ok' || m.state === 'down') && hyp(m.x - c.x, m.z - c.z) < 75), Q = []; for (const r of R) for (const p of r.P) { const d = hyp(p[0] - c.x, p[1] - c.z); if (d > 6 && d < 44) { const o = Q.find(q => hyp(q.x - p[0], q.z - p[1]) < 2); if (o) o.w += r.w * .6; else Q.push({ x: p[0], z: p[1], d, w: r.w }); } } if (!Q.length) return [];
  for (const q of this.clays) for (const p of Q) { const d = hyp(p.x - q.x, p.z - q.z); if (d < 20 && Math.abs(wrp(Math.atan2(p.x - q.x, p.z - q.z) - q.dir)) < .6) p.w *= .3; } const L = [];
  const C = []; for (let x = -24; x <= 24; x += 4) for (let z = -24; z <= 24; z += 4) { const r = hyp(x, z), X = c.x + x, Z = c.z + z; if (r < 7 || r > 25 || bad(X, Z) || !safe(this, { x: X, z: Z }) || F.some(m => hyp(m.x - X, m.z - Z) < 5.5)) continue; let g = 0; for (const p of Q) { const d = hyp(p.x - X, p.z - Z); if (d > 3 && d < 18) g += p.w; } if (g > 1) C.push({ x: X, z: Z, g, r }); } C.sort((a, b) => b.g - a.g); C.length = Math.min(C.length, 26);
  for (const q of C) q.V = Q.filter(p => { const d = hyp(p.x - q.x, p.z - q.z); return d > 3 && d < 19 && ys(q.x, q.z, p.x, p.z); });
  while (L.length < n) { let b = null, bs = 1.5; for (const q of C) { if (L.some(o => hyp(o.x - q.x, o.z - q.z) < 5)) continue; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; let v = -q.r * .03; for (const p of q.V) if (Math.abs(wrp(Math.atan2(p.x - q.x, p.z - q.z) - a)) < .5) v += p.w; if (v <= bs) continue; if (F.some(m => { const d = hyp(m.x - q.x, m.z - q.z); return d < 30 && Math.abs(wrp(Math.atan2(m.x - q.x, m.z - q.z) - a)) < .8; })) continue; bs = v; b = { x: q.x, z: q.z, dir: a, a40t: 1, V: q.V }; } } if (!b) break; for (const p of b.V) if (Math.abs(wrp(Math.atan2(p.x - b.x, p.z - b.z) - b.dir)) < .6) p.w *= .3; delete b.V; L.push(b); }
  return L;
};
const cs0 = S.claySpots; S.claySpots = function (s, n) { return s.au40t ? this.pick40t(s, n) : cs0.call(this, s, n); };
// 조명지뢰: 들어오는 길마다 분대에서 22~32m 앞에 하나씩, 철선이 길을 가로지르게
const fs0 = S.flareSpots; S.flareSpots = function (s, n) {
  if (!s.au40t) return fs0.call(this, s, n); if (!DEF.includes(s.step?.act) && !HOLD0) n = Math.min(n, Math.max(0, Math.ceil(s.fl0 / 2) - this.mines.filter(q => q.s === s && q.k === 'fl').length)); if (n < 1) return []; const c = this.mid(s), L = [], K = [];
  for (const r of this.routes40t(s)) { let b = null; for (let i = 1; i < r.P.length; i++) { const p = r.P[i], d = hyp(p[0] - c.x, p[1] - c.z); if (d < 20 || d > 36 || bad(p[0], p[1])) continue; const v = -Math.abs(d - 26); if (!b || v > b.v) { const a = r.P[i - 1], e = r.P[i + 1] || p; b = { v, x: p[0], z: p[1], dir: Math.atan2(a[0] - e[0], a[1] - e[1]), w: r.w }; } } if (b) K.push(b); }
  K.sort((a, b) => b.w - a.w || b.v - a.v); for (const q of K) { if (L.length >= n) break; if (!safe(this, q) || this.mines.concat(L).some(o => hyp(o.x - q.x, o.z - q.z) < 9)) continue; L.push({ x: q.x, z: q.z, dir: q.dir, a40t: 1 }); } if (L.length < n) for (const q of fs0.call(this, s, n)) { if (L.length >= n) break; if (safe(this, q) && !L.some(o => hyp(o.x - q.x, o.z - q.z) < 9)) L.push({ ...q, a40t: 1 }); } return L;
};
// 대전차지뢰: 적 차량이 처음 멈추는 곳의 조금 앞, 차가 지나는 선 위에 나란히. 걸어서 다녀올 수 있는 길만 고른다
const CP = [], cars = one => { while (CP.length < CAR.length) { const [a, b] = CAR[CP.length], P = M.drive(a[0], a[1], b[0], b[1]); CP.push(P.length > 2 ? step3(P) : null); if (one) break; } }; const as0 = S.atSpots; S.atSpots = function (s, n) {
  if (!s.au40t) return as0.call(this, s, n); if (!CAR.length) return []; const c = this.mid(s); cars(); let b = null, bs = -1e9;
  for (const P of CP) { if (!P || this.mines.some(o => o.k === 'at' && P.some(p => hyp(o.x - p[0], o.z - p[1]) < 4))) continue; /* 이미 막은 길 */ const e = P[P.length - 1]; for (let i = 2; i < P.length - 2; i++) { const [x, z] = P[i], g = hyp(x - e[0], z - e[1]), d = hyp(x - c.x, z - c.z); if (g < 10 || g > 46 || d < 14 || d > (HOLD0 ? C.reach + 50 : C.reach) || this.df && d / 4 + 8 > this.df.restT + 5 || bad(x, z) || !safe(this, { x, z }) || this.mines.some(o => o.k === 'at' && hyp(o.x - x, o.z - z) < 9)) continue; const v = -d - Math.abs(g - 12) * 2.5; if (v > bs) { bs = v; b = { x, z, dir: Math.atan2(P[i + 1][0] - P[i - 1][0], P[i + 1][1] - P[i - 1][1]) }; } } }
  if (b) n = Math.min(n, this.ok(s).filter(m => !m.task && !m.panic && !m.lead && !m.mg && hyp(m.x - b.x, m.z - b.z) < C.reach + 60).length); /* 멀리 떨어져 있는 병사는 보내지 않는다 */
  return b && n > 0 ? (n > 1 ? [-1.9, 1.9, -5.7, 5.7].slice(0, n) : [0]).map(k => ({ x: b.x + Math.cos(b.dir) * k, z: b.z - Math.sin(b.dir) * k, dir: b.dir, a40t: 1, far40t: 1 })).filter(q => !bad(q.x, q.z)) : [];
};
// ---------- 스스로 설치 ----------
// 길목에 묻으러 나간 병사는 분대가 드론을 띄우거나 그 자리를 지키라는 명령을 받아도 마저 묻고 돌아온다. 이동, 공격, 후퇴 명령에는 바로 멈춘다
const KEEP = ['defend', 'halt', 'drecon', 'dstrike', 'cover', 'suppress'], asg0 = S.assign; S.assign = function (s, st, app, force) {
  const L = P4(s) && st.length && st.every(q => KEEP.includes(q.act)) ? s.men.filter(m => m.task?.k === 'clay' && m.task.q?.a40t).map(m => [m, m.task, m.anim]) : [], r = asg0.call(this, s, st, app, force);
  for (const [m, k, a] of L) if (m.state === 'ok' && !m.panic && !m.task) { m.task = k; m.anim = a; if (!k.st) { m.goal = m.path = null; k.tr = Math.max(0, (k.tr || 0) - 1); } } return r;
};
S.auto40t = function () {
  if (this.over || this.won17 || this.learn || M.isC) return; const t = this.t; if (t < 40 && this.squads.some(s => P4(s) && kindOf(s))) { if (!this.gt40t || this.gt40t.L.length < this.gt40t.W.length) gates(this); else if (CP.length < CAR.length) cars(1); } /* 시작할 때 1초에 길 하나씩 미리 찾는다 */
  for (const s of this.squads) {
    if (!P4(s)) continue; const k = kindOf(s); if (!k) continue; const l = this.ok(s); if (!l.length) continue; const c = this.mid(s); s.p40t ||= { x: c.x, z: c.z }; if (hyp(c.x - s.p40t.x, c.z - s.p40t.z) > C.start) s.p40t.mv = 1; const act = s.step?.act;
    // 자리를 떠나면 스스로 설치한 크레모아는 거두어 간다
    if (k === 'cl' && t - s.contactT > 6) { const A = this.clays.filter(q => q.a40t && q.s === s); if (A.length && (act && !WAIT.includes(act) || hyp(A[0].x - c.x, A[0].z - c.z) > C.keep) && !foes(this).some(e => t - e.lt < 20 && A.some(q => hyp(e.x - q.x, e.y - q.z) < 40))) { this.clays = this.clays.filter(q => !A.includes(q)); s.cl += A.length; this.rec(s, '자체 판단', `크레모아 ${A.length}개 회수`); } }
    const def = DEF.includes(act) || !!s.def9 || HOLD0, far = k === 'at', go = far && !!this.df && (s.step?.act === 'move' && s.steps[0]?.act === 'defend' || !act || act === 'defend' || act === 'attack' && !s.steps.length), /* 다리 재정비 때는 방어할 자리로 옮기는 중에도 둘을 보내 묻고 오게 한다 */ ready = left(s, k) > 0 && !(far && !CAR.length) && !(this.df && !(far ? ['rest'] : ['rest', 'wave']).includes(this.df.ph)) && l.length > 2 && (go || (!act || WAIT.includes(act)) && !s.steps.length) && !s.clW && !s.mnW && !s.rdy && !s.ride && !s.bd && !(s.rout > t) && s.roe !== 'avoid' && (s.p40t.mv || DEF.includes(act) || !!s.def9 || PORT) && (go || l.filter(m => m.goal).length <= (this.df ? 2 : 1)) && (go ? l.filter(m => !m.task && !m.panic).length > 3 : !l.some(m => m.task || m.panic)) && t - s.contactT > (this.df ? 5 : C.calm) && !this.men.some(m => m.s === s && m.state === 'down' && !m.stable) && !foes(this).some(e => t - e.lt < (this.df ? 12 : 60) && hyp(e.x - c.x, e.y - c.z) < C.near);
    if (!ready) { s.w40t = null; continue; } s.w40t ??= t; if (t - s.w40t < (def ? C.def : k === 'cl' ? C.cl : C.idle)) continue;
    if (s.f40t && hyp(s.f40t.x - c.x, s.f40t.z - c.z) < 12 && s.f40t.n >= 6) continue; s.w40t = null; s.au40t = 1; const n = k === 'cl' ? this.clayLay(s) : this.mineLay(s, k); s.au40t = 0;
    s.f40t = s.f40t && hyp(s.f40t.x - c.x, s.f40t.z - c.z) < 12 ? { ...s.f40t, n: s.f40t.n + (n ? 2 : 1) } : { x: c.x, z: c.z, n: n ? 2 : 1 }; if (n) { C.log++; this.rec(s, '자체 판단', `적이 올 만한 길목에 ${NM[k]} 설치하러 감`); }
  }
};
const arm0 = S.armorTick; S.armorTick = function (dt) { arm0.call(this, dt); if (this.t >= (this.au9_40t || 0)) { this.au9_40t = this.t + 1; this.auto40t(); } };
// ---------- 이름표 ----------
const all = sim => [...(sim.clays || []).filter(q => !q.x9).map(q => ['cl', q]), ...(sim.mines || []).map(q => [q.k, q])];
const group = (sim, r) => { const L = []; for (const [k, q] of all(sim)) { const g = L.find(g => g.k === k && hyp(g.x - q.x, g.z - q.z) < r); if (g) { g.x = (g.x * g.n + q.x) / (g.n + 1); g.z = (g.z * g.n + q.z) / (g.n + 1); g.n++; } else L.push({ k, x: q.x, z: q.z, n: 1 }); } return L; };
const txt = g => NM[g.k] + (g.n > 1 ? ' ' + g.n : '');
{ const c = document.createElement('style'); c.textContent = '#labels .mn40t{font-size:11px;font-weight:600;color:#d5dcb9;opacity:.9;background:rgba(18,22,14,.5);padding:0 5px;border-radius:2px;text-shadow:0 1px 2px #000}#labels .dg40t{font-size:12px;font-weight:700;color:#bfe3ee;background:rgba(14,20,24,.72);border-bottom:2px solid #7fb9cb;padding:0 7px 1px;text-shadow:none}'; document.head.append(c); }
// 크레모아가 터지는 쪽: 땅에 옅은 부채꼴
let W = [], mat = null, lin = null; const R0 = .7, R1 = 7, HA = .6, NA = 10;
const wedge = (T, sc, q) => { mat ||= new T.MeshBasicMaterial({ color: 0xd8cf98, transparent: true, opacity: .09, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); lin ||= new T.LineBasicMaterial({ color: 0xe6deb0, transparent: true, opacity: .34, depthWrite: false });
  const P = [], I = [], put = (r, a) => { const x = q.x + Math.sin(a) * r, z = q.z + Math.cos(a) * r; P.push(x, M.h(x, z) + .07, z); }, Rs = [R0, 2.3, 3.9, 5.5, R1]; for (const r of Rs) for (let i = 0; i <= NA; i++) put(r, q.dir - HA + 2 * HA * i / NA); for (let j = 0; j < Rs.length - 1; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + NA + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); const E = [], v = (j, i) => { const k = (j * (NA + 1) + i) * 3; E.push(P[k], P[k + 1] + .02, P[k + 2]); }; for (let j = 0; j < Rs.length; j++) v(j, 0); for (let i = 1; i <= NA; i++) v(Rs.length - 1, i); for (let j = Rs.length - 2; j >= 0; j--) v(j, NA); const h = new T.BufferGeometry(); h.setAttribute('position', new T.Float32BufferAttribute(E, 3)); const o = new T.Group(); o.add(new T.Mesh(g, mat), new T.Line(h, lin)); o.renderOrder = 2; sc.add(o); return o; };
const cd0 = G.clayDraw; G.clayDraw = (sim, scene) => { cd0(sim, scene); const L = sim.over ? [] : sim.clays || []; if (!L.length && !W.length) return; const T = G.THREE || THREE; W = W.filter(w => { if (L.includes(w.q)) return true; scene.remove(w.o); w.o.children.forEach(c => c.geometry.dispose()); return false; }); for (const q of L) if (!W.some(w => w.q === q)) W.push({ q, o: wedge(T, scene, q) }); };
// main.js가 부대, 적, 지명 이름표를 다 놓은 뒤에 부른다. 먼저 놓인 글을 피하고, 가까이 모인 것은 하나로 묶는다
G.lab40t = (label, rig, sim) => { if (sim.over) return; for (const g of group(sim, 8 + Math.max(0, rig.d - 50) * .12)) label('mn40t', txt(g), g.x, M.h(g.x, g.z) + .9, g.z, 1); G.gunLab40t?.(label, rig, sim); };
const mv0 = G.mapVeh; G.mapVeh = (g, sim, P, k) => {
  mv0?.(g, sim, P, k); if (sim.over || !all(sim).length) return; const mini = g.canvas?.id === 'map'; g.save(); g.lineJoin = 'round';
  for (const [n, q] of all(sim)) { const [x, y] = P(q.x, q.z), [a, b] = P(q.x + Math.sin(q.dir), q.z + Math.cos(q.dir)), d = Math.atan2(b - y, a - x); g.lineWidth = 1.2 * k; g.strokeStyle = '#10150c'; g.fillStyle = '#c9d39a';
    if (n === 'cl') { g.globalAlpha = .55; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 15 * k, d - HA, d + HA); g.closePath(); g.fill(); g.globalAlpha = 1; g.stroke(); } g.beginPath(); if (n === 'at') g.arc(x, y, 3.6 * k, 0, 7); else if (n === 'fl') { g.moveTo(x, y - 4.6 * k); g.lineTo(x + 4.2 * k, y + 3.2 * k); g.lineTo(x - 4.2 * k, y + 3.2 * k); g.closePath(); } else g.rect(x - 2.6 * k, y - 2.6 * k, 5.2 * k, 5.2 * k); g.fill(); g.stroke(); }
  if (!mini) { const B = [], u = Math.abs(P(1, 0)[0] - P(0, 0)[0]) + Math.abs(P(1, 0)[1] - P(0, 0)[1]) || 1; g.font = `600 ${10.5 * k}px "IBM Plex Sans KR",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const q of group(sim, 26 * k / u)) { const [x, y0] = P(q.x, q.z), s = txt(q), w = g.measureText(s).width + 6 * k, y = [13, -13, 26, -26].map(d => y0 + d * k).find(y => !B.some(b => Math.abs(b[0] - x) < (b[2] + w) / 2 && Math.abs(b[1] - y) < 13 * k)); if (y === undefined) continue; B.push([x, y, w]); g.lineWidth = 3 * k; g.strokeStyle = 'rgba(16,20,12,.85)'; g.strokeText(s, x, y); g.fillStyle = '#e4ebc6'; g.fillText(s, x, y); } } g.restore();
};
})(window);
