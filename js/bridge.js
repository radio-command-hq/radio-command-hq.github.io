// 대천교 확보: 폭파 전에 빼앗기(take), 재정비(rest), 역습 두 번(wave), 기갑 부대 도하(cross)
(function (G) {
const M = G.M; if (!M.isR) return;
const S = G.Sim.prototype, hyp = Math.hypot, { clamp, mix } = M, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), near = (a, b) => hyp(a.x - b.x, a.z - b.z), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), T = G.TX.df, H = G.HQ, PZ = Math.PI, inf = s => !s.side && /^p\d|^rc$/.test(s.id);
// ---------- 조절 값. [쉬움, 보통, 어려움] ----------
const B = G.BRV = {
  lose: 60, rest: 60, cap: 170,
  guard: [[4, 4, 4, 4], [5, 5, 5, 5], [5, 5, 6, 5]], gk: [.3, .47, .53], dem: [4, 4, 5], // 다리, 북쪽 제방, 남쪽 제방, 서쪽 둑의 인원과 기량
  calm: [120, 100, 90], hot: [55, 42, 34], prep: [70, 50, 40], idle: 240, // 폭약 하나를 다는 시간(조용할 때, 눈치챈 뒤), 폭파 준비, 다 달고도 눈치채지 못했을 때 기다리는 시간
  n: [[[6, 5], [6, 6]], [[7, 6, 6], [7, 7, 7]], [[7, 7, 6], [7, 7, 7, 6]]], k: [.25, .43, .52], ca: [.5, .5, .6], cars: [1, 2],
  ms: [1, 2, 2], rem: [[3], [4], [4, 3]], rk: [.28, .33, .38], // 미사일조 수, 숨은 잔당
  mcd: [9, 13], // 미사일조가 다시 쏘는 시간
  gap: 13, spd: 4.6, max: 2, // 차량 간격, 속도, 이만큼 부서지면 실패
};
G.HOLD9 = B.lose;
const D = s => ({ easy: 0, normal: 1, hard: 2 })[s.diff], BR = M.bridge, U = [Math.cos(BR.r), -Math.sin(BR.r)], at = (u, v = 0) => [BR.x + U[0] * u - U[1] * v, BR.z + U[1] * u + U[0] * v], O = { x: BR.x, z: BR.z }, pt = n => M.places.find(p => p.name === n), foes = s => s.men.filter(m => m.side && m.state === 'ok'), mine = s => s.men.filter(m => !m.side && m.state === 'ok'), inn = (l, x, z, r) => l.filter(m => hyp(m.x - x, m.z - z) < r).length;
const EDGE = [[7, 116], [8, 78], [8, 212], [8, 150], [8, 100]], STG = [[140, 128], [130, 96], [128, 196], [138, 160], [136, 112]], CARP = [[[122, 131], [106, 124], [60, 118]], [[132, 118], [112, 112], [50, 116]]];
pt('다리').alias.push('대천교', '대천 다리', '대천대교', '대천고'); // 명령에서 다리를 이름으로 불러도 알아듣는다
const HIDE = ['과수원', '비닐하우스', '축사', '서쪽 제방'];
const place = (sim, s) => { for (const m of s.men) { const w = M.nearWalk(m.x, m.z); m.x = w[0]; m.z = w[1]; m.goal = m.path = null; } };
const squad = (sim, n, k, x, z, r = 9) => { const s = sim.add('e' + sim.squads.length, 1, k, n, ...M.nearWalk(x, z)); s.step = { act: 'defend', x, z, r }; s.steps = []; place(sim, s); sim.post(s, x, z, r, true); for (const m of s.men) if (m.goal) { const w = M.nearWalk(m.goal.x, m.goal.z); m.x = w[0]; m.z = w[1]; m.goal = m.path = null; } return s; };
const fin = (sim, win, text, k) => { const l0 = H.lose; if (!win && k) H.lose = H[k]; try { sim.end(win, text); } finally { H.lose = l0; } };
// 다리 앞 도로를 막던 철제 장애물 가운데 셋은 치워 두어 차량이 지나간다
for (let i = M.hogs.length; i--;) { const h = M.hogs[i]; if (Math.abs(h.x - 209) > 4 || h.z < 147 || h.z > 155) continue; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const k = M.ci(h.x + a, h.z + b); M.block[k] = M.cov[k] = 0; } M.hogs.splice(i, 1); }
// ---------- 1단계 배치 ----------
const gear0 = S.gearUp; S.gearUp = function () {
  gear0.call(this); if (!this.df) return; const d = this.df, i = D(this), k = B.gk[i], g = B.guard[i], N = M.bank(122, 27), Z = M.bank(170, 27), W = at(-32); Object.assign(d, { ph: 'take', t0: 0, al: 0, al0: 0, know: 0, full: 0, pr: 0, hp: 1 });
  squad(this, g[0], k, ...at(6), 9); squad(this, g[1], k, N[0], N[1], 9); squad(this, g[2], k, Z[0], Z[1], 9); squad(this, g[3], k, W[0], W[1], 10);
  const s = squad(this, B.dem[i], k, O.x, O.z, 8); s.dem = 1; s.men.forEach((m, j) => { m.role = '폭파병'; const w = M.nearWalk(...at(-6 + j * 3, j % 2 ? 1.2 : -1.2)); m.x = w[0]; m.z = w[1]; }); d.ds = s;
  d.bm = [[-13, 1.7], [-5, -1.7], [4, 1.7], [12, -1.7]].map(([u, v]) => { const p = at(u, v), w = M.nearWalk(...p); return { x: p[0], z: p[1], wx: w[0], wz: w[1], p: 0, set: 0, cut: 0 }; }); this.edN = 0;
};
const left = d => d.bm.filter(b => b.p > 0 && !b.cut);
const DEM = (sim, dt) => {
  const d = sim.df, t = sim.t, s = d.ds, i = D(sim), E = foes(sim); if (d.ph !== 'take') return;
  // 적이 총소리를 듣거나 아군과 싸우기 시작하면 눈치챈다
  if (!d.al) { d.al0 = clamp(d.al0 + (sim.squads.some(q => q.side && t - q.contactT < 1.5 && sim.ok(q).length) ? dt : -dt * .3), 0, 9); if (d.al0 > 3.5) { d.al = t; sim.hq(H.bralarm); } }
  const L = s.men.filter(m => m.state === 'ok'); if (!d.know && L.some(m => m.seen)) { const m = L.find(m => m.seen), q = sim.squads.filter(q => inf(q) && sim.ok(q).length).sort((a, b) => near(sim.mid(a), m) - near(sim.mid(b), m))[0]; if (q) { d.know = t; sim.say(q, ['brsee'], 3); sim.rec(q, '보고', '적 폭파조 확인. 다리에 폭약을 설치하고 있음'); } }
  if (!L.length) { if (!d.dk) { d.dk = t; const q = sim.squads.filter(q => inf(q) && sim.ok(q).length).sort((a, b) => near(sim.mid(a), O) - near(sim.mid(b), O))[0]; if (q) sim.later(1.5, () => !sim.over && sim.say(q, ['brkill'], 2)); sim.rec(null, '결과', '적 폭파조 제압'); } return; }
  const b = d.bm.find(b => !b.set);
  if (b) { // 한 명이 폭약을 달고 나머지는 지킨다
    let m = d.wk; if (!m || m.state !== 'ok' || m.panic || m.sup > .75) { if (m) { m.anim = null; m.hold = 0; } m = d.wk = L.filter(m => !m.panic && m.sup < .55).sort((a, c) => hyp(a.x - b.wx, a.z - b.wz) - hyp(c.x - b.wx, c.z - b.wz))[0]; } if (!m) return;
    if (hyp(m.x - b.wx, m.z - b.wz) > 2.4) { m.hold = 0; if (!m.goal || hyp(m.goal.x - b.wx, m.goal.z - b.wz) > 2) { m.goal = null; sim.go(m, b.wx, b.wz, d.al ? 2 : 1.4, '폭약 설치하러 가는 중'); } }
    else { m.goal = m.path = null; m.hold = t + 1; m.st = 1; m.anim = 'loot'; m.animT = t; m.tgt = null; m.face = Math.atan2(b.x - m.x, b.z - m.z); m.act = '폭약 설치 중'; b.p += dt / (d.al ? B.hot : B.calm)[i]; if (b.p >= 1) { b.set = 1; m.anim = null; m.hold = 0; if (d.know && d.bm.filter(b => b.set).length === 3) sim.hq(H.brhurry); } } return;
  }
  // 다 달면 서쪽 끝으로 물러나 폭파를 준비한다. 남은 병사가 있는 동안만 폭파할 수 있다
  if (!d.full) { d.full = t; const w = at(-27); s.steps = []; s.step = { act: 'defend', x: w[0], z: w[1], r: 7 }; for (const m of L) { m.hold = 0; const p = M.nearWalk(w[0] + rnd(-4, 4), w[1] + rnd(-4, 4)); sim.go(m, p[0], p[1], 2, '폭파 위치로'); } }
  if (d.al || t - d.full > B.idle) { if (!d.pr) sim.hq(H.brlast); if (L.some(m => !m.panic && m.sup < .8)) d.pr += dt; if (d.pr > B.prep[i]) blow(sim, T.boom, 'brboom', L[0]); }
};
const blow = (sim, text, k, by) => { if (sim.over) return; [-13, -4, 5, 13].forEach((u, j) => { const p = at(u); sim.later(j * .22, () => { sim.fx.push({ k: 'boom', x: p[0], z: p[1], s: 2.6, by }); }); }); sim.bw = '다리 폭파'; for (const m of sim.men) if (m.state === 'ok' && hyp(m.x - O.x, m.z - O.z) < 21 && M.deckAt?.(m.x, m.z)) sim.hurt(m, by || m); sim.bw = ''; sim.df.gone = sim.t; fin(sim, false, text, k); };
// 해체: 다리에 적이 없으면 가까운 분대가 스스로, 또는 명령을 받고 폭약을 뗀다
const CUT = (sim, dt) => {
  const d = sim.df, t = sim.t; if (d.ph !== 'take' || d.ds.men.some(m => m.state === 'ok') && inn(foes(sim), O.x, O.z, 24)) { if (d.c) { d.c.m.anim = null; d.c.m.hold = 0; d.c = null; } return; } const b = left(d).sort((a, c) => c.p - a.p)[0]; if (!b) return; if (inn(foes(sim), b.x, b.z, 16)) return;
  let c = d.c; if (!c || c.m.state !== 'ok' || c.m.panic) { const F = mine(sim).filter(m => inf(m.s) && !m.task && !m.panic && !m.mg && !(m.noC > t) && m.sup < .4 && hyp(m.x - b.x, m.z - b.z) < 34).sort((a, q) => hyp(a.x - b.x, a.z - b.z) - hyp(q.x - b.x, q.z - b.z)); if (!F[0]) return; c = d.c = { m: F.find(m => !m.lead) || F[0], q: 0, t }; }
  const m = c.m; if (hyp(m.x - b.wx, m.z - b.wz) > 2.4) { if (t - c.t > 25) { m.noC = t + 60; d.c = null; return; } /* 길이 막혀 못 가는 병사 대신 다른 병사를 보낸다 */ m.hold = 0; if (!m.goal || hyp(m.goal.x - b.wx, m.goal.z - b.wz) > 2) { m.goal = null; sim.go(m, b.wx, b.wz, 2, '폭약 해체하러 가는 중'); } return; }
  m.goal = m.path = null; m.hold = t + 1; m.st = 1; m.anim = 'loot'; m.animT = t; m.face = Math.atan2(b.x - m.x, b.z - m.z); m.act = '폭약 해체 중'; c.q += dt; if (c.q < 5) return; c.q = 0; b.cut = 1; b.set = 1; if (!left(d).length) { m.anim = null; m.hold = 0; d.c = null; sim.say(m.s, ['brcut'], 2); sim.rec(m.s, '완료', '다리의 폭약을 모두 해체'); }
};
// ---------- 2단계 역습 ----------
S.dfReady = function () { const d = this.df; if (!d || this.over || d.ph !== 'rest') return false; this.dfWave(); return true; };
S.dfWave = function () {
  const d = this.df, i = d.w++, D3 = D(this), N = B.n[D3][i], K = [0, 1, 2, 3, 4].sort(() => Math.random() - .5), S9 = []; Object.assign(d, { ph: 'wave', wT: this.t, loseT: 0, heldT: 0, held: 0, broke: 0 }); this.hq(H['brw' + (i + 1)]);
  N.forEach((n, j) => { const e = EDGE[K[j]], g = STG[K[j]], p = M.nearWalk(e[0], e[1]), s = this.add('r' + this.squads.length, 1, B.k[D3], n, p[0], p[1]); s.rf = 1; s.wv = d.w; s.sent = true; s.caT = this.t; for (const m of s.men) { const w = M.nearWalk(m.x, m.z); m.x = w[0]; m.z = w[1]; m.i = this.men.indexOf(m); m.dir = PZ / 2; } s.steps = [{ act: 'attack', x: g[0], z: g[1], fast: 1 }, { act: 'attack', x: O.x + rnd(-4, 8), z: O.z + rnd(-5, 5), fast: 1 }, { act: 'defend', x: O.x, z: O.z, r: 15 }]; if (n > 5 && j % 2) { const m = s.men[n - 1]; m.rpg = 1; m.role = '발사관 사수'; m.rpT = 0; } S9.push(s); });
  d.n0 = S9.reduce((a, s) => a + s.men.length, 0); this.edN = i; const F = M.hdg + PZ;
  for (let c = 0; c < B.cars[i]; c++) { const p = this.carFit(8 + c * 2, c ? 100 : 114, F), P = CARP[c].map(q => this.carFit(q[0], q[1], F)).filter(Boolean); if (!p || !P.length) continue; const a = this.addArmor(p[0], p[1], F); a.P = P.length < 2 ? [P[0], P[0]] : P; a.pi = 1; a.aim *= B.ca[D3]; a.dir0 = F; a.mvT = this.t + 12 + c * 14; a.home = p; }
  const c = S9.map(s => this.mid(s)), q = [c.reduce((a, b) => a + b.x, 0) / c.length, c.reduce((a, b) => a + b.z, 0) / c.length]; this.ctrGo(S9, q, ['서']);
};
// 물러나는 적: 서쪽으로 달아나고, 장갑차도 물러난다
S.dfFlee = function () {
  const d = this.df; d.broke = this.t; for (const s of this.squads) if (s.side && this.ok(s).length && !s.hid9) { const c = this.mid(s), w = M.nearWalk(7, clamp(c.z, 20, 280)); s.steps = [{ act: 'move', x: w[0], z: w[1], fast: 1 }]; s.step = null; s.path = null; s.gar = null; s.roe = 'free'; s.flee = this.t; for (const m of s.men) { m.hold = 0; m.ctr = 0; } }
  for (const a of this.armor) if (a.state === 'ok' && a.home) { a.P = [a.home, a.home]; a.pi = 1; a.mvT = 0; a.path = null; a.turn = 0; a.flee = this.t; }
};
S.dfGone = function () {
  const t = this.t; for (const s of this.squads) if (s.flee) for (const m of s.men) if (m.state === 'ok' && (m.x < 16 || t - s.flee > 45 && !m.seen || t - s.flee > 75)) { m.state = 'off'; m.seen = m.known = false; m.goal = m.path = m.tgt = null; m.ctr = 0; }
  for (const a of this.armor) if (a.flee && a.state === 'ok' && (a.x < 18 || t - a.flee > 45 && !a.seen || t - a.flee > 90)) { if (a.on9) this.armorPut(a, false); a.state = 'gone'; a.seen = a.known = false; a.path = null; const v = this.view.enemies.find(e => e.ar === a); if (v) { v.gone = true; v.goneT = -99; } }
};
S.dfRest = function () { const d = this.df; d.ph = 'rest'; d.restT = B.rest; this.ctr = null; d.rk = 0; };
S.dfCommand = function () {
  const d = this.df, t = this.t, dt = Math.min(1, t - (d.lt ?? t)); d.lt = t; if (this.k9T && !this.k9S && t >= this.k9T && !this.over) { this.k9S = 1; this.k9('aready'); } this.foeLaunch(); this.nin = [0, 0]; this.need = 5; this.stale(); if (this.over) return; this.dfGone();
  const fr = mine(this), en = foes(this), f = inn(fr, O.x, O.z, 22), e = inn(en.filter(m => !m.s.flee), O.x, O.z, 22); d.f = f; d.e = e;
  if (!/^(?:safe|ctr|adv)$/.test(d.x || '') && fr.filter(m => m.s.id !== 'mt' && !m.s.hv).length <= 4) return this.end(false, '중대가 전투력을 잃었습니다.');
  if (d.ph === 'take') { if (f >= 4 && !e && !left(d).length && !inn(en, O.x, O.z, 30)) { d.tk = t; this.hq(H.brtake); this.dfFlee(); d.broke = 0; this.dfRest(); } return; }
  if (d.ph === 'rest') { d.restT -= dt; if (!d.rk && d.restT < 14 && (d.w === 0 || D(this) > 1)) { d.rk = 1; const q = this.rzBest?.(); this.rocketStrike?.(q ? { x: q.x, z: q.z } : { x: O.x + 28, z: O.z + 8 }); /* 적 방사포(mrl.js): 첫 역습 직전, 어려움은 두 번째 역습 직전에도. 다리는 무너지지 않는다 */ } if (d.restT <= 0) this.dfWave(); return; }
  if (d.ph === 'cross') return this.crTick(dt); if (d.ph !== 'wave') return;
  // 다리를 빼앗긴 동안만 시간이 흐른다. 아군이 들어가 다투면 멈추고, 되찾으면 처음으로 돌아간다
  if (e >= 3 && !f) { d.heldT += dt; if (d.heldT > 4) { d.held = 1; d.loseT += dt; if (d.loseT > 5 && !d.lostS) { d.lostS = 1; this.hq(H.dflost); } } } else if (!e || f > e * 1.5) { if (d.held && d.lostS) this.hq(H.dfback); d.held = d.lostS = 0; d.heldT = d.loseT = 0; } else if (!d.held) d.heldT = 0;
  d.fight = f > 0 && e > 0; if (d.loseT >= B.lose) return fin(this, false, T.fail, 'brheld');
  if (!d.broke) { const L = en.filter(m => !m.s.flee).length, stray = t - d.wT > B.cap && !e && !d.held && inn(en, O.x, O.z, 60) < 4; if (L <= Math.max(2, d.n0 * .22) || stray) this.dfFlee(); }
  if (d.broke && !d.held && !inn(en, O.x, O.z, 26) && t - d.broke > 3) { if (d.w >= B.cars.length) return this.crInit(); this.dfRest(); this.hq(H.dfrest); }
};
// ---------- 3단계 기갑 부대 도하 ----------
let RD = null, CL = null, SE = 0; const road = () => { RD = [...M.drive(388, 173, 92, 124), [60, 118], [30, 114.6], [6, 113]] /* 40m 서쪽 맵 끝까지 */.map(p => p[0] > 200 && p[0] < 217 ? [p[0], 151.2] : p); CL = [0]; for (let i = 1; i < RD.length; i++) CL.push(CL[i - 1] + hyp(RD[i][0] - RD[i - 1][0], RD[i][1] - RD[i - 1][1])); SE = arc(134, 135); };
const P = s => { let i = 1; while (i < RD.length - 1 && CL[i] < s) i++; const u = clamp((s - CL[i - 1]) / (CL[i] - CL[i - 1] || 1), 0, 1); return [mix(RD[i - 1][0], RD[i][0], u), mix(RD[i - 1][1], RD[i][1], u)]; }, hd = s => { const a = P(s - 2.5), b = P(s + 2.5); return Math.atan2(b[0] - a[0], b[1] - a[1]); }, arc = (x, z) => { let b = 0, bd = 1e9; for (let s = 0; s < CL[CL.length - 1]; s += 1.5) { const p = P(s), d = hyp(p[0] - x, p[1] - z); if (d < bd) { bd = d; b = s; } } return b; };
G.brRoad = () => { if (!RD) road(); return { RD, SE, P, len: CL[CL.length - 1] }; };
const LIVE = k => k.st !== 'dead', GO = d => d.go > 0;
S.crInit = function () {
  const d = this.df, i = D(this); if (!RD) road(); const sw = arc(256, 159); Object.assign(d, { ph: 'cross', t3: this.t, go: 0, nag: this.t + 130, hotT: -99, ck: 0 }); this.ctr = null; this.edN = 0; this.hq(H.brcome);
  this.col = [0, 1, 2, 3].map(j => { const s = Math.max(1, 44 - j * B.gap), p = P(s), k = { cl: 1, no: j + 1, kd: j % 2 ? 'apc' : 'k2', nm: `${(j >> 1) + 1}호차`, x: p[0], z: p[1], s, sw: sw - j * B.gap, v: 0, lat: 0, dir: hd(s), st: 'ok', hp: 1, cd: rnd(3, 6), fT: -99 }; k.tur = k.dir; k.pv = { get x() { return k.x; }, get z() { return k.z; }, get st() { return k.st === 'dead' ? 'dead' : 'run'; }, get s() { return k.s; }, get s0() { return k.sw; } }; k.by = { side: 0, name: k.kd === 'k2' ? 'K2 전차' : '장갑차', kills: 0, xp: 0, saved: 0, rank: 5, log: [], s: { name: '기갑 부대', side: 0, men: [] }, aim: 1, nerve: 1 }; return k; });
  // 숨은 미사일조와 잔당: 네 곳 가운데 섞어서 숨는다. 길이나 다리가 보이는 자리를 고른다
  const Q = [arc(214, 152), arc(190, 146), arc(172, 142), arc(150, 137)].map(P), eye = (x, z) => Q.filter(p => M.los(x, M.h(x, z) + 1.05, z, p[0], M.h(p[0], p[1]) + 1.3, p[1]) >= 0 && hyp(p[0] - x, p[1] - z) > 34).length, F = mine(this), hid = (x, z) => !F.some(m => hyp(m.x - x, m.z - z) < 62), HS = HIDE.slice(0, 3).sort(() => Math.random() - .5); d.sp = HIDE.map(n => { const p = pt(n); return { n, x: p.x, z: p.y, chk: 0 }; }); this.atgm ||= [];
  const spot = p => { let b = null, bs = -1; for (let j = 0; j < 90; j++) { const a = rnd(6.28), r = Math.sqrt(rnd()) * 24, w = M.nearWalk(p.x + Math.sin(a) * r, p.y + Math.cos(a) * r), i9 = M.ci(w[0], w[1]); if (M.wet[i9] || M.bld[i9] >= 0) continue; const v = eye(...w) + (hid(...w) ? 3 : 0) + M.coverAt(w[0], w[1], O.x, O.z) * .8 + Math.random() * .3; if (v > bs) { bs = v; b = w; } } return b || [p.x, p.y]; };
  for (let j = 0; j < B.ms[i]; j++) { const w = spot(pt(HS[j])), dir = Math.atan2(O.x - w[0], O.z - w[1]), s = squad(this, 3, .46, w[0], w[1], 5); s.at9 = 1; s.hid9 = 1; s.men.forEach((m, q) => { const v = M.nearWalk(w[0] - Math.sin(dir) * (q ? 1.8 : .9) + (q - 1) * (q ? 1.7 : 0) * Math.cos(dir), w[1] - Math.cos(dir) * (q ? 1.8 : .9) - (q - 1) * (q ? 1.7 : 0) * Math.sin(dir)); m.x = v[0]; m.z = v[1]; m.i = this.men.indexOf(m); m.dir = m.face = dir; m.goal = m.path = null; if (!q) { m.role = '미사일 사수'; m.hold = 1e9; } }); this.atgm.push({ x: w[0] + Math.sin(dir) * .9, z: w[1] + Math.cos(dir) * .9, dir, k: '불새', n: 4, s, cd: rnd(3, 6), st: 'ok', tgt: null, cr: 1 }); }
  B.rem[i].forEach((n, j) => { const p = pt(HS[(j + (B.ms[i] > 1 ? 0 : 1)) % 3]), w = M.nearWalk(p.x + rnd(-9, 9), p.y + rnd(-9, 9)), s = squad(this, n, B.rk[i], w[0], w[1], 9); s.hid9 = 1; for (const m of s.men) m.i = this.men.indexOf(m); const m = s.men[n - 1]; m.rpg = 2; m.rpT = 0; m.role = '발사관 사수'; });
  if (G.adv9) { G.adv9.scouted.clear(); } d.newP = 1;
};
S.crTick = function (dt) {
  const d = this.df, t = this.t, C = this.col, L = C.filter(LIVE), F = mine(this); if (L.length <= C.length - B.max) return fin(this, false, T.lose, 'brlose'); if (L.every(k => k.s >= SE)) return fin(this, true, T.end);
  if (!d.ov && L[0]?.s >= SE) { d.ov = 1; this.hq(H.brover); }
  for (const o of d.sp) if (!o.chk) { if (F.some(m => m.s.id !== 'mt' && t - m.s.contactT > 3 && hyp(m.x - o.x, m.z - o.z) < 22) || this.drones.some(q => !q.foe && q.kind !== 'strike' && hyp(q.x - o.x, q.z - o.z) < 26)) { o.w = (o.w || 0) + dt; if (o.w > 6 && !foes(this).some(e => e.known && hyp(e.x - o.x, e.z - o.z) < 26)) { o.chk = t; } } else o.w = 0; }
  for (const a of this.atgm) if (a.cr) { const q = this.squads.filter(q => inf(q) && this.ok(q).length).sort((p, c) => near(this.mid(p), a) - near(this.mid(c), a))[0]; if (!q) continue; if (!a.sn && a.s.men.some(m => m.state === 'ok' && m.seen)) { a.sn = t; this.say(q, ['brms'], 3); this.rec(q, '보고', '적 대전차 미사일조 발견'); } if (!a.dn && (a.st !== 'ok' || !this.ok(a.s).length)) { a.dn = t; if (a.sn) this.later(1.5, () => !this.over && this.say(q, ['brmsk'], 2)); this.rec(q, '결과', '적 대전차 미사일조 제거'); } }
  if (d.go < 1 && t > d.nag && L.every(k => k.v < .1)) { d.nag = t + 110; if (t - this.ordT > 8) this.hq(H.brnag); }
};
const hit = (sim, k, v, by, how) => {
  if (k.st === 'dead' || sim.over) return; const d = sim.df, t = sim.t; k.hp -= v; k.hT = d.hotT = t; if (k.hp > .02) { sim.rec(null, '피해', `${G.ear40o.nmOf(k)} 피격 (${how}). 계속 이동 가능`); return; }
  k.st = 'dead'; k.dT = t; k.v = 0; sim.fx.push({ k: 'armdead', a: k }); sim.rec(null, '피해', `${G.ear40o.nmOf(k)} 파괴 (${how})`); if (!d.hs) { d.hs = 1; sim.hq(H.brhit); }
};
G.BR40m = { B, O, D, P, hd, arc, road, fin, squad, place, mine, foes, inn, at, pt, near, hit, inf, rnd, wrap, LIVE, end: () => SE, len: () => CL[CL.length - 1], EDGE };
const bv0 = S.blastVeh; S.blastVeh = function (x, z, r, by, s, pz) { bv0.call(this, x, z, r, by, s, pz); const d = this.df; if (!d) return;
  if (s > 3 && !by?.side && M.deckAt?.(x, z)) { d.hp -= .17; if (!d.k9w) { d.k9w = 1; this.info({ id: 'ro', name: '행정보급관', men: [] }, T.k9hit); } if (d.hp <= 0) blow(this, T.fell, 'brfell', by); }
  for (const k of this.col || []) if (LIVE(k) && k.s > k.sw - 30) { const q = hyp(k.x - x, k.z - z), k2 = k.kd === 'k2'; if (s > 3 && !by?.side ? q < 5 : false) hit(this, k, 1, by, 'K9 포탄'); else if (!by?.side) continue; else if (pz === 1 && q < 3.6) hit(this, k, 1, by, '대전차 미사일'); else if (s > .6 && q < 3) this.bw === '전차포' ? hit(this, k, k2 ? .42 : 1, by, '전차포') : hit(this, k, k2 ? .2 : .45, by, '대전차 로켓'); }
};
const COL = (sim, dt) => {
  if (G.X40m) return G.X40m.col(sim, dt); // 40m 기갑 부대의 움직임과 사격은 cross40m.js
  const d = sim.df, t = sim.t; let front = null; for (const k of sim.col) {
    if (k.st === 'dead') continue; let want = GO(d) ? B.spd : k.s < k.sw ? 6.5 : 0; if (GO(d) && k.s > Math.min(CL[CL.length - 1] - 2, SE + 38) - (k.no - 1) * 10.5) want = 0; if (!GO(d) && k.s > k.sw + 1) want = 0; if (front) want = Math.min(want, Math.max(0, (front.s - k.s - 10.5) * 1.1)); let side = 0;
    for (const f of [5, 9, 13]) { const p = P(k.s + f), h = hd(k.s + f); for (const o of sim.armor) if (o.state === 'ok' && !o.bk && hyp(o.x - p[0], o.z - p[1]) < 7) want = 0; for (const o of sim.col) if (o !== k && o.st === 'dead' && hyp(o.x - p[0], o.z - p[1]) < 5.5) side = (o.lat || 0) > 0 ? -2.4 : 2.4; for (const m of sim.men) if (f < 10 && m.state === 'ok' && !m.side && k.v > .3 && hyp(m.x - p[0], m.z - p[1]) < 2.8 && t > (m.cv9 || 0)) { m.cv9 = t + 3; const c = Math.cos(h), s = Math.sin(h), q = (m.x - p[0]) * c - (m.z - p[1]) * s < 0 ? -1 : 1, w = M.nearWalk(m.x + c * q * 4, m.z - s * q * 4); m.hold = 0; sim.go(m, w[0], w[1], 2, '차량을 비켜 주는 중'); } }
    k.v += clamp(want - k.v, -5 * dt, (want ? 1.8 : 5) * dt); if (k.v < .03 && !want) k.v = 0; k.lat += clamp(side - k.lat, -1.3 * dt, 1.3 * dt) * Math.min(1, k.v / 2); k.s += k.v * dt; const p = P(k.s), h = hd(k.s); k.dir = wrap(k.dir + clamp(wrap(h - k.dir), -1.2 * dt, 1.2 * dt)); k.x = p[0] + Math.cos(h) * k.lat; k.z = p[1] - Math.sin(h) * k.lat; front = k;
    // 엄호 사격: 보고된 적만, 아군과 떨어져 있을 때만 쏜다
    if ((k.cd -= dt) < 0 && !sim.over) { k.cd = 1; const y = M.h(k.x, k.z) + 2, E = sim.men.filter(e => e.side && e.state === 'ok' && e.seen && near(e, k) < 150 && near(e, k) > 14 && M.los(k.x, y, k.z, e.x, M.h(e.x, e.z) + 1, e.z) >= 0 && !sim.men.some(m => !m.side && m.state !== 'dead' && near(m, e) < 13)).sort((a, b) => near(a, k) - near(b, k))[0]; k.tg = E || null; if (E) { const a = Math.atan2(E.x - k.x, E.z - k.z); if (k.kd === 'k2' && Math.abs(wrap(a - k.tur)) < .12) { k.cd = rnd(8, 12); k.fT = t; k.by.x = k.x; k.by.z = k.z; const X = E.x + rnd(-2.4, 2.4), Z = E.z + rnd(-2.4, 2.4); sim.fx.push({ k: 'k2gun', o: k, x: k.x + Math.sin(k.tur) * 7, z: k.z + Math.cos(k.tur) * 7, y, X, Z }); sim.later(.15 + near(E, k) / 900, () => { sim.bw = 'K2 주포'; sim.blast(X, Z, 4.2, k.by, 1); sim.bw = ''; }); } } }
    const ta = k.tg?.state === 'ok' ? Math.atan2(k.tg.x - k.x, k.tg.z - k.z) : k.dir; k.tur = wrap(k.tur + clamp(wrap(ta - k.tur), -.9 * dt, .9 * dt));
    // 발사관 사수는 가까이 지나는 차량을 쏜다
    if (k.s > k.sw + 10) for (const m of sim.men) if (m.side && m.rpg > 0 && m.state === 'ok' && !m.panic && m.sup < .6 && t > (m.rp9 || 0)) { const q = near(m, k); if (q < 24 || q > 88 || M.los(m.x, M.h(m.x, m.z) + 1.3, m.z, k.x, M.h(k.x, k.z) + 1.4, k.z) < 0) { continue; } if (!(t < (m.pz7 ?? -9) + 2)) { m.pz7 = t + 1.1; m.pzH = { t: t + 1.1, x: k.x, z: k.z }; } if (t < m.pz7) continue; m.pz7 = -9; m.pzF = t; m.pzH = { t, x: k.x, z: k.z }; m.rp9 = t + rnd(13, 20); m.rpg--; const er = q * .035, tx = k.x + Math.sin(k.dir) * k.v * .7 + rnd(-er, er), tz = k.z + Math.cos(k.dir) * k.v * .7 + rnd(-er, er), y = M.h(m.x, m.z) + 1.3; m.fireT = t; m.seen = true; m.spotT = t; m.face = Math.atan2(tx - m.x, tz - m.z); sim.rockets.push({ rp: 1, side: 1, by: m, x: m.x, y, z: m.z, tx, ty: M.h(tx, tz) + 1, tz, d: q, t0: t, T: q / 78, w: rnd(6) }); sim.fx.push({ k: 'tube', m, x: tx, z: tz, y, rp: 1 }); }
  }
};
const arm0 = S.armorTick; S.armorTick = function (dt) {
  const d = this.df; if (!d) return arm0.call(this, dt); const cv = this.conv; if (this.col && !this.over) this.conv = [...(cv || []), ...this.col.filter(LIVE).map(k => k.pv)]; try { arm0.call(this, dt); } finally { this.conv = cv; } if (this.over) return;
  for (const a of this.atgm || []) if (a.cr && a.cd > B.mcd[1]) a.cd = rnd(...B.mcd);
  // 미사일이 날아가는 동안 겨눈 차량을 따라가게 한다
  if (this.col) for (const r of this.rockets) if (r.ms === 1 && !r.q && !r.c9) { r.c9 = 1; const k = this.col.filter(LIVE).sort((a, b) => hyp(a.x - r.tx, a.z - r.tz) - hyp(b.x - r.tx, b.z - r.tz))[0]; if (k && hyp(k.x - r.tx, k.z - r.tz) < 9) r.q = k; }
  if (d.ph === 'take') { d.dq = (d.dq || 0) + dt; if (d.dq >= .25) { const q = d.dq; d.dq = 0; DEM(this, q); if (!this.over) CUT(this, q); } } if (this.col) COL(this, dt);
};
// ---------- K9: 다리 위로 부르면 먼저 묻는다 ----------
const ar0 = S.arty; S.arty = function (g) {
  const q = g.steps[0].place; if (this.df && q && this.arty1 && this.t >= this.k9T && !g.force && !g.ok1 && hyp(q.x - O.x, q.y - O.z) < 34) { const L = this.inDanger(q.x, q.y, 50); this.zone = null; if (L.length) { this.ask9 = { x: q.x, z: q.y, r: 46, L }; this.k9('aclose'); } return this.propose(G.K9, T.k9 + (L.length ? ' ' + this.warnText(L) : ''), [{ n: '발사', re: /^(?:발사|쏴|쏘|사격)/, v: 0, f: () => this.arty({ ...g, R: this.cR, ok1: 1 }) }], null, L.length ? () => 1 : undefined); } return ar0.call(this, g);
};
// ---------- 명령: 기갑 부대 진입과 정지, 폭약 해체, 준비 완료 ----------
const NUM = /[1-4]\s*분대|표적\s*\d/, ARM = /기갑|케이\s*투|K\s*-?2|전차|탱크|장갑차|(?:^|\s)차량/, AGO = /진입|출발|보내|건너|건넌|이동|전진|들어|투입|통과|도하|올려|움직|앞으로|재개|출동|가라|가자|밀고/, AST = /정지|멈|세워|세우|서라|스톱|대기|기다|중지/, NOT = /공격|사격|파괴|부숴|부수|잡아|쏴|쏘|엄호|처리|제거|(?:^|\s)적/, CH = /폭약|폭탄|폭발물|폭팔물/, CU = /해체|제거|치워|치우|끊|없애|처리|해제|떼|분리|철거/;
const named = (t, W) => W.squads.filter(s => !s.side && (t.includes(s.kn) || t.includes(s.name)));
const send0 = S.send; S.send = function (text, via, H9) {
  const d = this.df; if (!d || this.over) return send0.call(this, text, via, H9); const t = G.canon(text), log = () => { this.log('CO', '중대장', text); this.fx.push({ k: 'radio' }); this.stats.orders++; this.ordT = this.t; const R = this.cR = { n: this.hist.length + 1, t: this.t, text, via, g: [], log: [] }; this.hist.push(R); return R; };
  if (d.ph === 'rest' && /(?:준비|배치)\s*(?:를|가)?\s*(?:다\s*)?(?:완료|끝|됐|되었|마쳤)/.test(text)) { log(); return void this.dfReady(); }
  if (ARM.test(t) && (AGO.test(t) || AST.test(t)) && !NOT.test(t) && !NUM.test(t) && (/기갑(?!조)/.test(t) || !named(t, this).length)) {
    const R = log(), ro = { id: 'ro', name: '통신병', men: [] }; if (d.ph !== 'cross') return this.fail(null, T.no); const stop = AST.test(t); if (stop ? d.go < 1 : d.go > 0) return this.info(ro, stop ? T.off : T.on); if (!stop && this.gate40m?.()) return; d.go = stop ? 0 : 1; if (stop) d.nag = this.t + 70; R.g.push({ ids: ['hq'], steps: [{ act: stop ? 'brstop' : 'brgo' }] }); this.later(.6, () => !this.over && this.hq(stop ? H.brstop : H.brgo)); return;
  }
  if (CH.test(t) && CU.test(t) && !named(t, this).length) { const s = this.squads.filter(s => inf(s) && this.ok(s).length > 1).sort((a, b) => near(this.mid(a), O) - near(this.mid(b), O))[0]; if (s) text = s.name + ' ' + text; } return send0.call(this, text, via, H9);
};
const po0 = G.parseOrder; G.parseOrder = (text, W, last) => { const t = G.canon(text); if (!CH.test(t) || !CU.test(t)) return po0(text, W, last); const ids = named(t, W).map(s => s.id), l = ids.length ? ids : [].concat(last || W.last || []).filter(i => /^p|^rc/.test(i)); return [{ ids: l.length ? l : ['p1'], steps: [{ act: 'cutb', place: null }], spread: null, report: false }]; };
const say0 = G.sayStep; G.sayStep = (s, W) => ({ cutb: '폭약 해체', brgo: '기갑 부대 진입', brstop: '기갑 부대 정지' })[s.act] || say0(s, W);
const asg0 = S.assign; S.assign = function (s, st, app, force) { if (st[0]?.act !== 'cutb') return asg0.call(this, s, st, app, force); const d = this.df; if (!d || this.over) return; if (!inf(s)) return this.fail(s, T.far); if (!left(d).length || d.ph !== 'take') return this.fail(s, T.none); this.say(s, ['brdo'], 1); const o = pt('다리'); asg0.call(this, s, [{ act: 'attack', place: o, x: o.x, z: o.y, name: o.name }], app, force); };
// ---------- 추천 명령 ----------
const POS = [['p1', '북쪽 제방'], ['p2', '남쪽 제방'], ['p3', '제방 마을'], ['p4', '배수장'], ['rc', '느티나무']];
S.dfTips = () => { };
G.dfFilter = (sim, L) => {
  const d = sim.df, t = sim.t, A = G.adv9 = sim.adv9 || G.adv9, X = [], U9 = sim.squads.filter(s => inf(s) && sim.ok(s).length > 2), done = o => { const k = A?.sent.get(o); return k !== undefined && t - k < 35; }, add = (p, text, why) => { if (!done(text)) X.push({ p, text, why }); }, to = (s, p, r = 24) => { const k = [s.step, ...s.steps].filter(Boolean).pop(); return k?.x !== undefined && hyp(k.x - p.x, k.z - p.y) < r; }; L = L.filter(o => !/K9 다리/.test(o.text)); const br = pt('다리');
  if (d.ph === 'take') {
    if (!d.al) { // 들키기 전에는 조용히 마을까지 붙은 뒤 한꺼번에 들이친다
      const v = pt('제방 마을'), G9 = U9.filter(s => s.id !== 'rc'), far = G9.filter(s => sim.mid(s).x > v.x + 16), go = d.know && (!far.length || t > 150); L = L.filter(o => !/사격|판처|C4|돌격|연막|드론으로 표적|공격|엄호/.test(o.text)); if (go) G9.filter(s => !to(s, br)).forEach((s, i) => add(92 - i, `${s.name} 다리 공격`, '분대가 모두 가까이 붙었다')); else far.filter(s => !to(s, v)).forEach((s, i) => add(84 - i, `${s.name} 제방 마을로 은밀히 이동`, '들키지 않게 다가간다'));
    } else U9.filter(s => s.id !== 'rc' && !to(s, br) && sim.ok(s).length > 3 && !(t - s.contactT < 5 && sim.avgSup(s) > .4)).sort((a, b) => near(sim.mid(a), O) - near(sim.mid(b), O)).slice(0, 2).forEach((s, i) => add(d.pr ? 99 - i : 89 - i, `${s.name} 다리 공격`, '적 폭파조가 다리에 있다'));
    if (d.dk && left(d).length && !d.c) { const s = U9.sort((a, b) => near(sim.mid(a), O) - near(sim.mid(b), O))[0]; if (s) add(97, `${s.name} 폭약 해체`, '다리에 폭약이 남아 있다'); }
  } else if (d.ph === 'rest') {
    L = L.filter(o => !/공격|점령|돌격|진입|전진|소탕|우회|은밀히|엄호|드론으로/.test(o.text)); let k = 0; for (const [id, n] of POS) { const s = sim.byId[id], p = pt(n); if (!s || !sim.ok(s).length || to(s, p) || hyp(sim.mid(s).x - p.x, sim.mid(s).z - p.y) < 20 || t - (s.ordT ?? -99) < 12) continue; k++; add(90 - k, `${s.name} ${n} 방어`, '역습 전에 자리를 잡는다'); } if (d.restT < 40) add(k ? 30 : 60, T.rdy, '재정비를 마쳤을 때');
  } else if (d.ph === 'wave') { if (!d.held) L = L.filter(o => !/공격|점령|돌격|진입|전진|소탕|우회/.test(o.text) || /표적|드론|판처|C4|K9/.test(o.text)); else { const s = U9.filter(s => s.id !== 'rc' && !to(s, br, 14)).sort((a, b) => near(sim.mid(a), O) - near(sim.mid(b), O))[0]; if (s) add(98, `${s.name} 다리 공격`, '다리를 되찾아야 한다'); } }
  else if (d.ph === 'cross') {
    L = L.filter(o => !/다리 (?:방어|공격)|다리 사격|다리에 연막|제방 마을|은밀히|전 분대 다리|드론으로 (?!표적)|투항|다리 정찰/.test(o.text)); const Q = d.sp.filter(o => !o.chk), kn = sim.view.enemies.filter(e => !e.gone && t - e.lt < 70 && e.x < 165), hot = t - d.hotT < 10;
    if (d.go > 0 && hot && sim.col.filter(LIVE)[0]?.x > 195) add(99, '기갑 부대 정지', '기갑 부대가 공격받고 있다'); const ms = sim.atgm.filter(a => a.cr), msd = ms.every(a => a.dn && a.sn); if (d.go < 1 && (msd || !kn.length && !Q.length || t - d.t3 > 170 || t - d.t3 > 60 && mine(sim).filter(m => inf(m.s)).length < 11) && t - d.hotT > 12) add(98, '기갑 부대 진입', '길이 안전하다');
    if (d.go < 1) { const tk = o => U9.some(s => to(s, { x: o.x, y: o.z }, 20)), Z = Q.filter(o => !tk(o)), free = U9.filter(s => (!s.step || s.step.act === 'defend') && t - (s.ordT ?? -99) > 12); const dr = sim.byId[G.drU(sim)]; let u = 0; for (const o of Z) { if (u > 2) break; const s = free.filter(s => !X.some(x => x.text.startsWith(s.name))).sort((a, b) => (a.id === 'rc' ? -30 : 0) + near(sim.mid(a), o) - (b.id === 'rc' ? -30 : 0) - near(sim.mid(b), o))[0]; if (!s) break; u++; add(88 - u, `${s.name} ${o.n} ${s.id === 'rc' ? '은밀히 정찰' : '공격'}`, '적 미사일조가 숨어 있을 만한 곳이다'); } if (dr && sim.ok(dr).length && dr.dr > 0 && Z.length && !sim.drones.some(q => !q.foe)) { const o = Z[Z.length - 1]; if (!X.some(x => x.text.includes(o.n))) add(86, `${dr.name} 정찰 드론으로 ${o.n} 정찰`, '미사일조를 먼저 찾는다'); } }
  }
  const seen = new Set(), who = new Set(); return [...X, ...L].sort((a, b) => b.p - a.p).filter(o => { const w = o.text.split(' ')[0]; if (seen.has(o.text) || who.has(w) && o.p < 100) return false; seen.add(o.text); who.add(w); return true; }).slice(0, 3);
};
{ const b0 = G.Advisor.prototype.build; G.Advisor.prototype.build = function () { if (this.sim) { this.sim.adv9 = this; G.adv9 = this; } return b0.call(this); }; }
// ---------- 화면 위 띠와 표시 ----------
let rb = null; G.dfHud = (sim, $, set, dome) => {
  const d = sim.df, C = $('cap'), W = B.cars.length; if (!rb) { rb = document.createElement('button'); rb.id = 'rdy'; rb.type = 'button'; rb.onclick = e => { e.stopPropagation(); rb.blur(); sim.dfReady(); }; C.after(rb); }
  rb.classList.toggle('hide', !!sim.over || d.ph !== 'rest'); set(rb, 'textContent', T.now); C.classList.toggle('hide', !!sim.over); if (sim.over) return; const l = Math.max(0, Math.ceil(B.lose - d.loseT)), r = Math.max(0, Math.ceil(d.restT)); let X;
  if (d.ph === 'take') { const n = left(d).length; X = d.dk ? n ? ['few', T.cut, T.cutS(n)] : ['go', T.sweep, T.sweepS] : d.pr ? ['no', T.last, T.lastS] : d.al ? ['no', T.al, T.alS] : d.know ? ['few', T.dem, T.demS] : ['go', T.take, T.takeS]; }
  else if (d.ph === 'rest') X = ['go bar', T.rest, T.restS(r), 1 - d.restT / B.rest]; else if (d.ph === 'cross') { const n = sim.col.filter(LIVE).length, mv = sim.col.some(k => LIVE(k) && k.v > .2); X = sim.t - d.hotT < 5 ? ['no', T.hot, T.runS(n)] : d.go > 0 ? ['go', T.run, T.runS(n)] : !d.gs ? mv ? ['go', T.come, T.comeS] : ['few', T.wait, d.sp.some(o => !o.chk) ? T.comeS : T.waitS] : ['few', T.stop, T.runS(n)]; if (d.go > 0) d.gs = 1; }
  else X = d.held ? ['no bar', T.lost, d.fight ? T.fightS : T.lostS(l), d.loseT / B.lose] : d.fight ? ['few', T.fight, T.fightS] : d.broke ? ['go', T.clr, T.clrS] : ['go', T.w(d.w, W), T.wS];
  set(C, 'className', 'df ' + X[0]); set($('capt'), 'textContent', X[1]); set($('caps'), 'textContent', X[2]); $('capb').style.width = Math.round((X[3] || 0) * 100) + '%'; set($('capn'), 'textContent', ''); dome.material.uniforms.p.value = d.held ? d.loseT / B.lose : 0; dome.material.uniforms.m.value = d.held ? 2 : d.ph === 'wave' ? 1 : 0;
};
G.msLab = (label, rig, sim) => { const d = sim.df; if (!d || sim.over) return; if (d.know && d.ph === 'take') for (const b of left(d)) label('sq tk', `<b>${T.charge}</b>`, b.x, M.h(b.x, b.z) + 1.6 + rig.d * .008, b.z); for (const k of sim.col || []) if (LIVE(k) && k.kd === 'apc') label('sq tk', `<b>${T.apc(k.nm)}</b>`, k.x, M.h(k.x, k.z) + 3.4 + rig.d * .012, k.z); };
G.msMap = (sim, box) => { const d = sim.df; if (!d) return; if (d.know && d.ph === 'take') for (const b of left(d)) box(b.x, b.z, '#e2571b', 0, ''); for (const k of sim.col || []) if (LIVE(k)) box(k.x, k.z, '#4f9be8', 0, '아군'); };
// ---------- 그림: 폭약, 장갑차. 전차는 오스카 전차를 그리는 곳에 넘긴다 ----------
const sd0 = G.specDraw; if (sd0) G.specDraw = (sim, scene, cam, label) => { const K = (sim.col || []).filter(k => k.kd === 'k2'); if (!K.length) return sd0(sim, scene, cam, label); const t0 = sim.tks, u = G.Spec?.UN?.kt, n0 = u?.name; sim.tks = [...(t0 || []), ...K]; if (u && !t0?.length) u.name = '전차'; try { return sd0(sim, scene, cam, label); } finally { sim.tks = t0; if (u) u.name = n0; } };
const ap = new Map(), cd0 = G.clayDraw; G.clayDraw = (sim, scene) => {
  cd0(sim, scene); const d = sim.df, T3 = G.THREE || THREE; if (!d) return;
  G.brProp?.(sim, scene); // 폭약과 폭파조 소품은 bridge3d.js
  for (const k of sim.col || []) if (k.kd === 'apc') {
    let o = ap.get(k); if (!o) { o = G.GearFit?.k808(scene); if (!o) { const g = new T3.Group(), q = new T3.Mesh(new T3.BoxGeometry(7, 2, 2.7), new T3.MeshStandardMaterial({ color: 0x4b5337 })); q.position.y = 1.3; g.add(q); scene.add(g); o = { g }; } o.g.traverse?.(q => { if (q.isMesh) q.castShadow = true; }); ap.set(k, o); }
    if (k.st === 'dead' && !o.dead) { o.dead = G.GearFit?.wreck('k808') || o.g; if (o.dead !== o.g) { o.g.visible = false; scene.add(o.dead); } } const g = o.dead || o.g, s = Math.sin(k.dir), c = Math.cos(k.dir), h = (f, r) => M.h(k.x + s * f - c * r, k.z + c * f + s * r), a = h(2.6, 0), b = h(-2.6, 0), l = h(0, 1.2), r = h(0, -1.2); g.rotation.order = 'YXZ'; g.position.set(k.x, Math.max((a + b) / 2, (l + r) / 2), k.z); g.rotation.set(Math.atan2(r - l, 2.4), k.dir - PZ / 2, Math.atan2(a - b, 5.2)); if (o.tur && !o.dead) o.tur.rotation.y = k.tur - k.dir;
  }
};
G.MSV = (dt, sim, fx) => { if (!dt) return; for (const k of sim.col || []) { if (!G.W13?.make && k.st === 'dead' && k.kd === 'apc' && Math.random() < dt * 9) fx.add({ x: k.x + rnd(-1, 1), y: M.h(k.x, k.z) + 2.2, z: k.z + rnd(-1, 1), vy: rnd(2, 4), vx: rnd(.2, 1), dr: .15, s: rnd(.6, 1.3), g: 1.1, l: rnd(4, 8), c: [.055, .05, .048], a: .7, k: 0 }); else if (k.st !== 'dead' && k.kd === 'apc' && k.v > 1.4 && Math.random() < dt * 14) fx.add({ x: k.x - Math.sin(k.dir) * 3.6 + rnd(-1.2, 1.2), y: M.h(k.x, k.z) + .4, z: k.z - Math.cos(k.dir) * 3.6 + rnd(-1.2, 1.2), vy: .5, s: .7, g: 1.3, l: rnd(.7, 1.4), c: [.42, .37, .28], a: .2, k: 0 }); } };
// ---------- 음성 낱말 ----------
{ const W = (id, ...say) => ({ cls: 'A', id, say: [id, ...say].map(s => s.replace(/\s/g, '')) }), pre = ['기갑부대', '기갑', '전차', '전차부대', '탱크', '케이투', '기갑분대', '기갑부데'], A = [W('기갑 부대 진입', ...pre.flatMap(p => ['진입', '진입해', '진입시켜', '출발', '출발시켜', '들어와', '들여보내', '보내', '투입', '투입해', '이동', '전진', '건너', '건너와', '건너가', '도하', '도하해', '통과', '통과시켜'].map(v => p + v))), W('기갑 부대 정지', ...pre.flatMap(p => ['정지', '정지해', '멈춰', '세워', '대기', '대기해', '스톱', '기다려'].map(v => p + v))), W('폭약 해체', '폭약해체해', '폭약제거', '폭약제거해', '폭탄해체', '폭탄해체해', '폭탄제거', '폭탄제거해', '폭약치워', '폭탄치워', '폭약없애', '폭발물해체', '폭발물제거', '폭약해제', '폭약떼어내', '폭약끊어', '포약해체')], l0 = G.lexicon; if (l0) G.lexicon = sim => { const X = l0(sim), own = new Set(A.flatMap(w => w.say)); X.words = [...A, ...X.words.map(w => w.cls === 'A' && w.say.some(s => own.has(s)) ? { ...w, say: w.say.filter(s => !own.has(s)) } : w).filter(w => w.say.length)]; return X; }; }
// ---------- 음성 파일: 다리 작전 대사는 따로 둔 묶음에서 먼저 찾는다 ----------
if (G.Voice) { const c0 = G.Voice.prototype.clip; G.Voice.prototype.clip = async function (k, t) {
  this.X12b ??= fetch('voice/index12b.json').then(r => r.ok ? r.json() : {}).catch(() => ({})); const q = (await this.X12b)[k]?.[t]; if (!q) return c0.call(this, k, t); const id = '^' + k + t; if (this.B.has(id)) return this.B.get(id);
  const b = await ((this.P12b ||= {})[k] ??= fetch(`voice/b-${k}.webm`).then(r => r.arrayBuffer()).catch(() => null)); if (!b) return null; const a = this.space(await this.c.decodeAudioData(b.slice(q[0], q[0] + q[1])).catch(() => null), t, k.length > 2); this.B.set(id, a); return a;
}; }
// ---------- 강평 ----------
{ const w = e => G.when9(e.t), J = G.josa; Object.assign(G.TX.rev, {
  big: ['적은 피해로 다리를 확보하고 기갑 부대를 건넸다.', '다리도 지켰고 병력도 지켰다.'], win: ['기갑 부대가 강을 건넜다.', '다리를 빼앗아 지켜 냈고, 기갑 부대가 건너갔다.'], thin: ['기갑 부대는 건넜으나 병력 손실이 크다.', '도하는 성공했다. 피해가 지나치게 컸다.'],
  close: ['기갑 부대를 건네지 못했다. 적도 크게 잃었다.', '도하에 실패했다. 적의 손실도 크다.'], rout: ['도하에 실패했고, 적에게 준 피해도 적다.', '다리를 열지 못했다. 적 전력은 거의 그대로다.'], stop: ['작전을 중지했다. 다리는 적에게 남았다.', '병력을 물렸다. 강은 건너지 못했다.'],
  tLoss: [e => `${w(e)}에 ${e.p}에서 ${e.u} ${e.n}명이 쓰러져 전선에 틈이 생겼다.`, e => `${w(e)}에 ${e.u} ${e.n}명을 한꺼번에 잃은 것이 컸다.`], tHit: [e => `${w(e)}에 ${J(e.u, '이', '가')} 적 ${e.n}명을 쓰러뜨려 흐름을 바꿨다.`, e => `${w(e)}에 ${J(e.u, '이', '가')} ${e.p} 쪽 적 ${e.n}명을 제압해 고비를 넘겼다.`], tTank: [e => `${w(e)}에 적 장갑차를 부숴 역습을 꺾었다.`, e => `${w(e)}에 ${e.p} 쪽 장갑차를 부순 것이 컸다.`],
  cWin: ['지난번에 건너지 못한 강을 이번에는 건넜다.'], cLost: ['지난번에 건넌 강을 이번에는 건너지 못했다.'], gRecon: [n => `${J(n, '을', '를')} 앞세워 적의 위치를 먼저 살폈다.`], gFast: [t => `${t} 만에 기갑 부대를 건넸다.`], gCtr: [n => `역습해 온 적 ${n}명을 막아 냈다.`],
  bAbort: ['다리를 적에게 남겨 두고 물러났다.'], bRecon: ['적의 위치를 모르는 채 다리로 다가갔다.'], bSmoke: ['연막을 쓰지 않아 접근로가 그대로 드러났다.'], bLost: [(q, n) => `${q}에서만 ${n}명이 전사했다. 한곳에 오래 두었다.`, (q, n, a) => `${q} ${a}명 가운데 ${n}명이 전사했다. 교대가 늦었다.`],
  nTime: ['폭파조를 찾으면 두 분대를 함께 보내라.'], nRecon: ['시에라로 다리 주변부터 살펴라.'], nSmoke: ['다리로 다가갈 때 연막을 쳐라.'], nIdle: [q => `재정비할 때 ${q}도 자리를 정해 줘라.`], nDead: ['재정비 시간에 부상자를 뒤로 보내고 진지를 바꿔라.', '참호와 제방에서 벗어나지 않게 해라.'] }); }
})(window);
