// 11.28: 쉬운 첫 전투 둘(버들못, 사과골)의 규칙, 숨어서 시작하기, 우리가 온 것을 모르는 적
(function (G) {
const M = G.M, S = G.Sim.prototype, Co = G.Co, hyp = Math.hypot, rnd = (a, b) => a + Math.random() * (b - a), near = (a, b) => hyp(a.x - b.x, a.z - b.z);
const FB = G.FB28.U, CALM = { pond: 9, apple: 9, town: 2 }; // 들킨 뒤 싸움터로 모여드는 분대 수
G.FB28.calm = op => !!CALM[op];
Object.assign(G.DF8.normal, { pond: { md: 0, mix: [1, 0], k: .5 }, apple: { md: 0, mix: [1, 0], k: .55 } }); Object.assign(G.DF8.hard, { pond: { md: 0, mix: [.8, .2], k: .66 }, apple: { md: .2, mix: [.7, .3], k: .7 } });

// ---------- 숨어서 시작: 분대마다 시작선 가까이의 나무, 덤불, 둔덕 뒤에 엎드리거나 앉아 있다 ----------
S.hide28 = function () {
  const P30 = M.N9?.SP?.start30h; if (P30) { /* 30h 갈매포: 부두의 컨테이너와 모래주머니 벽 뒤에 나뉘어 있다 */ for (const id in P30) { const s = this.byId[id], [x, z, g, E] = P30[id]; if (!s) continue; s.men.forEach((m, i) => { const w = M.nearWalk(x + (i & 1) * (E ? -1.5 : 1.5), z + (i - (s.men.length - 1) / 2) * g); m.x = w[0]; m.z = w[1]; m.goal = m.path = null; m.st = 1; m.dir = m.face = E ? Math.PI / 2 : -Math.PI / 2; m.act = '엄폐하고 대기'; }); const c = this.mid(s); s.ax = c.x; s.az = c.z; s.hid28 = 1; } return; }
  const O = this.T.objective, U = []; for (const [id, r] of [['p1', -17], ['p2', -2], ['p3', 21], ['rc', -31], ['p4', 34]]) {
    const s = this.byId[id]; if (!s) continue; const [cx, cz] = M.hl(0, r), L = [];
    for (let f = -9; f <= 9; f++) for (let k = -10; k <= 10; k++) { const x = cx + f, z = cz + k, q = M.ci(x, z); if (!M.walk[q] || M.wet[q] || M.trenchG[q] || M.pavD(x, z) < 4 || this.inb({ x, z }) >= 0) continue; L.push([x, z, M.coverAt(x, z, O.x, O.y) * 7 - hyp(f, k) * .45 + Math.random()]); }
    L.sort((a, b) => b[2] - a[2]); for (const m of s.men) { const p = L.find(p => U.every(u => hyp(u[0] - p[0], u[1] - p[1]) >= 2.2)); if (!p) continue; U.push(p); m.x = p[0]; m.z = p[1]; m.goal = m.path = null; m.st = 1; m.dir = m.face = Math.atan2(O.x - m.x, O.y - m.z); m.act = '숨어서 대기'; }
    const c = this.mid(s); s.ax = c.x; s.az = c.z; s.hid28 = 1;
  }
};
// 명령을 받거나 공격받기 전에는 숨은 자리에서 움직이지 않는다
const po0 = S.post; S.post = function (s, ...a) { if (s.hid28 && !s.step && !s.steps.length && this.avgSup(s) < .1 && !s.men.some(m => m.state === 'down')) return; s.hid28 = 0; return po0.call(this, s, ...a); };

// ---------- 첫 전투: 정해진 분대만 나가고, 증원과 추가 장비가 없다 ----------
const trim = (sim, U) => { for (const s of sim.squads) if (!s.side && !U.includes(s.id)) { s.men = []; s.out9 = 1; s.dr = s.c4 = s.he = s.sm = s.th = 0; s.steps = []; s.step = null; } sim.squads = sim.squads.filter(s => !s.out9); sim.men = sim.men.filter(m => m.side || !m.s.out9); sim.men.forEach((m, i) => { m.i = i; }); sim.atgm = []; sim.arty1 = 0; sim.noK9 = 1; sim.k9S = 1; sim.gun.up = 0; G.P3 = U.filter(u => /^p/.test(u)); sim.res = sim.res2 = null; sim.ca = 1e9; sim.reinforce = sim.foeLaunch = () => { }; sim.nd28 = 1; sim.hSaid = 1; };
const gear0 = S.gearUp; S.gearUp = function (...a) { const r = gear0.apply(this, a), U = FB[M.op]; if (U) trim(this, U); if (!M.isC && !this.squads.some(s => s.id === 'mt')) { this.gun.st = 'move'; this.gun.up = 0; } /* 빅터가 없는 작전에는 포를 그리지 않는다 */ if (CALM[M.op] && !this.so) rest(this); return r; };
const cmd0 = S.command; S.command = function () {
  if (!this.nd28 || this.over) return cmd0.call(this); const h = this.holdT; cmd0.call(this); if (this.over) return; if (this.holdT > h) this.holdT += 3;
  const en = this.men.filter(m => m.side && m.state === 'ok'); if (en.length && en.length <= 2 && this.al28 && this.t - this.al28.t > 25) for (const m of en) this.surrender(m);
  if (!en.length || this.holdT >= 60) this.end(true, G.josa(this.T.objective.name, '을', '를') + ' 점령했습니다.');
};
if (FB[M.op] && G.document) { const e = document.createElement('style'); e.textContent = '#tkb,#arty,#tkp{display:none!important}'; document.head.append(e); } // 첫 전투에서는 트럭과 자주포 칸을 숨겨 볼 것을 줄인다
// 첫 전투에서는 아무도 죽지 않는다. 가장 심해도 중상이고, 다음 작전 전에 모두 낫는다
const die0 = S.die; S.die = function (e, why) {
  if (!this.nd28 || e.side) return die0.call(this, e, why); if (e.state === 'down') { e.bleed = 1e6; return; } if (e.state !== 'ok') return;
  e.state = 'down'; e.hp = 20; e.bleed = 1e6; e.lite = 1; e.stable = false; e.act = '중상, 출혈 중'; e.tgt = e.goal = e.path = null; if (e.task) { e.task.v.drag = false; e.task = null; } e.panic = 0; e.anim = e.lock = e.cl = e.cb = null; e.fallT = this.t; this.note(e, '중상을 입고 쓰러졌다'); this.say(e.s, [['cas', e.name.slice(1)]], 0, 'cas', 12);
};
const fate0 = Co.fate; Co.fate = sim => { if (sim.nd28) for (const m of sim.men) if (m.co && m.state === 'down') m.stable = true; return fate0(sim); };

// ---------- 적은 우리가 온 것을 모른다: 몇 명씩 흩어져 쉬거나 경계를 선다 ----------
const REST = ['sit', 'sit', 's1', 's3', 's4', 'k1'], SENT = ['s2', 'stand', 's4'];
function rest(sim) {
  const H = M.OP.hq, used = []; const spot = (x, z, r) => { let b = null, bs = 1e9; for (let i = 0; i < 40; i++) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * r, X = x + Math.sin(a) * d, Z = z + Math.cos(a) * d, q = M.ci(X, Z); if (!M.walk[q] || M.wet[q] || sim.inb({ x: X, z: Z }) >= 0 || used.some(u => hyp(u[0] - X, u[1] - Z) < 1.1)) continue; if (d < bs) { bs = d; b = [X, Z]; } if (i > 8 && b) break; } return b || M.nearWalk(x, z); };
  for (const s of sim.squads) {
    if (!s.side || s.hv) continue; const p = s.loop ? { x: s.men[0].x, z: s.men[0].z } : { x: s.step.x, z: s.step.z }; s.post28 = { x: p.x, z: p.z, r: s.step?.r || 10 }; if (s.loop) s.wk28 = s.steps.map(q => [q.x, q.z]); s.calm = 1; s.wi = 0; s.gar = null; s.loop = false; s.steps = []; s.step = null;
    const L = s.men, put = (m, x, z, dir, po, R) => { m.x = x; m.z = z; m.up = 0; m.goal = m.path = m.tgt = m.cb = m.tr = null; m.st = 0; m.dir = m.face = dir; m.cmd = po; m.sus = 0; m.R28 = R; m.act = R > 40 ? '경계 근무' : '휴식'; used.push([x, z]); }, toH = Math.atan2(H[0] - p.x, H[1] - p.z);
    if (s.wk28) { L.forEach((m, i) => { const q = spot(p.x + i * .8, p.z + i * 1.4, 2); put(m, q[0], q[1], toH, null, 48); }); continue; }
    const ns = L.length > 4 ? 2 : 1; L.slice(0, ns).forEach((m, i) => { const a = toH + (i ? 2.4 : rnd(-.7, .7)), q = spot(p.x + Math.sin(a) * 6, p.z + Math.cos(a) * 6, 4); put(m, q[0], q[1], a, SENT[(m.i + i) % 3], 58); });
    const Q = L.slice(ns); for (let k = 0; k < Q.length; k += 3) { const g = Q.slice(k, k + 3), a = Math.random() * 6.283, c = spot(p.x + (k ? Math.sin(a) * 9 : 0), p.z + (k ? Math.cos(a) * 9 : 0), 5); g.forEach((m, i) => { const b = i / g.length * 6.283 + a, q = spot(c[0] + Math.sin(b) * 1.3, c[1] + Math.cos(b) * 1.3, .9); put(m, q[0], q[1], g.length > 1 ? Math.atan2(c[0] - q[0], c[1] - q[1]) : a, REST[(m.i + i) % REST.length], 32); }); }
  }
}
// 깨어남: 가까운 적은 놀라 몇 초를 허둥대고, 먼 적은 차례로 모여든다
const wake = (sim, s, hit) => { if (!s.calm) return; const t = sim.t, A = sim.al28, P = s.post28; s.calm = 0; s.contactT = t; for (const m of s.men) { m.cmd = null; m.goal = m.path = null; m.act = '전투 준비'; if (m.state === 'ok' && hit) m.srp = Math.max(m.srp || 0, t + rnd(1.5, 3)); } const d = hyp(A.x - P.x, A.z - P.z), def = { act: 'defend', x: P.x, z: P.z, r: P.r }; s.pt = -99; if (s.go28 && d > 45) { const k = (d - 28) / d, w = M.nearWalk(P.x + (A.x - P.x) * k, P.z + (A.z - P.z) * k); s.steps = [def]; s.step = { act: 'attack', x: w[0], z: w[1], fast: 1 }; } else s.step = def; const L = sim.leader(s); if (L) sim.shout(L, hit ? '습격이다! 흩어지라!' : '놈들이다, 엎디라!', 1); };
S.alarm28 = function (x, z) {
  if (this.al28) return; const t = this.t; this.al28 = { t, x, z }; const L = this.squads.filter(s => s.calm).map(s => [s, hyp(s.post28.x - x, s.post28.z - z)]).sort((a, b) => a[1] - b[1]); let n = 0;
  for (const [s, d] of L) { s.wT28 = t + (d < 45 ? rnd(.2, 1) : Math.min(25, 3 + d / 14 + rnd(0, 5) + n * 2)); if (d >= 45 && n++ < CALM[M.op]) s.go28 = 1; }
  for (const s of this.squads) if (!s.side && !(this.by16?.st === 'go' && this.by16.s === s) /* 11.29 우회로로 숨어 가는 분대는 다른 곳의 총성에도 계속 숨는다 */ && (s.step?.snk || s.rdy || s.roe === 'stealth')) { s.found = t; if (s.roe === 'stealth') s.roe = 'free'; } // 총성이 나면 조심할 까닭이 없다
};
const look = (sim, m) => { // 졸거나 떠드는 적은 눈앞만, 보초는 앞쪽을 본다
  let w = 0, E = null; for (const e of sim.men) { if (e.side || e.state !== 'ok') continue; const d = near(m, e); if (d > m.R28) continue; const c = ((e.x - m.x) * Math.sin(m.dir) + (e.z - m.z) * Math.cos(m.dir)) / (d || 1); if (d > 8 && c < .35) continue; const L = M.los(m.x, M.h(m.x, m.z) + 1.5, m.z, e.x, M.h(e.x, e.z) + [1.5, .9, .35][e.st], e.z); if (L < 0 || L > 1.6) continue; const v = (1.05 - d / m.R28) * (e.mv ? 1.3 : .5) * (e.s.sn9 || 1) * [1, .65, .35][e.st] * (1 - M.coverAt(e.x, e.z, m.x, m.z) * .6) * (d < 10 ? 2.5 : 1); if (v > w) { w = v; E = e; } }
  m.sus = Math.max(0, (m.sus || 0) + (w ? w * (sim.nd28 ? .08 : .17) : -.05)); if (m.sus > 1 && E) { sim.alarm28(E.x, E.z); wake(sim, m.s, 1); sim.say(E.s, ['found'], 1, 'found', 30); }
};
const man0 = S.man; S.man = function (m, dt) {
  if (!m.side || !m.s.calm || m.state !== 'ok') return man0.call(this, m, dt); const s = m.s;
  if (m.sup > .04 || this.over) { if (!this.over) this.alarm28(m.x, m.z); if (this.al28) wake(this, s, 1); return man0.call(this, m, dt); }
  if ((m.look -= dt) < 0) { m.look = .42; look(this, m); if (!s.calm) return; } if (m.seen && this.t - m.spotT > 4.5) { m.seen = false; m.ex = .4; }
  if (m.goal) this.move(m, dt); else { m.mv = 0; m.spd = 0; if (s.wk28 && s.men.every(q => !q.goal || q.state !== 'ok') && this.t > (s.wkT || 0)) { if (s.wkT) { s.wi = (s.wi + 1) % s.wk28.length; const p = s.wk28[s.wi]; s.men.forEach((q, i) => { if (q.state === 'ok') this.go(q, p[0] + i * .9, p[1] + i * 1.3, 0, '순찰'); }); } s.wkT = this.t + rnd(6, 12); } }
};
const brain0 = S.brain; S.brain = function (s) { if (!s.calm) return brain0.call(this, s); if (this.al28 && this.t >= s.wT28) wake(this, s, near(this.mid(s), this.al28) < 45); };
const hurt0 = S.hurt; S.hurt = function (e, by, ...a) { if (e.side && e.s.calm) { this.alarm28(e.x, e.z); wake(this, e.s, 1); } return hurt0.call(this, e, by, ...a); };
// 총성: 그냥 쏘면 250m, 소음기를 달면 45m까지 들린다. 폭발은 어디서나 들린다
const step0 = S.step; S.step = function (dt) {
  const r = step0.call(this, dt); if (this.al28 || !CALM[M.op] || this.t < (this.e28 || 0)) return r; this.e28 = this.t + .3; const C = this.men.filter(m => m.side && m.s.calm && m.state === 'ok'); if (!C.length) return r;
  for (const m of this.men) if (!m.side && m.fireT > 0 && this.t - m.fireT < .6) { const R = m.s.rg?.sup ? 45 : 250, c = C.find(e => near(e, m) < R); if (c) { const T = m.tgt || C.sort((a, b) => near(a, m) - near(b, m))[0]; this.alarm28(T.x, T.z); break; } } return r;
};
const blast0 = S.blast; S.blast = function (x, z, ...a) { const r = blast0.call(this, x, z, ...a); if (!this.al28 && this.squads.some(s => s.calm)) this.alarm28(x, z); return r; };
// 적이 모르는 동안은 기습하거나 사격을 명령받은 분대만 쏜다
const GO = new Set(['firefree', 'pzf', 'c4', 'cover', 'suppress', 'snipe', 'nade', 'drone', 'assault']);
const sh0 = S.shoot; S.shoot = function (m, dt) { if (!m.side && !this.al28 && CALM[M.op] && !m.s.go28f && this.squads.some(s => s.calm)) { m.burst = 0; return; } return sh0.call(this, m, dt); };
const am0 = S.ambush9; S.ambush9 = function (s, p) { s.go28f = 1; return am0.call(this, s, p); };
// 적이 모르는 동안 분대는 시키지 않아도 조용히 다가간다
const as0 = S.assign; S.assign = function (s, st, app, fc) {
  if (!s.side && /^p\d/.test(s.id) && !this.al28 && Array.isArray(st) && this.squads.some(q => q.calm)) st = st.flatMap(q => q && ['move', 'attack'].includes(q.act) && !q.fast && (q.place || q.x !== undefined) ? [{ ...q, quiet: 1 }] : q?.act === 'clear' && !q.fast && q.place ? [{ act: 'attack', place: q.place, name: q.name, quiet: 1 }, q] : [q]); /* 건물을 치라는 명령도 먼저 조용히 다가가 기습한 뒤 들어간다 */ if (!s.side && Array.isArray(st)) s.go28f = s.pR && st.some(q => q && (GO.has(q.act) && !q.unit || q.act === 'attack' && q.fast)) ? 1 : 0; return as0.call(this, s, st, app, fc);
};
// 다가가는 길목에 적이 먼저 나타나면, 코앞까지 걸어가지 않고 그 적부터 기습한다
const sn0 = S.sneakTick; S.sneakTick = function (s, q, c, l) {
  if (!this.al28 && !s.found && s.calm === undefined && this.squads.some(o => o.calm)) { let e = null, bd = 40; for (const v of this.view.enemies) { if (v.gone || v.ar) continue; const d = Math.min(...l.map(m => hyp(m.x - v.x, m.z - v.y))); if (d < bd && l.some(m => { const L = M.los(m.x, M.h(m.x, m.z) + 1.2, m.z, v.x, M.h(v.x, v.y) + 1.1, v.y); return L >= 0 && L < 1.7; })) { bd = d; e = v; } }
    if (e && hyp(e.x - q.x, e.y - q.z) >= 55) { const { x, z, name } = q; q.x = e.x; q.z = e.y; const r = sn0.call(this, s, q, c, l); q.x = x; q.z = z; if (r && s.steps[0]?.act === 'attack') s.steps[0] = { act: 'attack', x, z, name }; return r; } }
  return sn0.call(this, s, q, c, l);
};

// ---------- 한꺼번에 쓰러지는 것을 막는다: 트인 곳에서 4초 안에 둘을 잃으면 나아가기를 멈추고 엎드리거나 숨은 뒤, 연막을 청하고 중대장의 명령을 기다린다 ----------
const hu28 = S.hurt; S.hurt = function (e, by, ...a) {
  const ok = e.state === 'ok', r = hu28.call(this, e, by, ...a), s = e.s, t = this.t; if (!ok || e.state === 'ok' || e.side || M.isC || this.over || !/^p\d/.test(s.id)) return r;
  const L = s.h28 = (s.h28 || []).filter(x => t - x < 4); L.push(t); const q = s.step; if (L.length < 2 || s.brk > t || t - (s.brk || -99) < 12 || s.gar != null || !q || q.act === 'retreat' || !this.ok(s).length) return r;
  const c = this.mid(s), T = (by && by.side ? by : s.thr) || { x: c.x + Math.sin(M.hdg) * 50, z: c.z + Math.cos(M.hdg) * 50 }, d = T ? hyp(T.x - c.x, T.z - c.z) : 50; if (d < 6) return r; s.brk = t + 9; this.stats.brk = (this.stats.brk || 0) + 1; if (s.mf) this.manEnd(s); s.path = null;
  for (const m of this.ok(s)) { if (m.task || m.cl || m.lock || m.cb) continue; m.goal = m.path = null; m.mfm = 0; if (M.coverAt(m.x, m.z, T.x, T.z) < .4) this.cover(m, m.x, m.z, 7, T, '엎드려 응사'); if (m.goal && hyp(m.goal.x - m.x, m.goal.z - m.z) > 8) m.goal = null; if (!m.goal) m.st = 2; }
  s.pinS = t; this.say(s, ['pin'], 1); this.rec(s, '자체 판단', '몇 초 사이에 둘을 잃어 전진을 멈추고 엄폐. 연막이나 후퇴 명령을 기다림'); return r;
};
const br28 = S.brain; S.brain = function (s) {
  // 이동하다 코앞(22m)에서 적을 보면 지나치지 않고 숨어서 그 적부터 쏜다
  const k = s.step; if (!s.side && !M.isC && k?.act === 'move' && !k.snk && !k.quiet && !k.fast && /^p\d/.test(s.id) && !['hold', 'avoid', 'stealth'].includes(s.roe) && !(s.brk > this.t) && (k.st28 || 0) < 3) { let b = null, bd = 22; for (const m of this.ok(s)) for (const [e, d] of m.vis) if (e.state === 'ok' && e.side && d < bd) { bd = d; b = e; } if (b) { k.st28 = (k.st28 || 0) + 1; s.brk = this.t + 5; s.path = null; s.thr = { x: b.x, z: b.z, t: this.t }; for (const m of this.ok(s)) if (!m.task && !m.cl && !m.lock && !m.cb) { m.goal = m.path = null; this.cover(m, m.x, m.z, 5, b, '엄폐해 사격'); if (m.goal && hyp(m.goal.x - m.x, m.goal.z - m.z) > 6) m.goal = null; } this.rec(s, '자체 판단', '길목에서 적과 마주쳐 이동을 멈추고 그 적부터 사격'); } }
  if (s.brk > this.t && s.step && s.step.act !== 'retreat') { s.contactT = this.t; for (const m of this.ok(s)) if (!m.goal && !m.task && !m.cl && !m.lock) m.st = M.coverAt(m.x, m.z, s.thr?.x ?? m.x, s.thr?.z ?? m.z) > .5 ? 1 : 2; s.supp = s.thr ? { x: s.thr.x, z: s.thr.z, end: this.t + 1 } : s.supp; return; } return br28.call(this, s); };
const as28 = S.assign; S.assign = function (s, ...a) { s.brk = Math.min(s.brk || 0, this.t); return as28.call(this, s, ...a); };

// 추천 명령: 적이 모르는 동안은 조용히 다가가는 명령만 권한다. 첫 전투에서는 분대마다 칠 곳을 하나씩 짚어 준다
const TIP = { pond: ['알파 초소 공격', '브라보 관리소 공격'], apple: ['시에라 사과골 정찰', '알파 정자나무 공격', '브라보 선별장 공격', '찰리 마을 회관 공격'] };
if (G.Advisor) { const A = G.Advisor.prototype, b0 = A.build; A.build = function () {
  const r = b0.call(this), s = this.sim; if (s.al28 || s.over || !CALM[M.op] || !s.squads.some(q => q.calm)) return r; const L = this.list.filter(o => !/드론|판처|C4|유탄|수류탄|사격|포격|연막|돌격|제압/.test(o.text));
  const T = (TIP[M.op] || []).filter(t => !this.sent.has(t) && !s.hist.some(h => h.text === t)).map((text, i) => ({ p: 200 - i, text, why: '' })); return this.list = [...T, ...L.filter(o => !T.length || o.p >= 130)];
}; }
})(window);
