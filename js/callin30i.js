// 11.30: 오스카가 맵 가장자리에서 직접 들어오기, 후퇴와 사격 중지를 실제로 지키기, 특전사 헬기의 부드러운 비행
// spec-ally.js 뒤에 불러온다
(function (G) {
const S = G.Sim?.prototype, SP = G.Spec, M = G.M; if (!S?.specCall || !SP) return;
const V = SP.V, T = G.TX.xs, hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), near = (a, b) => hyp(a.x - b.x, a.z - b.z), sm = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
T.ktgo30i = '전차 두 대를 보낸다. 지정한 곳으로 바로 들어간다.'; T.pend30i = { kt: '도착하는 대로 실행하겠습니다.', sf: '강하하는 대로 실행하겠습니다.' };
// ---------- 무전 목소리 ----------
const LN = { pend30sf: T.pend30i.sf, pend30kt: T.pend30i.kt }, ln0 = G.line, hl0 = G.hasLine; G.hasLine = k => !!LN[k] || hl0(k); G.line = (key, k, a) => LN[key] || ln0(key, k, a);
// 차에 탄 승무원(ride)과 아직 도착하지 않은 부대(off)의 말은 글만 뜨고 소리가 버려졌다. 살아 있으면 소리도 나가게 한다
const alive = m => m && (m.state === 'ride' || m.state === 'off') ? Object.create(m, { state: { get: () => m.state === 'ride' || m.state === 'off' ? 'ok' : m.state } }) : m, sp0 = S.speak; S.speak = function () { for (const v of this.voice) if (v.m) v.m = alive(v.m); return sp0.call(this); };
S.say30i = function (s, key) { const m = s.men.find(m => m.lead) || s.men[0], L = LN[key]; if (!m || this.over) return; const P = [G.line('call', s.skill, s.name), L]; this.rec(s, '보고', L); this.log(s.id, s.name, P.join(' ')); this.fx.push({ k: 'said', s, m, text: L }); let i = 0; while (this.voice[i]?.hq) i++; this.voice.splice(i, 0, { s, m, parts: P, pri: 3, t: this.t + 5 }); /* 대대본부나 조종사의 말이 끝난 뒤에 나간다 */ };
// ---------- 오스카의 길 ----------
// 전차가 설 수 있는 자리: 건물, 물, 가장자리, 벽을 피한다
const free = (x, z, r = 4) => { for (let a = -r; a <= r; a += 2) for (let b = -r; b <= r; b += 2) { const X = x + a, Z = z + b; if (X < 2 || Z < 2 || X > M.MW - 2 || Z > M.MD - 2 || M.bld[M.ci(X, Z)] >= 0 || M.wet[M.ci(X, Z)] > 0) return false; const w = M.nearWalk(X, Z); if (hyp(w[0] - X, w[1] - Z) > 1.2) return false; } return true; };
const plen = (x, z, P) => { let d = 0; for (const p of P) { d += hyp(p[0] - x, p[1] - z); x = p[0]; z = p[1]; } return d; };
const route = (a, x, z) => { const P = M.drive(a[0], a[1], x, z); if (!P?.length) return null; const e = P[P.length - 1]; return hyp(e[0] - x, e[1] - z) < 9 ? P : null; };
// 들어올 가장자리: 전진기지에서 가장 가까운 곳. 45m 안쪽 차이면 도로를 고른다
S.edges30i = function () {
  const W = M.MW, D = M.MD, H = M.OP.hq, L = [], IN = (x, z) => x >= 0 && z >= 0 && x <= W && z <= D;
  for (const l of M.roads || []) for (let i = 1; i < l.length; i++) for (const [a, b] of [[l[i - 1], l[i]], [l[i], l[i - 1]]]) if (!IN(...a) && IN(...b)) { let lo = 0, hi = 1; for (let k = 0; k < 14; k++) { const u = (lo + hi) / 2; IN(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u) ? hi = u : lo = u; } const x = a[0] + (b[0] - a[0]) * hi, z = a[1] + (b[1] - a[1]) * hi, d = hyp(b[0] - a[0], b[1] - a[1]) || 1; L.push({ x, z, ux: (b[0] - a[0]) / d, uz: (b[1] - a[1]) / d, rd: 1 }); }
  for (let k = 8; k < W - 8; k += 6) L.push({ x: k, z: 0, ux: 0, uz: 1 }, { x: k, z: D, ux: 0, uz: -1 }); for (let k = 8; k < D - 8; k += 6) L.push({ x: 0, z: k, ux: 1, uz: 0 }, { x: W, z: k, ux: -1, uz: 0 });
  const foe = [...this.view.enemies.filter(e => !e.gone).map(e => [e.x, e.y]), ...this.men.filter(m => m.side && m.state === 'ok' && !m.s.dis).map(m => [m.x, m.z]), ...this.armor.filter(a => a.state === 'ok' && !a.dummy).map(a => [a.x, a.z])];
  for (const e of L) { const n = Math.abs(e.x) < 1 || Math.abs(e.x - W) < 1 ? [e.x < 1 ? 1 : -1, 0] : [0, e.z < 1 ? 1 : -1]; e.i = [clamp(e.x + e.ux * 7 , 6, W - 6), clamp(e.z + e.uz * 7, 6, D - 6)]; e.n = n; const r = foe.length ? Math.min(...foe.map(f => hyp(f[0] - e.i[0], f[1] - e.i[1]))) : 999; e.s = hyp(e.x - H[0], e.z - H[1]) - (e.rd ? 45 : 0) + (r < 90 ? (90 - r) * 4 : 0); }
  return L.sort((a, b) => a.s - b.s);
};
// 가장자리와 길을 함께 정한다
S.entry30i = function (x, z) { let n = 0; for (const e of this.edges30i()) { if (!free(...e.i, e.rd ? 2 : 4) || (this.trucks || []).some(q => hyp(q.x - e.i[0], q.z - e.i[1]) < 9)) continue; const P = route(e.i, x, z); if (P) return { e, P }; if (++n > 8) break; } return null; };
S.slots30i = function (x, z, r0, ok, g9 = 21) { const B = [], n = V.kt.n; for (let r = r0; r < 46 && B.length < n; r += 4) for (let a = 0; a < (r ? 16 : 1) && B.length < n; a++) { const X = x + Math.sin(a * .393) * r, Z = z + Math.cos(a * .393) * r; if (X > 6 && Z > 6 && X < M.MW - 6 && Z < M.MD - 6 && free(X, Z) && (!ok || ok([X, Z])) && !(this.trucks || []).some(q => hyp(q.x - X, q.z - Z) < 8.5) && !B.some(q => hyp(q[0] - X, q[1] - Z) < g9)) B.push([X, Z]); } return B.length < n && g9 > 8 ? this.slots30i(x, z, r0, ok, g9 - 3) : B; };
// 지도로 부를 때 이 자리까지 올 수 있는지. 못 오면 까닭을 돌려준다
S.bad30i = function (id, x, z, full) {
  if (!(x >= 3 && z >= 3 && x <= M.MW - 3 && z <= M.MD - 3)) return '작전 지역 밖입니다'; const c = M.ci(x, z); if (M.bld[c] >= 0) return '건물이 있습니다'; if (M.wet[c] > 0) return '물이 있습니다'; const w = M.nearWalk(x, z); if (hyp(w[0] - x, w[1] - z) > 2.5) return '설 수 없는 곳입니다';
  if (id === 'kt') { if (!free(x, z, 2)) return '전차가 서기에 좁습니다'; if (full) { const B = this.slots30i(x, z, 0); if (!B.length || hyp(B[0][0] - x, B[0][1] - z) > 14) return '전차가 서기에 좁습니다'; if (!this.entry30i(...B[0])) return '전차가 들어갈 길이 없습니다'; } } return '';
};
const call0 = S.specCall; S.specCall = function (s, p, rest, g, force) {
  if (!s.wait9) return call0.call(this, s, p, rest, g, force);
  if (s.coming) { // 오는 동안 받은 명령은 버리지 않고 도착한 뒤에 한다
    const st = rest?.length ? rest : p?.name ? [{ act: 'move', place: p }] : null; if (!st) return call0.call(this, s, p, rest, g, force); if (s.id === 'sf') { if (!this.heli || this.heli.st !== 'in' && this.heli.st !== 'hover') return call0.call(this, s, p, rest, g, force); this.heli.rest = st; } else s.pend30i = st; this.rec(s, '예약', '도착한 뒤 실행', g?.R); return this.say30i(s, 'pend30' + s.id); }
  if (s.id === 'sf' && !p && /전진\s*기지|본부/.test(g?.R?.text || '')) { const w = M.nearWalk(...M.hl(12, 0)); p = { name: '전진기지', x: w[0], y: w[1] }; }
  if (s.id !== 'kt') return call0.call(this, s, p, rest, g, force);
  const R = g?.R, at = p?.name && !(rest?.length) && p.t !== 'hq', bay = M.bay?.(0), C = at ? [p.x, p.y] : bay ? [bay.x ?? bay[0], bay.z ?? bay[1]] : M.hl(-22, 0); let B = this.slots30i(C[0], C[1], at ? 0 : 8), E = B.length && this.entry30i(...B[0]);
  if (!E && at) return this.fail(s, T.ktStuck, g); if (!E) return call0.call(this, s, p, rest, g, force);
  while (B.length < V.kt.n) B.push(B[0]); const e = E.e, de = b => hyp(b[0] - e.i[0], b[1] - e.i[1]); if (B.some(b => de(b) < 20)) { const A = this.slots30i(C[0], C[1], at ? 0 : 8, b => de(b) >= 20); if (A.length === V.kt.n) { const P = route(e.i, ...A[0]); if (P) { B = A; E.P = P; } } } if (B[1] !== B[0]) { const P = route(e.i, ...B[1]); if (!P) B[1] = B[0]; else if (plen(...e.i, P) > plen(...e.i, E.P) + 2) { B = [B[1], B[0]]; E.P = P; } } /* 먼저 온 전차가 안쪽에 선다 */
  s.coming = 1; s.pend30i = rest?.length ? rest : null; this.rec(s, '적용', '전차 출발', R); this.hq(at ? T.ktgo30i : T.hq.ktgo, { name: T.hqn, vo: 'hq' }); const L = plen(e.i[0], e.i[1], E.P) + 38; s.eta30i = this.t + 3 + L / (V.kt.v * .97) + 1;
  this.later(3, () => { for (let i = 0; i < V.kt.n; i++) { const d = 30 + i * 24, t = { k: 'kt', i, nm: `${i + 1}호차`, s, x: e.x - e.ux * d, z: e.z - e.uz * d, dir: Math.atan2(e.ux, e.uz), v: V.kt.v, hp: 1, st: 'in', shells: V.kt.shells, cd: 2, mc: 0, lk: 0, tk: Math.random(), hl: 3.7, hw: 1.8, men: s.men.slice(i * 3, i * 3 + 3), aps: 0, roll: 0, rec: 0, in30i: { e, p: B[i], go: E.P.slice() } }; t.tur = t.dir; this.tks.push(t); for (const m of t.men) { m.state = 'ride'; m.x = e.i[0]; m.z = e.i[1]; m.tkO = t; } } s.at30i = at ? p.name : ''; s.R30i = R; s.t30i = this.t; });
};
// 가장자리를 넘어올 때까지는 길을 따라 곧장 온다
S.in30i = function (dt) {
  const K = this.tks.filter(k => k.in30i); if (!K.length) return; const s = K[0].s;
  for (const k of K) { const q = k.in30i, e = q.e; if (k.st === 'in') { const o = this.tks.find(o => o !== k && o.st !== 'dead' && o.i < k.i && near(o, k) < 21.5), f = [k.x + e.ux * 6, k.z + e.uz * 6], man = this.men.some(m => !m.side && (m.state === 'ok' || m.state === 'down') && hyp(m.x - f[0], m.z - f[1]) < 3); if (man) for (const m of this.men) if (!m.side && m.state === 'ok' && hyp(m.x - f[0], m.z - f[1]) < 4) { const w = M.nearWalk(m.x + e.uz * 7, m.z - e.ux * 7); m.hold = 0; this.go(m, w[0], w[1], 2, '전차 비켜 줌'); } k.v += clamp((o || man ? 0 : V.kt.v) - k.v, -6 * dt, 2.5 * dt); k.x += e.ux * k.v * dt; k.z += e.uz * k.v * dt; k.roll += k.v * dt; for (const m of k.men) { m.x = clamp(k.x, 2, M.MW - 3); m.z = clamp(k.z, 2, M.MD - 3); m.dir = k.dir; m.act = '전차 운용'; } if ((k.x - e.i[0]) * e.ux + (k.z - e.i[1]) * e.uz >= 0) { k.st = 'ok'; k.stuck = 0; k.near = 4; k.to = { x: q.p[0], z: q.p[1] }; k.path = q.go; if (this.tks.some(o => o !== k && o.in30i && hyp(o.in30i.p[0] - q.p[0], o.in30i.p[1] - q.p[1]) < 1)) k.near = 4 + k.i * 21; else if (k.i) k.path = null; } } }
  if (K.some(k => k.st === 'in')) return;
  if (s.wait9) { s.wait9 = 0; s.coming = 0; s.bornT = this.t; const P = s.pend30i; s.pend30i = null; if (P) { for (const k of K) { k.in30i = null; k.to = null; k.path = null; } this.say(s, ['ktin'], 2); this.rec(s, '완료', '작전 지역 진입', s.R30i); return this.assign(s, P); } s.step = { act: 'enter30i', t0: this.t, name: s.at30i, x: K[0].in30i.p[0], z: K[0].in30i.p[1] }; }
};
const kb0 = S.ktBrain; S.ktBrain = function (s) {
  const q = s.step; if (q?.act !== 'enter30i') { for (const k of this.tks) k.in30i = null; return kb0.call(this, s); } const K = this.tkOk(); if (!K.length) return; const t = this.t;
  for (const k of K) { if (!k.to) continue; if (k.v > .6 && !(k.stuck > 1)) { k.idT = t; continue; } const w = t - (k.idT ??= t), o = K.some(o => o !== k && !o.to && near(o, k) < 16); if (w < 4) continue; /* 앞차가 먼저 섰거나 막혔으면 길을 다시 찾고, 그래도 안 되면 그 자리에 선다 */ if (o || (k.rt30i = (k.rt30i || 0) + 1) > 2) { k.to = null; k.path = null; } else { k.path = null; k.stuck = 0; k.idT = t; } }
  if (K.some(k => k.to) && t - q.t0 < 150) return; const c = this.mid(s); s.ax = c.x; s.az = c.z; s.step = null; for (const k of K) { k.in30i = null; k.to = null; k.path = null; } if (hyp(c.x - q.x, c.z - q.z) > 32) return this.fail(s, T.ktStuck); this.rec(s, '완료', `${Math.round(t - s.t30i)}초 걸려 도착`, s.R30i); this.say(s, ['ktin'], 2);
};
// 사격 중지를 받으면 주포와 기관총을 모두 멈춘다
const tk0 = S.tkTick; S.tkTick = function (dt) { for (const k of this.tks) if (k.s.roe === 'hold') { k.cd = Math.max(k.cd, .5); k.mc = Math.max(k.mc, .5); k.s.supp = null; } else if (k.s.ret30i && !k.s.step && k.a?.state !== 'ok' && !(this.t - (k.hitT ?? -99) < 8) && !(k.e?.state === 'ok' && near(k.e, k) < 50)) { /* 물러난 뒤에는 먼저 쏘지 않는다. 맞거나 가까이 오면 쏜다 */ k.mc = Math.max(k.mc, .4); k.cd = Math.max(k.cd, .4); k.s.supp = null; } const r = tk0.call(this, dt); this.in30i(dt); return r; };
// 곳을 말하지 않은 후퇴: 아는 적에게서 멀고 가려지며 전진기지 쪽인 자리로 물러난다
const as0 = S.assign; S.assign = function (s, st, ...a) { if (s.id === 'kt' && st?.length) s.ret30i = st.some(q => q.act === 'retreat' || q.bk30i); return as0.call(this, s, st, ...a); };
S.back30i = function (s, p) {
  if (p) return { act: 'retreat', x: p.x, z: p.y, name: p.name }; const c = this.mid(s), H = { x: M.OP.hq[0], z: M.OP.hq[1] }, F = this.view.enemies.filter(e => !e.gone && hyp(e.x - c.x, e.y - c.z) < 220).map(e => ({ x: e.x, z: e.y })); for (const k of this.tkOk()) for (const e of [k.a, k.e, k.lh]) if (e) F.push({ x: e.x, z: e.z }); const fd = w => F.length ? Math.min(...F.map(e => near(e, w))) : 0, d0 = fd(c), L = [];
  for (let r = 40; r <= 110; r += 14) for (let a = 0; a < 20; a++) { const x = c.x + Math.sin(a * .314) * r, z = c.z + Math.cos(a * .314) * r; if (x < 10 || z < 10 || x > M.MW - 10 || z > M.MD - 10 || !free(x, z, 2)) continue; const w = { x, z }, d = fd(w); let h = 0; for (const e of F.slice(0, 5)) if (M.los(x, M.h(x, z) + 2, z, e.x, M.h(e.x, e.z) + 1.4, e.z) < 0) h += 1 / Math.min(5, F.length); L.push({ x, z, v: Math.min(d - d0, 70) * 1.2 + h * 90 - near(w, H) * .9 - r * .25 - (F.length && d < d0 + 12 ? 60 : 0) }); }
  L.sort((a, b) => b.v - a.v); for (const w of L.slice(0, 4)) { const P = route([c.x, c.z], w.x, w.z); if (P && plen(c.x, c.z, P) < hyp(w.x - c.x, w.z - c.z) * 2) return { act: 'retreat', x: w.x, z: w.z, name: '' }; } const w = this.flatV(c.x + (H.x - c.x) * .5, c.z + (H.z - c.z) * .5); return { act: 'retreat', x: w[0], z: w[1], name: '' };
};
// ---------- 화면: 오는 중 카드와 맵 밖의 땅 높이 ----------
const card0 = G.specCard; if (card0) G.specCard = (s, sim) => s.id === 'kt' && (s.wait9 && s.coming || s.step?.act === 'enter30i') ? (n => n > 1 ? `진입 중, 약 ${n}초` : '진입 중')(Math.ceil((s.eta30i || 0) - sim.t)) : s.id === 'sf' && s.wait9 && s.coming && sim.heli?.st === 'hover' ? '강하 중' : card0(s, sim);
const tr0 = G.specTrait; if (tr0) G.specTrait = (s, sim) => s.wait9 && s.coming ? '' : tr0(s, sim);
const draw0 = G.specDraw; if (draw0) G.specDraw = function (sim, ...a) { if (!M.out30i || !(sim.tks || []).some(k => k.st === 'in')) return draw0.call(this, sim, ...a); const h = M.h; M.h = (x, z) => x < 0 || z < 0 || x > M.MW || z > M.MD ? M.out30i(x, z) : h(x, z); try { return draw0.call(this, sim, ...a); } finally { M.h = h; } };
// ---------- 헬기: 곡선을 따라 날고, 돌 때 기울고, 속도에 따라 기수를 숙이고 든다 ----------
const DS = .5, curve = (h, X, Z) => {
  const A = [[h.x, h.z], ...h.wp ? [[h.wp[0], h.wp[1]]] : [], [X, Z]], n = A.length, T = A.map((p, i) => { const a = A[Math.max(0, i - 1)], b = A[Math.min(n - 1, i + 1)], d = hyp(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; }); if (h.v > 6 && h.go30i) T[0] = [Math.sin(h.dir), Math.cos(h.dir)];
  const Q = [A[0]]; for (let i = 1; i < n; i++) { const a = A[i - 1], b = A[i], l = hyp(b[0] - a[0], b[1] - a[1]), u = T[i - 1], w = T[i]; for (let k = 1; k <= 120; k++) { const t = k / 120, t2 = t * t, t3 = t2 * t, f = [2 * t3 - 3 * t2 + 1, (t3 - 2 * t2 + t) * l, 3 * t2 - 2 * t3, (t3 - t2) * l]; Q.push([0, 1].map(j => f[0] * a[j] + f[1] * u[j] + f[2] * b[j] + f[3] * w[j])); } }
  // 같은 간격으로 다시 나눈다
  const P = [Q[0]]; let r = DS; for (let i = 1; i < Q.length; i++) { let a = Q[i - 1]; const b = Q[i]; for (let d; (d = hyp(b[0] - a[0], b[1] - a[1])) >= r;) { a = [a[0] + (b[0] - a[0]) * r / d, a[1] + (b[1] - a[1]) * r / d]; P.push(a); r = DS; } r -= hyp(b[0] - a[0], b[1] - a[1]); } if (P.length < 2) P.push([X, Z]); return P;
}, pos = (P, s) => { const i = clamp(s / DS | 0, 0, P.length - 2), f = clamp(s / DS - i, 0, 1); return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]; }, tan = (P, s, e = 9) => { const a = pos(P, s - e), b = pos(P, s + e); return Math.atan2(b[0] - a[0], b[1] - a[1]); };
S.fly30i = function (h, X, Z, v0, alt, dt) {
  const H = V.heli, out = h.st === 'out', gx = out ? h.x0 : h.tx, gz = out ? h.z0 : h.tz, key = `${h.st}${gx | 0},${gz | 0}`; let c = h.go30i; if (!c || c.key !== key) { const P = curve(h, gx, gz); c = h.go30i = { key, P, s: 0, L: (P.length - 1) * DS, a: 0, w: h.go30i?.w || 0, vy: h.go30i?.vy || 0 }; if (out) h.v = Math.min(h.v, h.v30i || 0); }
  h.wp = null; const D = Math.max(0, c.L - c.s), K = s => Math.abs(wrap(tan(c.P, s + 8) - tan(c.P, s - 8))) / 16; let want = H.v; for (let q = 0; q <= 60; q += 12) want = Math.min(want, Math.sqrt(6.5 / Math.max(.002, K(c.s + q)) + 2 * 3 * q)); if (!out) want = Math.min(want, Math.sqrt(2 * 2.3 * D) * .96, D * .36 + .5);
  const ad = clamp((want - h.v) * 1.4, -4.2, out ? 3.6 : 3); c.a += clamp(ad - c.a, -5 * dt, 4 * dt); h.v = Math.max(out ? 0 : .3, h.v + c.a * dt); c.s = Math.min(c.L, c.s + h.v * dt); const p = pos(c.P, c.s); h.x = p[0]; h.z = p[1]; if (out && D < 1) { h.x += Math.sin(h.dir) * h.v * dt; h.z += Math.cos(h.dir) * h.v * dt; }
  const q = wrap(tan(c.P, c.s + Math.min(6, h.v * .3)) - h.dir), ff = h.v * wrap(tan(c.P, c.s + 5) - tan(c.P, c.s - 5)) / 10, k = sm(.5, 5, h.v), wt = clamp(q * 1.3 + ff, -.75, .75) * k; c.w += clamp(wt - c.w, -.9 * dt, .9 * dt); h.dir = wrap(h.dir + c.w * dt);
  const bk = clamp(Math.atan(h.v * ff / 9.8) * .85 + c.w * .12, -.5, .5), pt = clamp(c.a * .055 + h.v * .003, -.2, .2); h.bank += (bk - h.bank) * Math.min(1, dt * 1.8); h.pit += (pt - h.pit) * Math.min(1, dt * 1.6);
  const cl = (x, z) => M.h(clamp(x, 1, M.MW - 1), clamp(z, 1, M.MD - 1)), al = out ? H.hov + (H.alt - H.hov) * sm(0, 90, c.s) : H.hov + (H.alt - H.hov) * sm(8, 120, D), f = pos(c.P, c.s + 25), f2 = pos(c.P, c.s + 50), g = al > H.hov + 12 ? Math.max(cl(h.x, h.z), cl(...f), cl(...f2)) : Math.max(cl(h.x, h.z), cl(...f)), vt = clamp((g + al - h.y) * .8, -6.5, 7); c.vy += clamp(vt - c.vy, -4.5 * dt, 5.5 * dt); h.y += c.vy * dt; const lo = cl(h.x, h.z) + 8; if (h.y < lo) { h.y = lo; c.vy = Math.max(0, c.vy); }
};
// 제자리 비행: 바람에 살짝 흔들린다
S.hov30i = function (h, dt) {
  const t = this.t, c = h.go30i ||= { a: 0, w: 0, vy: 0 }; if (c.hk !== h.tx + h.tz) { c.hk = h.tx + h.tz; c.ht = t; c.hx = h.x; c.hz = h.z; c.hy = M.h(clamp(h.tx, 1, M.MW - 1), clamp(h.tz, 1, M.MD - 1)) + V.heli.hov; c.vx = Math.sin(h.dir) * h.v; c.vz = Math.cos(h.dir) * h.v; }
  const u = t - c.ht, k = sm(0, 3, u), wx = c.hx + k * (Math.sin(u * .9) * .28 + Math.sin(u * .37) * .15), wz = c.hz + k * (Math.sin(u * .7 + .0) * .26 + Math.sin(u * .43) * .14), x0 = h.x, z0 = h.z; for (const [a, b, w] of [['x', 'vx', wx], ['z', 'vz', wz]]) { c[b] += ((w - h[a]) * 2.2 - c[b] * 2.6) * dt; h[a] += c[b] * dt; }
  h.v = h.v30i = hyp(h.x - x0, h.z - z0) / Math.max(dt, .001); const vt = clamp((c.hy + Math.sin(u * .8) * .2 * k - h.y) * .9, -3, 3); c.vy += clamp(vt - c.vy, -3 * dt, 3 * dt); h.y += c.vy * dt; c.w += (Math.sin(u * .5) * .012 * k - c.w) * Math.min(1, dt * 1.5); h.dir += c.w * dt; h.pit += ((.018 * Math.sin(u * .7 + 1) * k) - h.pit) * Math.min(1, dt * 1.3); h.bank += ((.022 * Math.sin(u * .9 + .6) * k) - h.bank) * Math.min(1, dt * 1.3); c.a = 0;
};
})(window);
