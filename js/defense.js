// 방어 작전(강변 다리 방어)의 공세와 재정비, 크레모아, 대기갑 무기가 떨어졌을 때의 행정보급관 무전
(function (G) {
const S = G.Sim.prototype, M = G.M, hyp = Math.hypot, { clamp } = M, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), near = (a, b) => hyp(a.x - b.x, a.z - b.z), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), P4 = s => !s.side && /^p/.test(s.id);
// ---------- 크레모아 ----------
const REACH = 24, HALF = .6, BACK = 4.5;
const inArc = (c, m, r, h) => { const d = hyp(m.x - c.x, m.z - c.z); return d < r && (d < 1.5 || Math.abs(wrap(Math.atan2(m.x - c.x, m.z - c.z) - c.dir)) < h) ? d : -1; };
const killP = (c, e, d) => { const L = M.los(c.x, M.h(c.x, c.z) + .5, c.z, e.x, M.h(e.x, e.z) + (e.up || 0) + [1.1, .8, .35][e.st], e.z); return L < 0 || L > 1.6 ? 0 : (d < 9 ? .95 : d < 16 ? .78 : .5) * [1, .85, .55][e.st] * (1 - M.coverAt(e.x, e.z, c.x, c.z) * .5); };
const settled = (sim, s) => { const l = sim.ok(s); return l.length > 1 && (!s.step || s.step.act === 'defend') && !s.steps.length && l.filter(m => m.goal).length <= 1 && sim.t - s.contactT > 6; };
const gear0 = S.gearUp; S.gearUp = function () { gear0.call(this); this.clays = []; for (const s of this.squads) if (P4(s)) s.cl = s.cl0 = G.Co.clay(s.id, !!M.isC); if (M.isR) { this.k9T = 40; this.df = { ph: 'dep', w: 0, loseT: 0, heldT: 0, held: 0, restT: 0, wT: 0 }; } };
// 적이 올 쪽: 알고 있는 적, 방어전이면 다리의 아군 쪽 끝, 없으면 전장의 앞쪽
S.clayDir = function (s) {
  const c = this.mid(s), e = this.view.enemies.filter(e => !e.gone && hyp(e.x - c.x, e.y - c.z) < 120).sort((a, b) => hyp(a.x - c.x, a.y - c.z) - hyp(b.x - c.x, b.y - c.z))[0]; if (e) return Math.atan2(e.x - c.x, e.y - c.z);
  if (this.df) { const O = this.T.objective, d = hyp(O.x + 16 - c.x, O.y + 3 - c.z); return hyp(O.x - c.x, O.y - c.z) > 24 && d < 75 ? M.hdg + clamp(wrap(Math.atan2(O.x + 16 - c.x, O.y + 3 - c.z) - M.hdg), -.75, .75) : M.hdg; } return s.thr ? Math.atan2(s.thr.x - c.x, s.thr.z - c.z) : M.hdg;
};
// 다리 가까이에 배치한 분대는 다리에서 내려오는 길목을 겨눈다
const EXIT = M.isR && M.bridge ? (b => { const u = [Math.cos(b.r), -Math.sin(b.r)]; return { x: b.x + u[0] * b.l, z: b.z + u[1] * b.l, u }; })(M.bridge) : null;
S.clayExit = function (s, n, c) {
  const O = this.T.objective, u = EXIT.u, sd = (c.x - EXIT.x) * -u[1] + (c.z - EXIT.z) * u[0] < 0 ? -1 : 1, L = []; for (const [a, k] of [[5, 6], [1, 9], [9, 7], [4, 11], [12, 5], [8, 11]]) { const x = EXIT.x + u[0] * a - u[1] * k * sd, z = EXIT.z + u[1] * a + u[0] * k * sd, i = M.ci(x, z); if (L.length >= n) break; if (!M.walk[i] || M.wet[i] || M.bld[i] >= 0 || M.trenchG[i] || this.clays.concat(L).some(q => hyp(q.x - x, q.z - z) < 4)) continue; L.push({ x, z, dir: Math.atan2(O.x + u[0] * 8 - x, O.y + u[1] * 8 - z) }); } return L;
};
S.claySpots = function (s, n) {
  if (EXIT && this.df) { const c = this.mid(s), D = hyp(c.x - EXIT.x, c.z - EXIT.z); if (D < 42 && hyp(c.x - this.T.objective.x, c.z - this.T.objective.y) > 24) { const L = this.clayExit(s, n, c); if (L.length) return L; } }
  const c = this.mid(s), a = this.clayDir(s), F = this.men.filter(m => !m.side && m.state === 'ok'), L = []; for (let i = 0; i < n; i++) { let b = null, bs = -1e9; for (const r of [9, 11, 13, 7]) for (const k of n > 1 ? i ? [7, 9, 5] : [-7, -9, -5] : [0, 5, -5]) { const x = c.x + Math.sin(a) * r + Math.cos(a) * k, z = c.z + Math.cos(a) * r - Math.sin(a) * k, i9 = M.ci(x, z); if (x < 6 || z < 6 || x > (M.MW - 6) || z > (M.MD - 6) || !M.walk[i9] || M.wet[i9] || M.bld[i9] >= 0 || M.trenchG[i9]) continue; const q = { x, z, dir: a }; let v = -Math.abs(r - 10) * .3; for (const f of F) if (inArc(q, f, REACH, HALF + .1) >= 0) v -= 3; for (const d of [8, 15, 22]) { const X = x + Math.sin(a) * d, Z = z + Math.cos(a) * d; if (M.los(x, M.h(x, z) + .5, z, X, M.h(X, Z) + 1, Z) >= 0) v += 1; } if (v > bs) { bs = v; b = q; } } if (b) L.push(b); } return L;
};
S.clayLay = function (s) {
  const l = this.ok(s).filter(m => !m.task && !m.panic && !m.lead && !m.mg && m.state === 'ok'), n = Math.min(s.cl || 0, 2), Q = n ? this.claySpots(s, n) : []; if (!Q.length || !l.length) return 0; let k = 0; for (const q of Q) { const m = l.filter(m => !m.task).sort((a, b) => near(a, q) - near(b, q))[0]; if (!m) break; m.task = { k: 'clay', v: m, q, st: 0, t: this.t }; m.hold = 0; k++; } return k;
};
// 병사가 걸어가 땅에 꽂고 돌아온다
S.clayPut = function (m) {
  const k = m.task, q = k.q, t = this.t, s = m.s, stop = () => { m.task = m.anim = null; }; m.tgt = null; if (t - s.contactT < 2.5 && !k.hot || t - k.t > 40 || !(s.cl > 0)) { stop(); return; }
  if (!k.st) { m.st = 0; m.act = '크레모아 설치하러 가는 중'; if (near(m, q) > 1.4) { if (!m.goal) { if ((k.tr = (k.tr || 0) + 1) > 10) { stop(); return; } this.go(m, q.x - Math.sin(q.dir) * .7, q.z - Math.cos(q.dir) * .7, 2, m.act); } return; } m.goal = m.path = null; k.st = 1; k.t1 = t; return; }
  m.st = 1; m.anim = 'loot'; m.animT = t; m.face = q.dir; m.act = '크레모아 설치 중'; if (t - k.t1 < 4) return; s.cl--; this.clays.push({ ...q, s, t }); stop(); this.note(m, '크레모아를 설치했다'); if (s.ax !== undefined) this.go(m, s.ax, s.az, 2, '제자리로'); const w = this.clays.filter(c => c.s === s && !c.x9).length; if (!s.cl || w > 1) { s.clW = 0; this.rec(s, '완료', `크레모아 ${w}개 설치`); this.say(s, ['clayset'], 1, 'clayset', 25); }
};
// 폭발: 앞쪽 부채꼴로 쇠구슬이 퍼진다
S.clayBoom = function (c, by, how) {
  if (c.x9) return 0; c.x9 = 1; this.clays = this.clays.filter(q => q !== c); let n = 0; const E = this.men.filter(e => (e.state === 'ok' || e.state === 'down') && e !== by).map(e => [e, inArc(c, e, REACH + 4, HALF + .1)]).filter(q => q[1] >= 0); this.fx.push({ k: 'boom', x: c.x, z: c.z, s: 1, by }); if (this.stats) this.stats.clay = (this.stats.clay || 0) + 1;
  this.bw = '크레모아'; for (const [e, d] of E) { e.sup = Math.min(1, e.sup + .7); e.shock = this.t + 2; if (Math.random() < killP(c, e, d) * (d > REACH ? .3 : 1)) { const w = e.state === 'ok'; this.hurt(e, by, true); if (w && e.state !== 'ok' && e.side) n++; } } this.bw = ''; this.rec(c.s, '결과', `크레모아 격발 (${how}), ${n}명 쓰러뜨림`); return n;
};
const friendIn = (sim, c) => sim.men.some(m => !m.side && (m.state === 'ok' || m.state === 'down') && (inArc(c, m, REACH + 4, HALF + .15) >= 0 || hyp(m.x - c.x, m.z - c.z) < BACK));
const oper = (sim, c) => sim.ok(c.s).filter(m => !m.panic && hyp(m.x - c.x, m.z - c.z) < 50).sort((a, b) => near(a, c) - near(b, c))[0];
S.clayOk = function (s) { return this.clays.some(c => c.s === s && !friendIn(this, c) && oper(this, c)); };
S.clayTick = function () {
  const t = this.t; if (this.over) return;
  for (const c of this.clays.slice()) {
    if (t < (c.s.clT || 0)) continue; const E = this.men.filter(e => e.side && e.state === 'ok').map(e => [e, inArc(c, e, REACH, HALF)]).filter(q => q[1] >= 0); if (!E.length || !E.some(q => q[0].seen || q[1] < 12)) continue;
    // 지금 터뜨리면 쓰러질 만한 수를 어림한다. 적이 코앞까지 오면 적은 수라도 터뜨린다
    const v = E.reduce((a, [e, d]) => a + killP(c, e, d), 0), close = E.some(q => q[1] < 6), more = E.length < 3 && this.men.some(e => e.side && e.state === 'ok' && e.goal && !E.some(q => q[0] === e) && hyp(e.x - c.x, e.z - c.z) < REACH + 14); if (!(v >= 1.6 || v >= 1.15 && !more || close && v > .5)) continue; if (friendIn(this, c)) continue; const by = oper(this, c); if (!by) continue;
    c.s.clT = t + 1.6; this.shout(by, '크레모아!', 1); this.clayBoom(c, by, '분대 판단'); this.say(c.s, ['clayfire'], 1, 'clayfire', 8);
  }
  for (const s of this.squads) {
    if (!P4(s) || !s.cl0) continue; const d = this.df, dep = d && (d.ph === 'dep' || d.ph === 'rest'), c = this.mid(s);
    // 배치와 재정비 때는 자리를 옮기면 거두어 새 자리에 다시 설치한다
    if (dep) { const far = this.clays.filter(q => q.s === s && hyp(q.x - c.x, q.z - c.z) > 46); if (far.length && settled(this, s)) { this.clays = this.clays.filter(q => !far.includes(q)); s.cl += far.length; } if (s.cl > 0 && s.R && hyp(c.x - this.T.objective.x, c.z - this.T.objective.y) < 105) s.clW ||= t; }
    if (s.clW && s.cl > 0 && !s.men.some(m => m.task?.k === 'clay') && settled(this, s)) { s.clS = (s.clS || 0) + 1; if (s.clS > 6) { s.clS = 0; if (!this.clayLay(s) && (s.clN = (s.clN || 0) + 1) > 3) { s.clN = 0; s.clW = 0; if (!dep) this.fail(s, G.TX.clay.far); } } } else s.clS = 0;
  }
};
const AT = /크레모아|클레이모어|크레모어|크래모아/, FIRE = /터뜨|터트|터쳐|격발|폭파|눌러|발사|쏴|사용해|써\s*$/;
const base = G.parseOrder; G.parseOrder = (text, W, last) => {
  const t = G.canon(text); if (!AT.test(t)) return base(text, W, last); const all = W.squads.filter(s => P4(s) && W.ok(s).length), I = all.filter(s => t.includes(s.kn) || t.includes(s.name)).map(s => s.id), fire = FIRE.test(t), x = t.replace(AT, ' ').replace(/[1-4]\s*분대/g, ' '), P = fire ? null : G.placesOf(x, W)[0];
  const def = fire ? all.filter(s => W.clays?.some(c => c.s === s)).map(s => s.id) : [], ids = I.length ? I : /전\s*(?:분대|부대|원)/.test(t) || !last && !W.last ? all.map(s => s.id) : def.length ? def : [].concat(last || W.last).filter(i => /^p/.test(i)); return [{ ids: ids.length ? ids : all.map(s => s.id), steps: [{ act: fire ? 'clayfire' : 'clay', place: P || null }], spread: null, report: false }];
};
const say0 = G.sayStep; G.sayStep = (s, W) => s.act === 'clay' ? (s.place ? s.place.name + '에 ' : '') + '크레모아 설치' : s.act === 'clayfire' ? '크레모아 격발' : say0(s, W);
const asg0 = S.assign; S.assign = function (s, st, app, force) {
  const a = st[0]?.act; if (a !== 'clay' && a !== 'clayfire') return asg0.call(this, s, st, app, force); const T = G.TX.clay;
  if (a === 'clay') { if (!P4(s) || !(s.cl > 0)) return this.fail(s, T.no); s.clW = this.t; const p = st[0].place; if (p) asg0.call(this, s, [{ act: 'defend', place: p }], app, force); return; }
  const L = this.clays.filter(c => c.s === s); if (!L.length) return this.fail(s, T.none); const ok = L.filter(c => !friendIn(this, c)), by = ok.map(c => [c, oper(this, c)]).filter(q => q[1]); if (!by.length) return this.fail(s, ok.length ? T.none : T.fr); by.forEach(([c, m], i) => this.later(i * .7, () => { if (!friendIn(this, c)) this.clayBoom(c, m, '명령'); }));
};
const fill0 = S.filledUp; S.filledUp = function (s, L, k) { if (s.cl0) s.cl = Math.max(0, s.cl0 - this.clays.filter(c => c.s === s).length); return fill0.call(this, s, L, k); };
const lack0 = S.lack; S.lack = function (s) { return lack0.call(this, s) || !!s.cl0 && (s.cl || 0) + this.clays.filter(c => c.s === s).length < s.cl0; };
// ---------- 대기갑 무기가 없을 때 ----------
S.atLeft = function () { return this.squads.some(s => !s.side && (s.dr > 0 || s.c4 > 0) && this.ok(s).length) || this.men.some(m => !m.side && m.state === 'ok' && m.pz > 0) || this.drones.some(d => !d.foe && d.kind === 'strike'); };
S.atTick = function () { if (M.isC || this.over) return; const c = this.armor.some(a => a.state === 'ok' && a.known && !a.bk && !a.dummy); if (!c || this.atLeft()) { if (this.atLeft()) this.noAT = 0; return; } if (this.noAT) return; this.noAT = 1; if (this.trucks.some(k => k.st !== 'dead')) this.later(2.5, () => { if (!this.atLeft()) this.ser('tknoat'); }); };
const arm0 = S.armorTick; S.armorTick = function (dt) { arm0.call(this, dt); if (this.t >= (this.cl9 || 0)) { this.cl9 = this.t + .3; this.clayTick(); } if (this.t >= (this.at9 || 0)) { this.at9 = this.t + 1; this.atTick(); } };
// ---------- 방어전 ----------
if (M.isR) {
  const LOSE = 60, REST = 60, CAP = 170, D = { easy: 0, normal: 1, hard: 2 };
  // 공세마다 [분대 인원들], 기량. 장갑차는 두 번째에 한 대, 세 번째에 두 대
  const W = G.DFW = { n: [[[6, 5], [6, 6], [6, 6, 5]], [[7, 6], [7, 6, 6], [7, 7, 6]], [[7, 6, 6], [7, 7, 6], [7, 7, 7]]], k: [.25, .29, .345], ca: [.5, .5, .6], cars: [0, 1, 2] };
  const EDGE = [[7, 116], [8, 78], [8, 212], [8, 150], [8, 100]], STG = [[140, 128], [130, 96], [128, 196], [138, 160], [136, 112]], CARP = [[[122, 131], [106, 124], [60, 118]], [[132, 118], [112, 112], [50, 116]]];
  G.HOLD9 = LOSE;
  S.dfReady = function () { const d = this.df; if (!d || this.over || d.ph === 'wave') return false; if (d.ph === 'dep') { d.t0 = this.t; this.hq(G.HQ.dfgo); } this.dfWave(); return true; };
  S.dfWave = function () {
    const d = this.df, i = d.w++, O = this.T.objective, D3 = D[this.diff], N = W.n[D3][i], K = [0, 1, 2, 3, 4].sort(() => Math.random() - .5), S9 = []; Object.assign(d, { ph: 'wave', wT: this.t, loseT: 0, heldT: 0, held: 0, broke: 0 }); if (i) this.hq(G.HQ['dfw' + (i + 1)]);
    N.forEach((n, j) => { const e = EDGE[K[j]], g = STG[K[j]], p = M.nearWalk(e[0], e[1]), s = this.add('r' + this.squads.length, 1, W.k[D3], n, p[0], p[1]); s.rf = 1; s.wv = d.w; s.sent = true; s.caT = this.t; for (const m of s.men) { const w = M.nearWalk(m.x, m.z); m.x = w[0]; m.z = w[1]; m.i = this.men.indexOf(m); m.dir = Math.PI / 2; } s.steps = [{ act: 'attack', x: g[0], z: g[1], fast: 1 }, { act: 'attack', x: O.x + rnd(-4, 8), z: O.y + rnd(-5, 5), fast: 1 }, { act: 'defend', x: O.x, z: O.y, r: 15 }]; if (n > 5 && j % 2) { const m = s.men[n - 1]; m.rpg = 1; m.role = '발사관 사수'; m.rpT = 0; } S9.push(s); });
    d.n0 = S9.reduce((a, s) => a + s.men.length, 0); this.edN = i; const F = M.hdg + Math.PI;
    for (let c = 0; c < W.cars[i]; c++) { const p = this.carFit(8 + c * 2, c ? 100 : 114, F), P = CARP[c].map(q => this.carFit(q[0], q[1], F)).filter(Boolean); if (!p || !P.length) continue; const a = this.addArmor(p[0], p[1], F); a.P = P.length < 2 ? [P[0], P[0]] : P; a.pi = 1; a.aim *= W.ca[D3]; a.dir0 = F; a.mvT = this.t + 12 + c * 14; a.home = p; }
    const c = S9.map(s => this.mid(s)), q = [c.reduce((a, b) => a + b.x, 0) / c.length, c.reduce((a, b) => a + b.z, 0) / c.length]; this.ctrGo(S9, q, ['서']);
  };
  // 물리친 공세: 남은 적은 서쪽으로 달아나고, 장갑차도 물러난다
  S.dfFlee = function () {
    const d = this.df; d.broke = this.t; for (const s of this.squads) if (s.side && this.ok(s).length) { const c = this.mid(s), w = M.nearWalk(7, clamp(c.z, 20, 280)); s.steps = [{ act: 'move', x: w[0], z: w[1], fast: 1 }]; s.step = null; s.path = null; s.gar = null; s.roe = 'free'; s.flee = this.t; for (const m of s.men) { m.hold = 0; m.ctr = 0; } }
    for (const a of this.armor) if (a.state === 'ok' && a.home) { a.P = [a.home, a.home]; a.pi = 1; a.mvT = 0; a.path = null; a.turn = 0; if (a.on9) { a.turn = 0; } a.flee = this.t; }
  };
  S.dfGone = function () {
    const t = this.t; for (const s of this.squads) if (s.flee) for (const m of s.men) if (m.state === 'ok' && (m.x < 16 || t - s.flee > 45 && !m.seen || t - s.flee > 75)) { m.state = 'off'; m.seen = m.known = false; m.goal = m.path = m.tgt = null; m.ctr = 0; }
    for (const a of this.armor) if (a.flee && a.state === 'ok' && (a.x < 18 || t - a.flee > 45 && !a.seen || t - a.flee > 90)) { if (a.on9) this.armorPut(a, false); a.state = 'gone'; a.seen = a.known = false; a.path = null; const v = this.view.enemies.find(e => e.ar === a); if (v) { v.gone = true; v.goneT = -99; } }
  };
  const cmd0 = S.command; S.command = function () {
    const d = this.df; if (!d) return cmd0.call(this); const t = this.t, O = this.T.objective, dt = Math.min(1, t - (d.lt ?? t)); d.lt = t; if (this.k9T && !this.k9S && t >= this.k9T && !this.over) { this.k9S = 1; this.k9('aready'); } this.foeLaunch(); this.nin = [0, 0]; this.need = 5; this.stale(); if (this.over) return; this.dfGone();
    const fr = this.men.filter(m => !m.side && m.state === 'ok'), en = this.men.filter(m => m.side && m.state === 'ok'), inn = (l, r) => l.filter(m => hyp(m.x - O.x, m.z - O.y) < r).length, f = inn(fr, 22), e = inn(en.filter(m => !m.s.flee), 22); d.f = f; d.e = e;
    if (fr.filter(m => m.s.id !== 'mt' && !m.s.hv).length <= 4) return this.end(false, '중대가 전투력을 잃었습니다.');
    if (d.ph === 'rest') { d.restT -= dt; if (d.restT <= 0) this.dfWave(); return; } if (d.ph !== 'wave') return;
    // 다리를 빼앗긴 동안만 시간이 흐른다. 아군이 들어가 다투면 멈추고, 되찾으면 처음으로 돌아간다
    if (e >= 3 && !f) { d.heldT += dt; if (d.heldT > 4) { d.held = 1; d.loseT += dt; if (d.loseT > 5 && !d.lostS) { d.lostS = 1; this.hq(G.HQ.dflost); } } } else if (!e || f > e * 1.5) { if (d.held && d.lostS) this.hq(G.HQ.dfback); d.held = d.lostS = 0; d.heldT = d.loseT = 0; } else if (!d.held) d.heldT = 0;
    d.fight = f > 0 && e > 0; if (d.loseT >= LOSE) return this.end(false, G.TX.df.fail);
    if (!d.broke) { const L = en.filter(m => !m.s.flee).length, stray = t - d.wT > CAP && !e && !d.held && inn(en, 60) < 4; if (L <= Math.max(2, d.n0 * .22) || stray) this.dfFlee(); }
    // 재정비: 이번 공세를 물리쳤고 다리에 적이 없을 때만 시작한다
    if (d.broke && !d.held && !inn(en, 26) && t - d.broke > 3) { if (d.w >= W.n[0].length) return this.end(true, G.TX.df.end); d.ph = 'rest'; d.restT = REST; this.ctr = null; this.hq(G.HQ.dfrest); }
  };
  const send0 = S.send; S.send = function (text, via, H) { if (this.df && this.df.ph !== 'wave' && !this.over && /(?:준비|배치)\s*(?:를|가)?\s*(?:다\s*)?(?:완료|끝|됐|되었|마쳤)/.test(text)) { this.log('CO', '중대장', text); this.fx.push({ k: 'radio' }); this.stats.orders++; return void this.dfReady(); } return send0.call(this, text, via, H); };
  // 배치 때의 추천: 제방 두 곳과 다리 뒤, 관측 자리, 그리고 준비 완료
  S.dfTips = function (add) {
    const N = [['p1', '북쪽 제방', '방어'], ['p2', '남쪽 제방', '방어'], ['p3', '제방 마을', '방어'], ['p4', '배수장', '방어'], ['rc', '느티나무', '방어']]; let k = 0; N.forEach(([id, p, a], i) => { const s = this.byId[id]; if (!s || s.R || !this.ok(s).length) return; k++; add(90 - i, `${s.name} ${p} ${a}`, '배치'); }); add(k ? 60 : 95, G.TX.df.rdy, '배치를 마쳤을 때');
  };
  G.dfFilter = (sim, L) => { const d = sim.df; if (d.held) return L; L = L.filter(o => !/공격|점령|돌격|진입|전진|소탕|우회/.test(o.text) || /표적|드론|판처|C4|K9/.test(o.text)); if (d.ph === 'rest') L.push({ p: 40, text: G.TX.df.rdy, why: '재정비를 마쳤을 때' }); return L; };
  // 화면 위 띠: 빼앗긴 시간과 재정비 시간 가운데 하나만 보여 준다
  let rb = null; G.dfHud = (sim, $, set, dome) => {
    const d = sim.df, T = G.TX.df, C = $('cap'), H = G.DFW.n[0].length; if (!rb) { rb = document.createElement('button'); rb.id = 'rdy'; rb.type = 'button'; rb.onclick = e => { e.stopPropagation(); rb.blur(); sim.dfReady(); }; C.after(rb); }
    const wait = !sim.over && d.ph !== 'wave'; rb.classList.toggle('hide', !wait); set(rb, 'textContent', d.ph === 'rest' ? T.now : T.rdy); C.classList.toggle('hide', !!sim.over); if (sim.over) return;
    const l = Math.max(0, Math.ceil(LOSE - d.loseT)), r = Math.max(0, Math.ceil(d.restT)), X = d.ph === 'dep' ? ['go', T.dep, T.depS] : d.ph === 'rest' ? ['go bar', T.rest, T.restS(r), 1 - d.restT / REST] : d.held ? ['no bar', T.lost, d.fight ? T.fightS : T.lostS(l), d.loseT / LOSE] : d.fight ? ['few', T.fight, T.fightS] : d.broke ? ['go', T.clr, T.clrS] : ['go', T.w(d.w, H), T.wS];
    set(C, 'className', 'df ' + X[0]); set($('capt'), 'textContent', X[1]); set($('caps'), 'textContent', X[2]); $('capb').style.width = Math.round((X[3] || 0) * 100) + '%'; set($('capn'), 'textContent', ''); dome.material.uniforms.p.value = d.held ? d.loseT / LOSE : 0; dome.material.uniforms.m.value = d.held ? 2 : d.ph === 'wave' ? 1 : 0;
  };
}
// ---------- 땅에 꽂힌 크레모아 그림 ----------
let set9 = null; // 방어전 강평: 점령이 아니라 지킨 것을 말한다
if (M.isR) { const w = e => G.when9(e.t), J = G.josa; Object.assign(G.TX.rev, {
  big: ['적은 피해로 다리를 지켰다.', '다리를 지켰고 병력도 지켰다.'], win: ['다리는 지켰다.', '적의 공세를 모두 막고 다리를 지켰다.'], thin: ['다리는 지켰으나 병력 손실이 크다.', '다리는 지켰다. 피해가 지나치게 컸다.'],
  close: ['다리를 지키지 못했다. 적도 크게 잃었다.', '끝까지 버티지 못했다. 적의 손실도 크다.'], rout: ['다리를 지키지 못했고, 적에게 준 피해도 적다.', '방어선이 무너졌다. 적 전력은 거의 그대로다.'], stop: ['작전을 중지했다. 다리는 적에게 넘어갔다.', '병력을 물렸다. 다리는 지키지 못했다.'],
  tLoss: [e => `${w(e)}에 ${e.p}에서 ${e.u} ${e.n}명이 쓰러져 방어선에 틈이 생겼다.`, e => `${w(e)}에 ${e.u} ${e.n}명을 한꺼번에 잃은 것이 패인이다.`], tHit: [e => `${w(e)}에 ${J(e.u, '이', '가')} 적 ${e.n}명을 쓰러뜨려 공세를 꺾었다.`, e => `${w(e)}에 ${J(e.u, '이', '가')} ${e.p} 쪽 적 ${e.n}명을 제압해 고비를 넘겼다.`], tTank: [e => `${w(e)}에 적 장갑차를 부숴 공세를 꺾었다.`, e => `${w(e)}에 ${e.p} 쪽 장갑차를 부순 것이 컸다.`],
  cWin: ['지난번에 빼앗긴 다리를 이번에는 지켰다.'], cLost: ['지난번에 지킨 다리를 이번에는 빼앗겼다.'], gRecon: [n => `${J(n, '을', '를')} 앞세워 적이 오는 쪽을 먼저 살폈다.`], gFast: [t => `${t} 만에 적의 공세를 모두 막았다.`], gCtr: [n => `몰려온 적 ${n}명을 막아 냈다.`],
  bAbort: ['다리를 적에게 남겨 두고 물러났다.'], bRecon: ['적이 오는 쪽을 살피지 않고 공세를 맞았다.'], bSmoke: ['연막을 쓰지 않아 진지가 그대로 드러났다.'], bLost: [(q, n) => `${q}에서만 ${n}명이 전사했다. 한 진지에 오래 두었다.`, (q, n, a) => `${q} ${a}명 가운데 ${n}명이 전사했다. 교대가 늦었다.`],
  nTime: ['다리가 위험하면 두 부대를 함께 보내라.'], nRecon: ['배치할 때 시에라를 앞이 트인 곳에 둬라.'], nSmoke: ['사격이 몰리는 진지 앞에 연막을 쳐라.'], nIdle: [q => `${q}도 배치할 때 자리를 정해 줘라.`], nDead: ['재정비 시간에 부상자를 뒤로 보내고 진지를 바꿔라.', '참호와 제방에서 벗어나지 않게 해라.'] }); }
