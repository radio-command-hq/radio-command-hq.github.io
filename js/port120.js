// 12.0 갈매포 철수: 차례로 물러나기, 넓은 탑승 구역, 상륙함 함포, 호위함 미사일, 행보관 건의, 시작할 때 미리 준비하기
// 그리는 쪽은 js/lst30h.js. play1117.js와 mission.js 뒤, main.js 앞에 읽는다
(function (G) {
const M = G.M, S = G.Sim?.prototype; if (!S) return;
const hyp = Math.hypot, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), near = (a, b) => hyp(a.x - b.x, a.z - b.z), gs = () => (Math.random() + Math.random() + Math.random() - 1.5) * .9, SER = { name: '행정보급관', vo: 'ser' };
const X = G.TX120 = {
  half: '중대장님, 한꺼번에 빠지면 위험합니다. 절반은 엄호하고 절반은 후퇴하도록 나누어 지시하는 게 좋겠습니다.', back: '전원이 등을 보이니 위험합니다. 일부는 엄호로 돌려 주십시오.',
  ship: { name: '해군 상륙함', vo: 'nls' }, frig: { name: '해군 호위함', vo: 'nfr' },
  come: '3중대, 여기는 해군 상륙함. 늦어서 미안하다. 한 명도 두고 가지 않겠다.', gun: '여기는 상륙함. 함포로 부두 앞을 지키겠다. 차례로 올라와라.', msl: '3중대, 여기는 호위함. 지금부터 우리가 엄호한다. 고개 숙여라.', hit: '탄착 확인. 바다는 우리가 지킨다. 어서 배에 올라라.', bye: '3중대 전원 탑승 확인. 고생 많았다. 집에 가자.',
  cheer: ['해군이다! 진짜 왔어!', '배다! 우리 배가 왔다!', '살았다, 해군이 왔다!'],
  st: { wait: n => `엄호 중, 탑승 ${n}번째`, go: '배로 이동 중', up: '탑승 중', done: '탑승 완료', rdy: '엄호 중, 배 기다림' }, zone: '탑승 구역', zoneS: '이 안에 있으면 함께 떠난다'
};
// 새 대사 녹음: voice/p120.json과 p120.webm에서 먼저 찾는다
// 사대가 열 개를 넘으니 "십육번 사대", "열여섯 번 사대"도 숫자로 읽는다(그대로 두면 "6번 사대"로 간다)
{ const D = { 일: 1, 이: 2, 삼: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8, 구: 9, 한: 1, 하나: 1, 두: 2, 둘: 2, 세: 3, 셋: 3, 네: 4, 넷: 4, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9 }, RE = /(?<![가-힣\d])(?:십|열)\s?(일|이|삼|사|오|육|칠|팔|구|하나|한|두|둘|세|셋|네|넷|다섯|여섯|일곱|여덟|아홉)?(?=\s*번(?:째)?\s*(?:사대|초소|모래|4\s*대|시대))/g, p0 = G.parseOrder; if (p0) G.parseOrder = (t, ...a) => p0(typeof t === 'string' ? t.replace(RE, (_, d) => 10 + (D[d] || 0)) : t, ...a); }
if (G.Voice?.prototype.clip) { const c0 = G.Voice.prototype.clip; let J, W; G.Voice.prototype.clip = async function (k, t) { const q = (await (J ??= fetch('voice/p120.json').then(r => r.ok ? r.json() : {}).catch(() => ({}))))[k]?.[t]; if (!q) return c0.call(this, k, t); const id = '!' + k + t; if (this.B.has(id)) return this.B.get(id); const b = await (W ??= fetch('voice/p120.webm').then(r => r.arrayBuffer()).catch(() => null)); if (!b) return null; const d = await this.c.decodeAudioData(b.slice(q[0], q[0] + q[1])).catch(() => null); this.B.set(id, d); return d; }; }
// ---------- 모두 한꺼번에 등을 돌리면 행보관이 말린다(모든 작전) ----------
const inf = s => !s.side && /^p\d|^rc$/.test(s.id), BACK = s => s.step?.act === 'retreat' || s.bd && !s.bw120 && !!s.step;
const backTick = sim => {
  const t = sim.t; if (M.isC || sim.over || t < (sim.bk120 || 0) || (sim.bn120 || 0) > 1) return; const L = sim.squads.filter(s => inf(s) && !s.wait9 && !s.coming && sim.ok(s).length > 1); if (L.length < 3 || !L.every(BACK)) return;
  if (sim.ms?.ab && G.P120.left(sim.ms) < 60) return; // 배가 곧 떠나면 말리지 않는다
  if (!sim.men.some(e => e.side && e.state === 'ok' && t - (e.fireT ?? -99) < 5 && L.some(s => near(sim.mid(s), e) < 90))) return; sim.bk120 = t + 120; sim.bn120 = (sim.bn120 || 0) + 1; sim.hq(X.back, SER);
};
const step0 = S.step; S.step = function (dt) { step0.call(this, dt); if (this.t > (this.b120 || 0)) { this.b120 = this.t + .8; backTick(this); } };
// ---------- 빠져나오는 작전은 이겨도 적이 항복하거나 물러나지 않는다 ----------
if (/^(?:port|mine|valley|pass)$/.test(M.op) && !G.SO9) S.giveUp = function () { for (const d of this.drones) if (d.st !== 'dive' && !d.foe) d.st = 'back'; for (const s of this.squads) if (!s.side) { s.supp = s.thr = s.step = s.path = null; s.steps = []; s.loop = false; } this.nade120 = 1; };
const SP = M.N9?.SP; if (M.op !== 'port' || G.SO9 || !SP?.lst) return;
const SH = SP.ships, IN = SH[2].in, OUT = SH[2].out, L0 = SP.lst, Z = SP.bz, LP = { x: 266, z: 199 }, SEA = M.N9.SEA ?? 0;
const T0 = IN - 65, T1 = IN - 12, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }, far = c => 250 * (1 - cl((c - T0) / (T1 - T0))) ** 2 + 6.4 * (1 - sm(T1 + 4.8, T1 + 9, c)); // 뱃머리가 부두에 닿아 멈추고, 문을 다 연 뒤에 바짝 붙는다
const inZ = (m, k = 0) => hyp(m.x - Z.x, m.z - Z.z) < Z.r + k, sides = sim => sim.men.filter(m => !m.side && (m.state === 'ok' || m.state === 'down')), civs = sim => (sim.civ || []).filter(m => !m.hid && m.st !== 'gone' && m.st !== 'dead');
const gun9 = (nm, w) => ({ side: 0, name: nm, kills: 0, xp: 0, saved: 0, rank: 5, log: [], s: { name: nm, side: 0, men: [], id: 'nv' }, x: L0.x, z: L0.z, aim: 1, nerve: 1, w: { g: 'mg', n: w, big: 1 } });
const V = G.V120 = { gun: { a: IN - 34, gap: 4.6, n: 4, r: 3.6, s: .95, own: 17, max: 185, sp: 1.5 }, msl: { a: IN - 24, b: IN + 130, n: 3, own: 45, r: 10.5, s: 2.9, fly: 6.5 }, rate: .4, hot: .6 };
const P9 = G.P120 = {
  far, T0, T1, zone: Z, X, left: q => q.sh === 2 && q.clk >= IN ? OUT - q.clk : 1e9,
  // 탑승 차례: 남은 부대의 절반씩 부르고 나머지는 지금 자리에서 엄호한다. 전차와 장갑차는 마지막
  stage(sim, q, H) {
    const t = sim.t, hurry = OUT - q.clk < 60, A = sim.squads.filter(s => H.bd9(s) && sim.ok(s).some(m => m.state === 'ok' || m.state === 'ride')), F = A.filter(s => !H.VH(s)), W = F.filter(s => s.bd && s.bw120 !== 0), C = F.filter(s => s.bd && s.bw120 === 0);
    for (const s of A) if (s.bd && s.bw120 === undefined) { s.bw120 = 1; q.nb120 = t; if (!H.VH(s)) P9.hold(sim, s, H); }
    const e = E9(sim), dng = s => { const c = sim.mid(s); return e.reduce((a, m) => Math.min(a, near(c, m)), 200); }, rk = s => s.id === 'mt' ? -900 : s.id === 'rc' ? -400 : (s.hv ? 300 : 0) + (sim.fights(s) ? 90 : 0) - dng(s) + sim.ok(s).length * 4 + near(sim.mid(s), LP) * .5;
    W.sort((a, b) => rk(a) - rk(b)); W.forEach((s, i) => { s.bo120 = i + 1; });
    const few = C.reduce((n, s) => n + sim.ok(s).length, 0) < 3, k = hurry ? W.length : Math.min(W.length, Math.max(few ? 1 : 0, Math.ceil(F.length / 2) - (few ? 0 : C.length))); /* 명령이 부대마다 차례로 전해지므로 다 들은 뒤에 순서를 정한다 */
    if (W.length && k > 0 && (hurry || t - (q.nb120 || 0) > 2.2)) { for (const s of W.slice(0, k)) P9.call(sim, s, H); if (!q.hf120 && !hurry && W.length > k) { q.hf120 = 1; sim.rec(W[0], '적용', `${W.slice(0, k).map(s => s.name).join(', ')} 먼저 탑승, ${W.slice(k).map(s => s.name).join(', ')} 엄호`); } }
    const V9 = A.filter(s => H.VH(s) && s.bd); for (const s of V9) { s.bo120 = W.length + 1; if (s.bw120 && (hurry || OUT - q.clk < 100 || !W.length && C.reduce((n, o) => n + sim.ok(o).length, 0) < 7)) s.bw120 = 0; }
    for (const s of W) if (!s.step && !s.steps.length && !inZ(sim.mid(s), 14) && !sim.fights(s) && t > (s.bz120 || 0)) P9.hold(sim, s, H);
  },
  // 기다리는 부대: 탑승 구역에서 멀면 구역 가장자리까지 물러나고, 가까우면 그 자리의 엄폐물 뒤에서 막는다
  stay(sim, s) { s.bd = 0; s.bw120 = undefined; s.steps = []; s.step = s.path = null; for (const m of sim.ok(s)) m.hold = 0; const c = sim.mid(s); sim.post(s, c.x, c.z, 11); sim.rec(s, '적용', '배 앞에 남아 엄호'); },
  hold(sim, s, H) { const c = sim.mid(s), d = hyp(c.x - Z.x, c.z - Z.z); s.bz120 = sim.t + 12; s.steps = []; s.path = null; if (d > Z.r + 14 && s.id !== 'mt') { const k = (Z.r - 4) / d, w = M.nearWalk(Z.x + (c.x - Z.x) * k, Math.min(203, Z.z + (c.z - Z.z) * k)); s.step = null; H.go(sim, s, H.pt('부두', w[0], w[1]), 'move', 1); if (s.step) s.step.name = X.zone; } else { s.step = null; if (s.id !== 'mt') sim.post(s, c.x, c.z, 11); } },
  call(sim, s, H) {
    s.bw120 = 0; s.bdT = sim.t + 8; s.gar = null; s.supp = null; if (s.id === 'mt') return; s.steps = []; s.step = s.path = null; for (const m of sim.ok(s)) m.hold = 0; H.go(sim, s, H.pt('부두', LP.x, LP.z), 'move', 1);
    // 보이는 적이 가까우면 연막을 치고 빠진다
    const c = sim.mid(s), e = E9(sim).filter(m => m.known && sim.t - (m.spotT ?? -99) < 15 && near(m, c) < 95).sort((a, b) => near(a, c) - near(b, c))[0], k = e && sim.ok(s).find(m => m.smk > 0); if (!k) return; k.smk--; const d = near(e, c), u = Math.min(.55, 15 / d), x = c.x + (e.x - c.x) * u, z = c.z + (e.z - c.z) * u; if (civs(sim).some(m => hyp(m.x - x, m.z - z) < 7)) return; sim.later(1.1, () => { M.smokes.push({ x, z, r: 8, end: sim.t + 32 }); sim.fx.push({ k: 'smoke', x, z, r: 8, sec: 32 }); }); sim.rec(s, '자체 판단', '연막을 치고 배로 물러남');
  },
  // 떠나는 순간 탑승 구역 안에 있는 대원과 차량은 함께 탄 것으로 본다
  sweep(sim, q, H) { let n = 0; for (const m of sim.men) if (!m.side && m.state === 'ok' && H.bd9(m.s) && !H.VH(m.s) && inZ(m, 1)) { m.state = 'off'; m.goal = m.path = m.tgt = m.anim = null; m.act = '승선 완료'; q.ab.push(m); n++; } for (const v of H.cars(sim)) if (inZ(v, 3)) { v.in30h = 1; v.bd30h = 0; if (v.men) v.st = 'in'; } if (n) sim.rec(null, '결과', `탑승 구역의 ${n}명이 마지막으로 올라탐`); },
  all: (sim, H) => !sim.men.some(m => !m.side && m.state === 'ok' && H.bd9(m.s) && !H.VH(m.s)) && !H.cars(sim).length,
  tick(sim, q, dt) {
    const c = q.clk; if (c < T0) return; say(sim, q); ship(sim, q); msl(sim, q);
  },
  // 추천 명령: 실제로 다음에 할 차례를 보여 준다
  tips(sim, q, H) {
    const A = sim.squads.filter(s => inf(s) && sim.ok(s).length > 1 && !s.wait9 && !s.coming), R = A.filter(s => !s.bd), on = A.filter(s => s.bd), L = [], O = R.slice().sort((a, b) => near(sim.mid(a), LP) - near(sim.mid(b), LP) + (b.id === 'rc') * 60 - (a.id === 'rc') * 60), nm = l => l.map(s => s.name).join(', '), up = last(q), rest = sim.squads.some(s => H.bd9(s) && sim.ok(s).length && !s.bd);
    if (up && (OUT - q.clk < 95 || R.length < 2 && rest)) return [{ p: 99, text: '전 부대 탑승', why: '배가 곧 떠난다' }];
    if (R.length > 1) { const k = on.length ? 1 : Math.ceil(R.length / 2); L.push({ p: 99, text: `${nm(O.slice(0, k))} 탑승`, why: '절반이 먼저 오른다' }); for (const s of O.slice(k, k + 2)) if (s.step?.act !== 'cover' && !s.cvP) { L.push({ p: 97, text: `${s.name} 엄호`, why: '남은 절반이 막는다' }); break; } L.push({ p: 95, text: '전 부대 탑승', why: '절반씩 차례로 오른다' }); }
    return L;
  }
};
const last = q => q.sh === 2 && q.clk >= IN, E9 = sim => sim.men.filter(m => m.side && m.state === 'ok');
// ---------- 대사: 배가 다가올 때 ----------
const say = (sim, q) => {
  const c = q.clk, D = q.sd120 ||= {}; const at = (k, t0, f) => { if (c >= t0 && !D[k]) { D[k] = 1; if (c < t0 + 25) f(); } };
  at('a', IN - 50, () => sim.hq(X.come, X.ship));
  at('b', IN - 41, () => { const L = sim.men.filter(m => !m.side && m.state === 'ok' && m.s.id !== 'mt' && !(m.sup > .5)).sort(() => Math.random() - .5); let n = 0; for (const m of L) { if (n > 2 || L.slice(0, 0).length) break; if (D['s' + m.s.id]) continue; D['s' + m.s.id] = 1; const w = X.cheer[n]; sim.later(n * 1.7, () => { if (m.state !== 'ok') return; m.sayT = -9; sim.shout(m, w, 1); }); n++; } });
  at('c', IN - 33, () => { if (sim.squads.filter(s => inf(s) && sim.ok(s).length > 1).length > 1) sim.hq(X.half, SER); });
};
// ---------- 상륙함 함포: 아군과 피난민에게서 떨어진, 보이는 적만 쏜다 ----------
const GP = c => [L0.x, SEA + 12.1, L0.z + far(c) - 31], own = (sim, x, z, r) => !sides(sim).some(m => hyp(m.x - x, m.z - z) < r) && !civs(sim).some(m => hyp(m.x - x, m.z - z) < r) && !(sim.tks || []).some(k => k.st !== 'dead' && hyp(k.x - x, k.z - z) < r) && !(sim.trucks || []).some(k => k.st !== 'dead' && k.st !== 'burn' && hyp(k.x - x, k.z - z) < r);
const ship = (sim, q) => {
  const c = q.clk, t = sim.t, g = V.gun; if (c < g.a || c > OUT) return; const w = q.sg120 ||= { yaw: Math.PI, pit: 0, nx: 0, rec: 0 }, [gx, gy, gz] = GP(c); w.by ||= gun9('해군 상륙함', '40mm 함포');
  if (w.t) { const o = w.t; if (o.state !== 'ok') w.t = null; else { w.want = Math.atan2(o.x - gx, o.z - gz); w.pw = Math.atan2(M.h(o.x, o.z) + 1 - gy, hyp(o.x - gx, o.z - gz)); } }
  if (t < w.nx) return; w.nx = t + .6;
  const see = o => M.los(gx, gy, gz, o.x, M.h(o.x, o.z) + 1.3, o.z) >= 0, K = [...E9(sim).filter(m => m.known && t - (m.spotT ?? -99) < 10), ...(sim.armor || []).filter(a => a.state === 'ok' && !a.dummy && a.known)], L = K.filter(o => { const d = hyp(o.x - gx, o.z - gz); return d > 34 && d < g.max && own(sim, o.x, o.z, o.ar ? 12 : g.own) && see(o); });
  if (!L.length) { w.t = null; return; } const v = o => L.filter(p => near(p, o) < 7).length + (o.ar ? 5 : 0) - near(o, LP) * .02, o = L.sort((a, b) => v(b) - v(a))[0]; w.t = o; w.want = Math.atan2(o.x - gx, o.z - gz);
  if (Math.abs(Math.atan2(Math.sin(w.want - w.yaw), Math.cos(w.want - w.yaw))) > .12) { w.nx = t + .25; return; }
  w.nx = t + g.gap + rnd(1.2); if (!q.gs120) { q.gs120 = 1; sim.hq(X.gun, X.ship); } w.sh = t;
  for (let i = 0; i < g.n; i++) { const x = o.x + gs() * g.sp, z = o.z + gs() * g.sp, d = hyp(x - gx, z - gz); sim.later(i * .22, () => { w.rec = sim.t; sim.fx.push({ k: 'shot', m: { x: gx, z: gz, side: 0, tr9: 4, i: -1, w: { g: 'mg', big: 1 }, s: w.by.s }, x, y: M.h(x, z) + .3, z, y0: gy + Math.sin(w.pit) * 3, hit: true, d, big: 2 }); });
    sim.later(i * .22 + d / 420, () => { if (!own(sim, x, z, 9)) return; const n0 = w.by.kills; sim.bw = '40mm 함포'; try { sim.blast(x, z, g.r, w.by, g.s); } finally { sim.bw = ''; } w.k = (w.k || 0) + w.by.kills - n0; for (const a of sim.armor) if (a.state === 'ok' && !a.dummy && !a.tank && !a.bk && sim.armorEdge(a, x, z) < 1.6 && (a.n120 = (a.n120 || 0) + 1) > 6) sim.armorDead(a, w.by, '40mm 함포'); }); }
};
// ---------- 호위함의 함대지 미사일: 한 번, 아군에게서 먼 적만 ----------
const aim9 = sim => { const E = [...E9(sim), ...(sim.armor || []).filter(a => a.state === 'ok' && !a.dummy)].filter(o => own(sim, o.x, o.z, V.msl.own)), L = []; for (;;) { const F = E.filter(o => !L.some(p => near(p, o) < 9)); if (!F.length || L.length >= V.msl.n) break; const v = o => F.filter(p => near(p, o) < 8).length + (o.ar ? 3 : 0); L.push(F.sort((a, b) => v(b) - v(a))[0]); } return [E.length, L]; };
const msl = (sim, q) => {
  const c = q.clk, t = sim.t, v = V.msl; if (q.ml120 === 'end') return; const Q = q.ml120;
  if (!Q) { if (c > v.b) { q.ml120 = 'end'; return; } if (c < v.a || t < (q.mn120 || 0)) return; q.mn120 = t + 1; const [n, L] = aim9(sim); if (n < 3) return; q.ml120 = { t0: t, by: gun9('해군 호위함', '함대지 미사일'), L: null }; sim.hq(X.msl, X.frig); sim.rec(null, '보고', '해군 호위함 함대지 미사일 발사'); return; }
  if (!Q.L) { if (t < Q.t0 + 5) return; const L = aim9(sim)[1]; if (!L.length) { if (t > Q.t0 + 40) q.ml120 = 'end'; return; } while (L.length < 2) L.push(L[0]); Q.L = L.map((o, i) => ({ o, x: o.x + (i && o === L[0] ? 6 : 0), z: o.z, t0: t + i * .9, t1: t + i * .9 + v.fly, sx: 330 + i * 9, sz: 640 })); return; }
  // 나는 동안 겨눈 적을 따라간다. 아군이 가까워지면 마지막으로 안전했던 곳으로 간다
  for (const r of Q.L) { if (r.dn) continue; if (r.o.state === 'ok' && own(sim, r.o.x, r.o.z, v.own - 6)) { r.x += cl(r.o.x - r.x, -.9, .9); r.z += cl(r.o.z - r.z, -.9, .9); } if (t >= r.t0) { const p = P9.mpos(r, t), b = P9.mpos(r, t - .08); sim.fx.push({ k: 'mtr120', x: p[0], y: p[1], z: p[2], bx: b[0], by: b[1], bz: b[2] }); }
    if (t >= r.t1) { r.dn = 1; if (!own(sim, r.x, r.z, 24)) { sim.rec(null, '보고', '미사일을 빈 곳으로 돌림'); continue; } const n0 = Q.by.kills; sim.bw = '함대지 미사일'; try { sim.blast(r.x, r.z, v.r, Q.by, v.s, 2); } finally { sim.bw = ''; } Q.k = (Q.k || 0) + Q.by.kills - n0; for (const a of sim.armor) if (a.state === 'ok' && !a.dummy && sim.armorEdge(a, r.x, r.z) < 4) sim.armorDead(a, Q.by, '함대지 미사일'); } }
  if (Q.L.every(r => r.dn)) { q.ml120 = 'end'; q.mk120 = Q.k || 0; sim.rec(null, '결과', `함대지 미사일 탄착, 적 ${Q.k || 0}명 제거`); sim.later(2.2, () => { if (!sim.over) sim.hq(X.hit, X.frig); }); }
};
// 미사일의 자리: 바다 쪽에서 높이 날아와 마지막에 내리꽂는다
P9.mpos = (r, t) => { const u = cl((t - r.t0) / (r.t1 - r.t0)), e = u, x = r.sx + (r.x - r.sx) * e, z = r.sz + (r.z - r.sz) * e, h = M.h(r.x, r.z); return [x, h + (30 + 62 * Math.sin(Math.min(1, u * 1.25) * Math.PI * .5)) * (u < .72 ? 1 : Math.max(0, 1 - ((u - .72) / .28) ** 1.7)), z]; };
// 명령: 배가 들어오는 동안에는 미리 차례를 정해 둘 수 있다
const ar0 = S.armorTick; S.armorTick = function (dt) { ar0.call(this, dt); const q = this.ms; if (q?.ab && !this.over && dt > 0) P9.tick(this, q, dt); const w = q?.sg120; if (w && dt > 0) { const a = w.want ?? Math.PI, d = Math.atan2(Math.sin(a - w.yaw), Math.cos(a - w.yaw)); w.yaw += cl(d, -1.1 * dt, 1.1 * dt); w.pit += cl((w.pw || 0) - w.pit, -.5 * dt, .5 * dt); } };
// 오스카는 동쪽 길로 들어온다. 바다 쪽과, 곧 적이 올 쪽은 뺀다
const ed0 = S.edges30i; if (ed0) S.edges30i = function () { const L = ed0.call(this); if (!Array.isArray(L)) return L; const c = this.ms?.clk ?? 0, W = [[394, 106, [270, 500, 610]], [207, 6, [165, 385, 385]], [6, 146, [60, 385, 500]]], bad = e => e.z > 210 ? 2 : W.some(([x, z, T]) => hyp(e.x - x, e.z - z) < 45 && T.some(t => c > t - 45 && c < t + 25)) ? 1 : 0; const g = L.filter(e => bad(e) < 2); return g.length ? g.sort((a, b) => bad(a) - bad(b) || (b.x > 380) - (a.x > 380) || a.s - b.s) : L; };
// 배에 오르는 중인 부대는 사람이 줄어든 것을 피해로 알고 후퇴를 건의하지 않는다
const pr0 = S.propose; S.propose = function (s, ...a) { if (s?.bd && this.ms?.ab && !this.over) return; return pr0.call(this, s, ...a); };
// ---------- 부대 칸의 글 ----------
const sc0 = G.specCard; G.specCard = (s, sim) => { const q = sim.ms; if (q?.ab && s.bd && !sim.over) { const l = sim.ok(s); if (!l.length) return s.men.some(m => m.act === '승선 완료') ? X.st.done : sc0?.(s, sim); if (s.hw?.in30h || s.id === 'kt' && sim.tks?.length && sim.tks.every(k => k.st !== 'ok')) return X.st.done; if (!last(q)) return X.st.rdy; if (s.bw120) return X.st.wait(s.bo120 || 1); const c = s.hw || (s.id === 'kt' && sim.tks?.find(k => k.st === 'ok')) || sim.mid(s); return hyp(c.x - LP.x, c.z - LP.z) < 12 ? X.st.up : X.st.go; } return sc0?.(s, sim); };
// ---------- 탑승 구역 표시: 땅 위의 넓은 원, 이름표, 작전 지도 ----------
const on = sim => sim.ms?.cm && !sim.over; let ring = null;
const mkRing = T => { const g = new T.Group(), Y = (x, z) => M.h(x, z) + .07, cz = z => Math.min(z, 206.4), disc = (a, b, col, op, n = 96, k = 1) => { const P = [], I = []; for (let j = 0; j <= k; j++) for (let i = 0; i <= n; i++) { const r = a + (b - a) * j / k, w = i / n * 6.28318, x = Z.x + Math.cos(w) * r, z = cz(Z.z + Math.sin(w) * r); P.push(x, Y(x, z), z); } for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, q = p + n + 1; I.push(p, p + 1, q, p + 1, q + 1, q); } const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(P, 3)); e.setIndex(I); const m = new T.Mesh(e, new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })); m.renderOrder = 3; g.add(m); return m; }; g.f = disc(0, Z.r - .6, 0x4aa8ff, .13, 96, 14); g.e = disc(Z.r - .6, Z.r, 0x4aa8ff, .9);
  { const E = []; for (let x = Z.x - Z.r + 2; x < Z.x + Z.r - 2; x += .001 + 2) { const d = Math.sqrt(Math.max(0, (Z.r - .3) ** 2 - (206.4 - Z.z) ** 2)); if (Math.abs(x - Z.x) < d) E.push(x); } const P = [], I = []; E.forEach((x, i) => { P.push(x, Y(x, 205.8), 205.8, x, Y(x, 206.4), 206.4); if (i) { const o = i * 2; I.push(o - 2, o, o - 1, o, o + 1, o - 1); } }); const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(P, 3)); e.setIndex(I); const m = new T.Mesh(e, g.e.material); m.renderOrder = 3; g.add(m); } return g; };
