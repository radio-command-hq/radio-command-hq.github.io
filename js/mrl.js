// 11.12 적 방사포(122mm, BM-11 방식: 30연장, 약 15초 동안 30발). text/mrl.js와 함께 up110.js 뒤, main.js 앞에 읽는다
// 부르는 법: sim.rocketStrike({ x, z, r, n, warn, dur, from: [x, z], cap, quiet }) - x, z만 있으면 된다. 이미 떨어지는 중이면 null
// 저절로 쏘게 하려면 G.MRL.auto[작전 이름] = { from, by, ... }. 끄려면 null
(function (G) {
const S = G.Sim.prototype, M = G.M, X = G.MRT, hyp = Math.hypot, clamp = M.clamp, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), pick = L => L[Math.random() * L.length | 0], W = '방사포탄';
const D = G.MRL = {
  n: 30, r: 60, r2: 74, warn: 12, dur: 14, // 발 수, 퍼지는 반지름, 바깥 고리, 경고부터 첫 발까지, 첫 발부터 끝 발까지(초)
  br: 8.3, bs: 1.75, // 한 발: 살상 넓이가 K9 한 발(18.5m)의 20%
  cap: { normal: .22, hard: .3 }, // 한 번에 쓰러지는 아군은 이 비율까지
  auto: { pass: null, city: null, dike: null, port: null } // 7단계는 뭉쳐 있을 때, 10단계는 큰 반격 직전. 다리와 갈매포는 새 작전이 직접 부른다
};
const dirOf = z => { const l = hyp(z.from[0] - z.x, z.from[1] - z.z) || 1; return [(z.from[0] - z.x) / l, (z.from[1] - z.z) / l]; };
// ---------- 발사 ----------
S.rocketStrike = function (o = {}) {
  const t = this.t; if (this.over || this.rz && t < this.rz.end) return null; const x = clamp(o.x ?? M.MW / 2, 6, M.MW - 6), z = clamp(o.z ?? M.MD / 2, 6, M.MD - 6), r = o.r || D.r, n = o.n || D.n, warn = o.warn ?? D.warn, dur = o.dur ?? D.dur, hit = t + warn, P = [], a0 = rnd(6.283);
  for (let i = 0; i < n; i++) { const a = a0 + i * 2.39996 + rnd(-.5, .5), out = i % 11 === 10, q = out ? r * rnd(1, 1.2) : r * Math.sqrt((i * 7 % n + rnd()) / n) * .97; P.push({ x: clamp(x + Math.sin(a) * q, 3, M.MW - 3), z: clamp(z + Math.cos(a) * q, 3, M.MD - 3) }); }
  P.sort(() => Math.random() - .5); P.forEach((p, i) => p.t = hit + (i ? i / (n - 1) * dur + rnd(-.22, .22) : 0)); P.sort((a, b) => a.t - b.t);
  const ok = this.men.filter(m => !m.side && m.state === 'ok').length, Z = this.rz = { x, z, r, r2: o.r2 || r * D.r2 / D.r, t0: t, fire: t, hit, end: hit + dur + 1.2, P, i: 0, from: o.from || [x + Math.sin(M.hdg) * 900, z + Math.cos(M.hdg) * 900], cap: o.cap ?? Math.max(3, Math.round(ok * (D.cap[this.diff] || D.cap.normal))), hurt: 0, sq: {} };
  this.rzN = (this.rzN || 0) + 1; this.mrBy ||= { side: 1, name: '적 방사포', kills: 0, xp: 0, saved: 0, rank: 5, log: [], s: { name: '적 방사포', side: 1, men: [], id: 'mrl' }, x, z, aim: 1, nerve: 1, w: { g: 'mrl', n: '122mm 방사포' } };
  this.rec(null, X.name, X.rec.t0); this.fx.push({ k: 'mrl0', x, z, n, dur, from: Z.from });
  if (!o.quiet) { const L = X.hq0; this.voice = this.voice.filter(v => v.then); this.fx.push({ k: 'cut' }); this.voiceT = 0; this.sqT = 0; this.hq(this.rzN === 1 ? L[0] : L[1 + (Math.random() * (L.length - 1) | 0)]); }
  return Z;
};
// ---------- 매 순간: 떨어뜨리고, 병사를 움직이고, 끝나면 되돌린다 ----------
S.rzIn = function (m, k = 6) { const Z = this.rz; return Z && hyp(m.x - Z.x, m.z - Z.z) < Z.r + k; };
S.rzTick = function () {
  const Z = this.rz, t = this.t; if (!Z || Z.done) return;
  while (Z.i < Z.P.length) { const p = Z.P[Z.i]; if (t < p.t) break; Z.i++; this.bw = W; this.blast(p.x, p.z, D.br, this.mrBy, D.bs); this.bw = ''; }
  for (let i = Z.i; i < Z.P.length && Z.P[i].t < t + G.MRL.lead; i++) if (!Z.P[i].air) { Z.P[i].air = 1; this.fx.push({ k: 'mrin', x: Z.P[i].x, z: Z.P[i].z, from: Z.from, hit: Z.P[i].t }); }
  if (t > (Z.nx || 0)) { Z.nx = t + .35; for (const s of this.squads) if (!s.side) this.rzSquad(s, Z); }
  if (t > Z.end || this.over) { Z.done = 1; Z.end = Math.min(Z.end, t); this.rzEnd(Z); }
};
S.rzEnd = function (Z) {
  for (const s of this.squads) { if (s.side) continue; let n = 0; for (const m of s.men) if (m.rz9 === Z) { n++; m.rz9 = null; if (m.why === X.act.run) m.goal = m.path = null; m.hold = 0; } if (n && !this.over) { s.path = null; const q = Z.sq[s.id]; if (!s.step && !s.steps.length) { if (q?.o === 'out') { const c = this.mid(s); s.ax = c.x; s.az = c.z; } this.post(s, s.ax, s.az, 10); } } }
  if (this.over) return; this.rec(null, X.name, X.rec.t1(Z.hurt)); this.hq(pick(X.hq1)); const near = this.squads.filter(s => Z.sq[s.id]?.in && this.ok(s).length); const bad = near.find(s => s.men.some(m => m.rzH === Z)), s = bad || near[0]; if (s) this.later(3.5, () => this.say(s, [bad ? 'mrhit' : 'mrok'], 2));
};
// ---------- 엄폐할 곳: 참호, 건물 안, 담과 바위 뒤 순서로 좋다 ----------
const safeAt = (W0, x, z) => { const k = M.ci(x, z), b = M.bld[k]; return M.trenchG[k] ? 1 : b >= 0 && !M.buildings[b].down && M.buildings[b].st !== 'ruin' ? 1 : 0; };
S.rzSpot = function (m, R, Z) {
  let best = null, bs = safeAt(this, m.x, m.z) ? 9 : .6; const T = Math.max(0, Z.hit - this.t) + 4, test = (x, z, v) => { const d = hyp(x - m.x, z - m.z); if (d > R || d * 1.35 / 4 > T || !M.walk[M.ci(x, z)]) return; v -= d * .07; for (const o of m.s.men) if (o !== m && o.state === 'ok') { const g = o.goal || o, q = hyp(g.x - x, g.z - z); if (q < 1.8) v -= (1.8 - q) * 1.5; } if (v > bs) { bs = v; best = [x, z]; } };
  if (bs > 8) return null; for (let j = -R; j <= R; j += 2) for (let i = -R; i <= R; i += 2) { const x = m.x + i, z = m.z + j; if (x < 2 || z < 2 || x > M.MW - 2 || z > M.MD - 2) continue; const k = M.ci(x, z); if (M.trenchG[k]) test(x, z, 3.4 + rnd(.4)); else if (M.cov && M.cov[k] > .45) test(x, z, 1.7 + rnd(.5)); }
  M.buildings.forEach((b, i) => { if (b.down || b.st === 'ruin' || !b.doors.length || this.edge(b, m.x, m.z) > R || this.foesIn(i, 0).length) return; const p = this.inner(i, null, m); if (p) test(p[0], p[1], 3.8); }); return best;
};
S.rzGo = function (m, x, z, Z) { const w = M.nearWalk(clamp(x, 4, M.MW - 4), clamp(z, 4, M.MD - 4)); m.hold = 0; m.goal = m.path = null; this.go(m, w[0], w[1], 2, X.act.run); m.hold = Z.end; };
const free9 = m => m.state === 'ok' && !m.panic && !m.lock && !m.cl && !m.task && !m.cb && !m.fl;
S.rzFoe = function (m) { for (const [e, d] of m.vis) if (d < 40 && e.state === 'ok') return true; return false; };
S.rzSquad = function (s, Z) {
  const t = this.t, q = Z.sq[s.id] ||= { o: null, t: 0, d: 2 + (1 - clamp(s.skill, 0, 1)) * 2.5 + rnd(1.5) }, L = this.ok(s).filter(m => m.rz9 === Z || this.rzIn(m)); if (!L.length || q.x) return; if (!q.in) { q.in = 1; } if (!q.o && t < Z.t0 + q.d || q.o && t < q.t) return;
  if (!q.said && t >= (Z.shT ||= Z.t0 + 3.4)) { /* 대대의 경고가 끝난 뒤 분대마다 차례로 외친다 */ q.said = 1; Z.shT = t + 1.7; const m = this.leader(s); if (m) this.shout(m, pick(X.sh.warn), 1); if (!q.o) this.rec(s, '자체 판단', X.rec.self); } if (q.o && !q.sh2) { q.sh2 = 1; const m = L[L.length > 1 ? 1 : 0]; if (X.sh[q.o]) this.shout(m, pick(X.sh[q.o]), 1); } if (t > Z.hit + 4 && !(t < (Z.fall || 0))) { Z.fall = t + 6; const m = L.find(m => m.st === 2); if (m) this.shout(m, X.sh.fall[0], .8); }
  const gun = s.id === 'mt' || s.hv, c = this.mid(s); L.forEach((m, i) => { if (!free9(m) || this.rzFoe(m)) { if (m.rz9 === Z && this.rzFoe(m)) { m.rz9 = null; m.hold = 0; } return; } if (m.rz9 === Z && m.rzO === q.o) return; const fresh = m.rz9 !== Z; m.rz9 = Z; m.rzO = q.o; if (fresh && !q.o) { m.goal = m.path = null; m.hold = Z.end; }
    if (gun && q.o !== 'out') return; const left = Z.hit - t;
    if (q.o === 'out') { const dx = m.x - Z.x, dz = m.z - Z.z, d = hyp(dx, dz) || 1, far = Z.r + 9 - d; if (far <= 0) return; if (far * 1.2 / 4.2 < left + 9) return this.rzGo(m, Z.x + dx / d * (Z.r + 9), Z.z + dz / d * (Z.r + 9), Z); }
    if (q.o === 'spr') { const a = Math.atan2(m.x - c.x, m.z - c.z) + rnd(-.3, .3) + (hyp(m.x - c.x, m.z - c.z) < 1 ? i * 2.4 : 0), R = rnd(11, 19), x = c.x + Math.sin(a) * R, z = c.z + Math.cos(a) * R; if (left > 1 && (!safeAt(this, m.x, m.z) || L.some(o => o !== m && hyp(o.x - m.x, o.z - m.z) < 2.2))) this.rzGo(m, x, z, Z); return; }
    if (left < -2 && !q.o) return; if (!q.o && Math.random() < .3 + (1 - clamp(s.skill, 0, 1)) * .25) return; const p = this.rzSpot(m, q.o ? 28 : 13, Z); if (p) this.rzGo(m, p[0], p[1], Z); });
};
const think0 = S.think; S.think = function (m) {
  const Z = this.rz; if (!Z || Z.done || m.rz9 !== Z || !free9(m) || this.rzFoe(m)) return think0.call(this, m); this.mood(m); m.tgt = null; if (m.anim && this.t - m.animT > 1.1) m.anim = null;
  if (m.goal) { m.st = 0; m.act = X.act.run; if (this.t > Z.hit + 3 && !safeAt(this, m.goal.x, m.goal.z) && m.rzO !== 'out') m.goal = m.path = null; return; } const k = safeAt(this, m.x, m.z); m.st = this.t > Z.hit - 2.5 || !k ? 2 : 1; if (M.wet[M.ci(m.x, m.z)] || m.up) m.st = Math.min(m.st, 1); m.act = k ? X.act.in : X.act.pr;
};
const step0 = S.step; S.step = function (dt) { step0.call(this, dt); this.rzTick(); if (!((this.rzA = (this.rzA || 0) - dt) > 0)) { this.rzA = 1; this.rzAuto(); } };
// 새 명령을 따로 받은 분대는 그 명령을 따른다
const asg0 = S.assign; S.assign = function (s, st, app, force) { const Z = this.rz; if (Z && !Z.done && !s.side && Z.sq[s.id] && st?.[0] && !['holdfire', 'firefree'].includes(st[0].act)) { Z.sq[s.id].x = 1; for (const m of s.men) if (m.rz9 === Z) { m.rz9 = null; m.hold = 0; if (m.why === X.act.run) m.goal = m.path = null; } } return asg0.call(this, s, st, app, force); };
// ---------- 피해 ----------
const hurt0 = S.hurt; S.hurt = function (e, by, blast, sure) {
  if (this.bw !== W || by !== this.mrBy) return hurt0.call(this, e, by, blast, sure); const Z = this.rz, was = e.state; if (!e.side && was !== 'ok') return; // 쓰러진 병사를 다시 때리지 않는다
  if (!e.side && Z.hurt >= Z.cap) { e.sup = Math.min(1, e.sup + .35); e.shock = this.t + 2; return; } hurt0.call(this, e, by, blast, sure); if (!e.side) { if (e.hb) e.hb.w = X.cause; if (e.state !== 'ok' && !(this.over)) { Z.hurt++; e.rzH = Z; } }
};
// ---------- 명령: 엄폐, 산개, 빠져나와 ----------
const OUT = /빠져|벗어나|물러|후퇴|나와|떠나|튀어|피해(?!를|가)/, SPR = /흩어|산개|퍼져|퍼지|뭉치지|떨어져/, COV = /엄폐|은폐|숨어|숨으|숨겨|엎드|대피|참호|건물\s*(?:로|안|속)|포격\s*대비|고개\s*숙|머리\s*숙/, NO = /(?:엄폐|산개|후퇴|엎드리|숨)하?지\s*(?:마|말)/;
const send0 = S.send; S.send = function (text, via, H9) {
  const Z = this.rz; if (Z && !Z.done && !this.over && this.t < Z.end - 1) { const c = G.canon(text), o = NO.test(c) ? 0 : SPR.test(c) ? 'spr' : COV.test(c) ? 'cov' : OUT.test(c) ? 'out' : 0; if (o && !(this.prop && /^\s*(?:후퇴|물러|계속|재정비)/.test(c)) && !/드론|K9|박격포\s*(?:사격|발사)|표적/.test(c) && !(G.placesOf?.(c, this) || []).some(p => !p.rel && p.name && !/참호|건물/.test(p.name))) {
    const A = this.squads.filter(s => !s.side && s.id !== 'hq' && this.ok(s).length), N = A.filter(s => c.includes(s.name) || s.kn && c.includes(s.kn)), L = (N.length ? N : A).filter(s => this.ok(s).some(m => m.rz9 === Z || this.rzIn(m)));
    if (L.length) { this.lastText = text; this.log('CO', '중대장', text); this.fx.push({ k: 'radio' }); this.stats.orders++; this.voice = this.voice.filter(v => v.hq && this.t - v.t < 1); L.sort((a, b) => this.ok(b).length - this.ok(a).length).forEach((s, i) => { Object.assign(Z.sq[s.id] ||= { d: 0 }, { o, t: this.t + .35 + i * .15, x: 0, sh2: 0 }); if (s.step?.act === 'retreat') s.step = null; this.rec(s, '적용', X.rec[o]); if (i < 2) this.say(s, ['mr' + o], 3); }); Z.ord = (Z.ord || 0) + 1; return; } } }
  return send0.call(this, text, via, H9);
};
// ---------- 저절로 쏘는 때: 아군이 한곳에 오래 뭉쳐 있거나, 큰 반격이 시작되기 직전 ----------
S.rzBest = function () { const L = this.men.filter(m => !m.side && !m.pl && m.state === 'ok' && !m.up); let b = null; for (const m of L) { const N = L.filter(o => hyp(o.x - m.x, o.z - m.z) < 28); if (!b || N.length > b.n) b = { n: N.length, x: N.reduce((a, o) => a + o.x, 0) / N.length, z: N.reduce((a, o) => a + o.z, 0) / N.length }; } if (b) { b.of = L.length; b.foe = this.men.filter(e => e.side && e.state === 'ok' && hyp(e.x - b.x, e.z - b.z) < D.r * .8).length; } return b; };
S.rzAuto = function () {
  const A = G.SO9 ? null : D.auto[M.op], t = this.t; if (!A || this.over || this.learn || this.safe || M.isC) return; const max = A.max ?? (this.diff === 'hard' ? 2 : 1); if ((this.rzN || 0) >= max || this.rz && t < this.rz.end + (A.gap || 150) || this.zone && t < this.zone.end + 5) return;
  if (A.ph) { if (this.ms?.ph !== A.ph) return; this.rzP ??= t; if (t < this.rzP + (this.rzN ? 170 : 9)) return; const b = this.rzBest(); if (b && b.n >= 4 && (b.foe < 3 || t > this.rzP + 40 && b.foe < 6)) this.rocketStrike(b); return; }
  if (t < A.from) return; if (t < (this.rzQ || 0)) return; this.rzQ = t + 4; const b = this.rzBest(); if (!b || b.n < 4) return; const p = this.rzL; if (!p || hyp(p.x - b.x, p.z - b.z) > 12) this.rzL = { x: b.x, z: b.z, t }; const still = t - this.rzL.t, big = b.n >= Math.max(7, b.of * .42); if (b.foe < 3 && (big && still > 22 || t > (this.rzN ? A.by + 200 : A.by) && b.n >= 5)) this.rocketStrike(b);
};
// ---------- 화면: K9 표시와 같은 모양, 붉은색 ----------
const RED = '#ff3b2a', FF = '"IBM Plex Sans KR","Malgun Gothic",sans-serif'; let scn = null, Z3 = null;
{ const c0 = G.clayDraw; G.clayDraw = (sim, scene) => { scn = scene; return c0(sim, scene); }; }
const live = sim => sim.rz && sim.t < sim.rz.end ? sim.rz : null, box = () => { let e = box.e; if (!e) { const st = document.createElement('style'); st.textContent = `#labels .art.mrl{color:${RED}}#mrab{order:-1;justify-self:center;font-size:calc(26px*var(--fs,1));font-weight:800;color:#fff;background:rgba(150,20,10,.94);padding:10px 28px;pointer-events:none;white-space:nowrap}`; document.head.append(st); e = box.e = document.createElement('div'); e.id = 'mrab'; e.className = 'hide'; } const q = document.getElementById('fails'); if (e.parentNode !== q) q.prepend(e); return e; };
const lab0 = G.msLab; G.msLab = (label, rig, sim) => {
  lab0?.(label, rig, sim); const Z = live(sim), t = sim.t; if (scn && (Z || Z3)) { if (!Z3 || Z3.scene !== scn) { Z3 = new G.Zone3(scn); Z3.mat.fragmentShader = Z3.mat.fragmentShader.replace(/vec3\(2\.7,2\.05,\.06\)/, 'vec3(2.9,.16,.08)'); } Z3.update({ zone: Z, t }, rig.d); }
  const B = box(), L = Z ? Math.ceil(Z.hit - t) : 0, on = Z && !sim.over && t < Z.hit + 3; B.classList.toggle('hide', !on); if (on) { const s = L > 0 ? X.ban(L) : X.ban1; if (B.textContent !== s) B.textContent = s; }
  if (Z) { const a = rig.yaw || 0, x = clamp(Z.x + Math.sin(a) * Z.r2, 1, M.MW - 1), z = clamp(Z.z + Math.cos(a) * Z.r2, 1, M.MD - 1); label('art mrl', `<b>${X.name}</b><i>${L > 0 ? `${X.left} 0:${String(L).padStart(2, '0')}` : X.now}</i>`, x, M.h(x, z) + 1.5, z); }
};
G.zoneR = (g, P, k, z, t, u) => {
  const [x, y] = P(z.x, z.z), r = z.r * k, r2 = z.r2 * k, L = z.hit - t, bl = L > 0 && L < 2.4 && Math.sin(t * 24) < 0 ? .3 : 1, o = P(z.x + 1, z.z), rot = Math.atan2(o[1] - y, o[0] - x), [a, b] = dirOf(z), p = P(z.x + a * (z.r2 + 3), z.z + b * (z.r2 + 3)), q = P(z.x + a * (z.r2 + 30), z.z + b * (z.r2 + 30)), arc = (R, s, e) => { g.beginPath(); g.arc(x, y, R, s, e); g.stroke(); };
  g.save(); g.lineCap = 'butt'; g.setLineDash([]); g.fillStyle = 'rgba(255,50,35,.16)'; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); for (const [c, w] of [['rgba(20,4,4,.8)', 7.5], [RED, 4.5]]) { g.globalAlpha = bl * (L <= 0 ? .7 : 1); g.strokeStyle = c; g.lineWidth = w; arc(r, 0, 6.2832); g.save(); g.globalAlpha *= .4; arc(r2, 0, 6.2832); g.restore(); if (L > 0) arc(r2, -1.571 + rot, -1.571 + rot + 6.2832 * clamp(L / (z.hit - z.t0), 0, 1)); g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); }
  g.globalAlpha = 1; g.font = `800 ${16 * u}px ${FF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeStyle = 'rgba(20,4,4,.9)'; const s = L > 0 ? X.map(Math.ceil(L)) : X.map1, ty = Math.max(12 * u, y - r2 - 9 * u); g.strokeText(s, x, ty); g.fillStyle = '#ff6a5a'; g.fillText(s, x, ty); g.restore();
};
if (G.CMap) { const c0 = G.CMap.prototype.circles; G.CMap.prototype.circles = function (g, P, k, u, thin) { const Z = live(this.u.sim); if (Z) G.zoneR(g, P, k, Z, this.u.sim.t, thin ? 1.5 : u); return c0.call(this, g, P, k, u, thin); }; }
// ---------- 효과: 멀리서 줄지어 솟는 로켓과, 떨어지기 직전의 짧은 궤적 ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
if (G.FX) { const e0 = G.FX.prototype.event; G.FX.prototype.event = function (e, cam) {
  if (e.k === 'mrl0') { const [a, b] = dirOf({ x: e.x, z: e.z, from: e.from }), h = M.h(clamp(e.x, 0, M.MW), clamp(e.z, 0, M.MD)); for (let i = 0; i < e.n; i++) { const o = rnd(-26, 26), x = e.x + a * 380 - b * o, z = e.z + b * 380 + a * o, d = V(-a * .75 + rnd(-.03, .03), .66, -b * .75 + rnd(-.03, .03)).normalize(); this.trs.push({ a: V(x, h + 4, z), d, L: 230, t: -(i * .32 + rnd(.12)), w: 3, c: [9, 4.2, 1.2], sp: 150, tl: 26, big: 1, col: [1, .55, .16] }); } return; }
  if (e.k === 'mrin') { const [a, b] = dirOf(e), w = [a * 82 + rnd(-5, 5), 70, b * 82 + rnd(-5, 5)], L = hyp(...w); this.trs.push({ a: V(e.x + w[0], M.h(e.x, e.z) + w[1], e.z + w[2]), d: V(-w[0], -w[1], -w[2]).normalize(), L, t: -1.1 + L / 300, w: 3, c: [9, 5, 2.2], tl: 13, big: 1, col: [1, .62, .3] }); return; }
  return e0.call(this, e, cam);
}; }
// ---------- 소리: 멀리서 이어지는 발사음과 날아오는 소리. 있는 CC0 녹음과 만들어 낸 소리만 쓴다 ----------
if (G.Sound) { const e0 = G.Sound.prototype.event; G.Sound.prototype.event = function (e, cam, right) {
  if (e.k !== 'mrl0' && e.k !== 'mrin') return e0.call(this, e, cam, right); if (!this.c) return; const q = e.k === 'mrl0', dx = (q ? e.from[0] : e.x) - cam.position.x, dz = (q ? e.from[1] : e.z) - cam.position.z, d = hyp(dx, dz, cam.position.y), pan = clamp((dx * right.x + dz * right.z) / d * 1.1, -.9, .9);
  if (q) { for (let i = 0; i < e.n; i++) setTimeout(() => { if (!this.c) return; const v = rnd(.7, 1); this.burst(.2 * v, rnd(700, 950), 170, 1.5, pan + rnd(-.1, .1), 'bandpass'); if (i % 2 === 0) this.tone(.12 * v, 62, 30, .8, pan); if (i % 3 === 0) this.play('how', .22 * v, pan, rnd(.62, .75), 420); }, 500 + i * 330 + rnd(120)); return; }
  const v = Math.min(1, 34 / (d + 8)); this.play(Math.random() < .5 ? 'inc' : 'whi', Math.min(.9, v * 1.3 + .1), pan, rnd(1.15, 1.4), Math.min(d, 90)); this.burst(Math.min(.35, v * .5 + .05), 2600, 500, .9, pan, 'bandpass');
}; }
// ---------- 음성 낱말과 녹음 ----------
{ const l0 = G.lexicon, A = [['전원 엄폐', '전원엄폐해', '전원엄폐하라', '모두엄폐', '다엄폐해', '다숨어', '모두숨어', '다엎드려', '모두엎드려', '전원엎드려'], ['흩어져', '다흩어져', '모두흩어져', '전원산개', '모두산개', '다산개해', '흩어저'], ['거기서 빠져나와', '빠져나와', '거기서나와', '거기서벗어나', '다빠져나와', '모두빠져나와', '전원빠져나와', '거기서빠져']].map(L => ({ cls: 'A', id: L[0], say: L.map(s => s.replace(/\s/g, '')) })), own = new Set(A.flatMap(w => w.say));
  if (l0) G.lexicon = sim => { const Q = l0(sim), Z = sim?.rz; if (!Z || Z.done) return Q; return { ...Q, words: [...A, ...Q.words.map(w => w.cls === 'A' && w.say.some(s => own.has(s)) ? { ...w, say: w.say.filter(s => !own.has(s)) } : w).filter(w => w.say.length)] }; }; }
if (G.Voice) { const c0 = G.Voice.prototype.clip; G.Voice.prototype.clip = async function (k, t) {
  this.X12m ??= fetch('voice/index12z.json').then(r => r.ok ? r.json() : {}).catch(() => ({})); const q = (await this.X12m)[k]?.[t]; if (!q) return c0.call(this, k, t); const id = '~' + k + t; if (this.B.has(id)) return this.B.get(id);
  const b = await ((this.P12m ||= {})[k] ??= fetch(`voice/z-${k}.webm`).then(r => r.arrayBuffer()).catch(() => null)); if (!b) return null; const a = this.space(await this.c.decodeAudioData(b.slice(q[0], q[0] + q[1])).catch(() => null), t, k.length > 2); this.B.set(id, a); return a;
}; }
})(window);