G.clayDraw = (sim, scene) => {
  if (!sim.clays?.length && !set9) return; const T = THREE; if (!set9) { set9 = []; const od = new T.MeshStandardMaterial({ color: 0x4b5433, roughness: .85 }), st = new T.MeshStandardMaterial({ color: 0x22241f, roughness: .7 }), body = new T.CylinderGeometry(.3, .3, .13, 12, 1, false, -.52, 1.04), leg = new T.CylinderGeometry(.008, .008, .16, 5); set9.mk = () => { const g0 = G.GearFit?.prop('clay', 1.5); if (g0) { scene.add(g0); return g0; } const g = new T.Group(), b = new T.Mesh(body, od); b.position.set(0, .2, -.23); g.add(b); for (const s of [-1, 1]) for (const k of [-1, 1]) { const l = new T.Mesh(leg, st); l.position.set(s * .08, .06, .04 + k * .035); l.rotation.x = k * .4; g.add(l); } const f = new T.Mesh(new T.CylinderGeometry(.012, .012, .05, 6), st); f.position.set(.06, .285, .03); g.add(f); g.scale.setScalar(1.35); g.traverse(o => { o.castShadow = true; }); scene.add(g); return g; }; }
  sim.clays.forEach((c, i) => { const g = set9[i] ||= set9.mk(); g.visible = true; g.position.set(c.x, M.h(c.x, c.z), c.z); g.rotation.y = c.dir; }); for (let i = sim.clays.length; i < set9.length; i++) set9[i].visible = false;
};
})(window);