P9.ring = (sim, scene) => { if (!on(sim) && !G.warming120) { if (ring) ring.visible = false; return; } if (!ring) { ring = mkRing(G.THREE || window.THREE); scene.add(ring); } ring.visible = true; const k = .5 + .5 * Math.sin(performance.now() * .003); ring.e.material.opacity = .62 + .33 * k; ring.f.material.opacity = .10 + .05 * k; };
const mv0 = G.mapVeh; G.mapVeh = (g, sim, P, k) => { if (on(sim)) { const [x, y] = P(Z.x, Z.z), [a, b] = P(Z.x + Z.r, Z.z), r = hyp(a - x, b - y); g.save(); g.fillStyle = 'rgba(74,168,255,.20)'; g.strokeStyle = '#1f6fd0'; g.lineWidth = 2.4 * k; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); g.restore(); } return mv0?.(g, sim, P, k); };
// ---------- 미사일 연기와 불꽃 ----------
if (G.FX) { const e0 = G.FX.prototype.event; G.FX.prototype.event = function (e, cam) { if (e.k !== 'mtr120') return e0.call(this, e, cam); for (let i = 0; i < 3; i++) { const u = i / 3, x = e.x + (e.bx - e.x) * u, y = e.y + (e.by - e.y) * u, z = e.z + (e.bz - e.z) * u; this.add({ x: x + rnd(-.2, .2), y: y + rnd(-.2, .2), z: z + rnd(-.2, .2), vx: rnd(-.3, .3), vy: rnd(-.1, .3), vz: rnd(-.3, .3), s: .7, g: 1.5, l: rnd(2, 3.2), c: [.78, .78, .76], a: .5, k: 0 }); } this.add({ x: e.bx, y: e.by, z: e.bz, s: 1.3, g: 0, l: .09, c: [22, 12, 4], a: 1, k: 2 }); }; }
// ---------- 시작할 때 미리 준비: 처음 나오는 적 병사, 장갑차, 상륙함을 불러오는 화면 뒤에서 한 번 그려 둔다 ----------
G.warm120 = (frame, { sim, rig }) => {
  const men = sim.men, sq = sim.squads, ids = { ...sim.byId }, ar = sim.armor, en = sim.view.enemies, mq = sim.mdq, fx = sim.fx, r0 = { ...rig }, st = S.step, V0 = { ...sim.stats }, n9 = sim.n9;
  try {
    G.warming120 = 1; sim.step = () => { }; sim.men = men.slice(); sim.squads = sq.slice(); sim.armor = ar.slice(); sim.view.enemies = []; const c = { x: rig.tx ?? rig.x, z: rig.tz ?? rig.z }, D = [6, 14, 24, 38, 55, 80, 110, 150];
    for (const [i, k] of [.3, .55, .85].entries()) { const s = sim.add('w' + i, 1, k, 10, c.x, c.z); s.men.forEach((m, j) => { const a = rig.yaw + (i - 1) * .28 + (j % 3 - 1) * .05, d = D[j % 8] * (i % 2 ? 1 : .8) - 14; m.x = cl(c.x - Math.sin(a) * d, 4, M.MW - 4); m.z = cl(c.z - Math.cos(a) * d, 4, M.MD - 4); m.seen = m.known = true; m.spotT = 1e9; m.st = j % 3; if (j > 4 && j < 8 && !G.lite) G.fem29f?.(m, j + i); if (j === 8) m.fireT = sim.t; }); }
    frame(performance.now(), .016); frame(performance.now(), .016); for (const s of sim.squads.slice(sq.length)) for (const m of s.men) if (m.i % 4 === 0) m.state = 'dead'; frame(performance.now(), .016);
  } catch (e) { console.warn('warm120', e.message); } finally { G.warming120 = 0; delete sim.step; sim.men = men; sim.squads = sq; sim.byId = ids; sim.armor = ar; sim.view.enemies = en; sim.stats = V0; sim.fx.length = 0; men.forEach((m, i) => { m.i = i; }); Object.assign(rig, r0); }
  frame(performance.now(), .016);
};
})(window);
