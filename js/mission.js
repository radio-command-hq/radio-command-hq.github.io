// 6~10단계 임무 규칙: 구출, 호송, 야간 파괴, 철수 엄호, 결전. 승패, 명령, 추천 명령, 화면 위 띠를 맡는다
(function (G) {
const M = G.M, OP = M.op, N9 = M.N9, SP = N9?.SP; if (!SP || !G.MSN?.[OP]) return;
const S = G.Sim.prototype, T = G.TX.ms[OP], H = G.HQ, SER = { name: '행정보급관', vo: 'ser' }, hyp = Math.hypot, { clamp, mix } = M, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), near = (a, b) => hyp(a.x - b.x, a.z - b.z), HQ = { x: M.OP.hq[0], z: M.OP.hq[1] };
const at = n => M.places.find(p => p.name === n), pt = (n, x, z) => { const p = at(n); return x === undefined ? { ...p } : { ...p, x, y: z }; }, D = s => ({ easy: 0, normal: 1, hard: 2 })[s.diff], DN = ['북', '북동', '동', '남동', '남', '남서', '서', '북서'], dirOf = (dx, dz) => DN[Math.round((Math.atan2(dx, -dz) + 6.2832) / .7854) % 8];
const inf = s => !s.side && s.id !== 'mt' && s.id !== 'kt' && !s.hv, foot = sim => sim.men.filter(m => !m.side && m.state === 'ok' && !m.pl && inf(m.s)), foes = sim => sim.men.filter(m => m.side && m.state === 'ok'), inn = (L, x, z, r) => L.filter(m => hyp(m.x - x, m.z - z) < r), busy = (sim, s) => sim.t - s.contactT < 5 || sim.avgSup(s) > .35;
// 세기: 난이도마다 [쉬움, 보통, 어려움]. 균형을 맞출 때 여기만 고친다
const B = G.MSB = { cut: { valley: [.5, .58, .85], pass: [.32, .38, .7], mine: [.36, .42, .7], port: [.42, .5, .75], city: [.25, .27, .5] }[OP], eK: { valley: [-.25, -.21, -.13], pass: [-.24, -.2, -.13], mine: [-.26, -.22, -.14], port: [-.2, -.16, -.12], city: [-.38, -.34, -.2] }[OP], tr: [2, 2, 3], cap: { pass: { ATGM: [1, 1, 2] }, city: { CARS: [1, 1, 3], TANKS: [1, 1, 2], SNIP: [2, 3, 6], ATGM: [1, 1, 3] } }[OP], rn: { mine: [[4], [5, 4], [7, 7]], pass: [[4], [5, 5], [8, 7]] }[OP], k: [.3, .37, .43], port: { t: [70, 185, 300, 395], n: [[[5], [6], [6, 5], [6]], [[6], [7, 6], [7, 7], [7, 6]], [[7, 6], [8, 7], [8, 8, 7], [8, 7]]], lose: 50 }, city: { t: [12, 85, 155], n: [[[5], [5, 4], [5, 5]], [[6], [5, 5], [6, 5]], [[8, 8], [8, 8, 8], [9, 9, 8]]], hold: 240, lose: 60 }, truck: 2.4 }; G.msN = (n, d) => { const q = Math.round(n * B.cut[d]); return q < 2 ? 0 : q; };
// ---------- 함께 쓰는 틀 ----------
// 전장 밖에서 들어오는 적. pts: 들어오는 곳, nums: 분대마다 인원, way: 차례로 갈 곳
const wave = (sim, pts, nums, way, call = 1) => {
  const L = nums.map((n, j) => { const p = M.nearWalk(...pts[j % pts.length]), s = sim.add('r' + sim.squads.length, 1, B.k[D(sim)], n, p[0] + (j >= pts.length ? 5 : 0), p[1]); s.rf = 1; s.sent = true; s.caT = sim.t; for (const m of s.men) { const w = M.nearWalk(m.x, m.z); m.x = w[0]; m.z = w[1]; m.i = sim.men.indexOf(m); } const W = way(j, s); s.steps = [...W.map(q => ({ act: 'attack', x: q[0], z: q[1], fast: 1 })), { act: 'defend', x: W[W.length - 1][0], z: W[W.length - 1][1], r: 14 }]; return s; });
  if (call && L.length) { const c = L.map(s => sim.mid(s)), O = { x: M.MW / 2, z: M.MD / 2 }; sim.ctrGo(L, [c[0].x, c[0].z], [...new Set(c.map(q => dirOf(q.x - O.x, q.z - O.z)))]); } return L;
};
const charge = (sim, s, x, z) => { s.sent = true; s.caT = sim.t; s.loop = false; s.roe = 'free'; s.steps = [{ act: 'attack', x, z, fast: 1 }, { act: 'defend', x, z, r: 14 }]; s.step = null; s.path = null; s.gar = null; for (const m of s.men) m.hold = 0; };
const go = (sim, s, p, act, app) => { s.pR ??= null; asg0.call(sim, s, [{ act, place: p, fast: act === 'move' }], app); };
const danger = (sim, x, z, r) => sim.view.enemies.some(e => !e.gone && sim.t - e.lt < (sim.t > 420 ? 25 : 60) && hyp(e.x - x, e.y - z) < r);
// 난이도에 맞춰 장갑차, 전차, 저격수, 미사일조 수를 줄인다. 자료를 비우면 그 자리는 배치되지 않는다
const FULL9 = {}; for (const k in B.cap || {}) FULL9[k] = (N9[k] || []).map(q => Array.isArray(q) ? q.slice() : q);
const gear0 = S.gearUp; S.gearUp = function () { for (const k in FULL9) { const n = B.cap[k][D(this)]; if (Array.isArray(FULL9[k][0])) N9[k].forEach((L, i) => { L.length = 0; if (i < n) L.push(...FULL9[k][i]); }); else N9[k] = FULL9[k].slice(0, n); } gear0.call(this); this.ms = { op: OP, lt: 0 }; INIT[OP]?.(this, this.ms); };
const cmd0 = S.command; S.command = function () {
  const q = this.ms; if (!q) return cmd0.call(this); const t = this.t, dt = Math.min(1.5, t - q.lt); q.lt = t; if (OP === 'city' && q.ph === 1) { this.ca = 1e9; this.rfT ||= 1; return cmd0.call(this); }
  if (this.k9T && !this.k9S && t >= this.k9T && !this.over) { this.k9S = 1; this.k9('aready'); } this.foeLaunch(); this.nin = [0, 0]; this.need = 5; this.holdT = 0; this.stale(); if (this.over) return;
  const O = this.T.objective, F = foot(this); for (const [r, d] of [[this.res, 48], [this.res2, 28]]) if (r && !r.sent && r.step?.act === 'defend' && inn(F, O.x, O.y, d).length > 2) { r.sent = true; r.steps = [{ act: 'attack', x: O.x, z: O.y }, { act: 'defend', x: O.x, z: O.y, r: 15 }]; r.step = null; }
  if (F.length <= 4) return this.end(false, '중대가 전투력을 잃었습니다.');
  if (OP !== 'port' && t - Math.max(this.ordT, this.idleT || 0) > 90 && t > 40 && !this.squads.some(s => !s.side && (t - s.contactT < 12 || s.step && s.step.act !== 'defend')) && !(q.go > 0)) { this.idleT = t; this.hq(H.idle); this.fx.push({ k: 'idle' }); }
  TICK[OP](this, q, dt);
};
const end0 = S.end; S.end = function (win, text, abort) { const q = this.ms; if (q && !this.over) { if (OP === 'city' && q.ph === 1 && win) return CITY2(this, q); if (win) H.win = () => q.say || H.lose; else if (!abort) { const l0 = H.lose; H.lose = q.say || l0; end0.call(this, win, text, abort); H.lose = l0; return; } } return end0.call(this, win, text, abort); };
const fin = (sim, q, win, say, text) => { q.say = H[say]; sim.end(win, text); };
const why0 = S.whyNot; S.whyNot = function (g, text) { const q = this.ms; if (!q || !T.why || this.over || g.why === 'truck' || !/점령|게이지|차지|확보|임무|왜|조종사|차량|표적|시간|언제/.test(text) || g.why === 'ok') return why0.call(this, g, text); const x = T.why(info(this, q)); this.view.log.push({ t: this.t, from: 'ASK', name: '통신병', text: x, k: ++this.k }); g.R.log.push({ t: this.t, u: '통신병', kind: '대답', text: x }); this.fx.push({ k: 'fail', info: 1, s: null, name: '통신병', text: x }); };
const score0 = S.score; S.score = function () { const R = score0.call(this), q = this.ms, w = R.L.find(l => l[0] === '목표 달성'); if (!q || !w) return R; if (this.over?.win) w[3] = T.done; if (q.pil && this.over?.win && q.pil.some(p => p.st === 'dead')) { R.L.push([T.lack, -10, 0, '']); R.s = Math.max(0, R.s - 10); R.g = R.s >= 90 ? 'S' : R.s >= 80 ? 'A' : R.s >= 70 ? 'B' : R.s >= 60 ? 'C' : 'D'; } return R; };
const info = (sim, q) => OP === 'valley' ? { safe: q.pil.filter(p => p.st === 'safe').length, with: q.pil.filter(p => p.st === 'with').length, hid: q.pil.filter(p => p.st === 'hid').length } : OP === 'pass' ? { out: q.out, live: sim.conv.filter(LIVE).length, go: q.go } : OP === 'mine' ? { left: q.tg.filter(g => !g.dead).length } : { left: Math.max(0, Math.ceil((sim.limit || 0) - sim.t)) };
const INIT = {}, TICK = {}, TIPS = {}, HUD = {}, ORD = {}; let asg0 = S.assign;
// 이름을 부른 부대, 없으면 정해 준 부대
const named = (t, W, def) => { const L = W.squads.filter(s => !s.side && W.ok(s).length), I = L.filter(s => t.includes(s.kn) || t.includes(s.name)); return (I.length ? I : /전\s*(?:분대|부대|원)|모두|다\s*같이/.test(t) ? L.filter(s => inf(s)) : def || []).map(s => s.id); }, mk = (ids, act, o) => [{ ids, steps: [{ act, place: null, ...o }], spread: null, report: false }];
const lastOf = (W, last) => [].concat(last || W.last || []).map(i => W.byId[i]).filter(s => s && inf(s) && W.ok(s).length);

// ---------- 6단계 구출 ----------
if (OP === 'valley') {
  const SPOT = SP.pilots, LEFT = q => q.pil.filter(p => p.st !== 'safe' && p.st !== 'dead'), HOLD = (sim, s) => sim.ms?.pil.filter(p => p.st === 'with' && p.by === s) || [];
  INIT.valley = (sim, q) => {
    const gn = sim.gn; sim.gn = new Set(); /* 중대가 크면 남은 이름이 없어 이름 고르기가 끝나지 않는다 */ const s = sim.add('pl', 0, .5, 2, HQ.x, HQ.z); sim.gn = gn; sim.squads.splice(sim.squads.indexOf(s), 1); delete sim.byId.pl; Object.assign(s, { name: '조종사', kn: '조종사', roe: 'hold', kit: null }); q.sq = s; const L = SPOT.slice().sort(() => Math.random() - .5); q.sp = SPOT.map(p => ({ ...p, chk: 0 }));
    q.pil = s.men.map((m, i) => { const w = M.nearWalk(L[i].x, L[i].z); Object.assign(m, { pl: 1, state: 'ride', x: w[0], z: w[1], role: '헬기 조종사', lead: false, medic: false, mg: false, rank: 1, nade: 0, nerve: .8, gl: 0, hurt: 0 }); return { m, st: 'hid', n: L[i].n }; });
  };
  const show = p => { if (p.st !== 'hid') return; p.st = 'seen'; p.m.state = 'ok'; p.m.st = 1; }, drop = (q, p, st) => { const s = p.by; if (s) { s.men = s.men.filter(m => m !== p.m); s.n0--; if (s.cur === p.m) s.cur = null; } p.by = null; p.m.s = q.sq; if (!q.sq.men.includes(p.m)) q.sq.men.push(p.m); p.m.goal = p.m.path = null; p.st = st; };
  const mark = (sim, q, p) => { p.hint = 1; const o = q.sp.find(o => o.n === p.n); if (o) o.mk = 1; };
  const home = (sim, s) => { s.pb = 0; go(sim, s, pt('본부'), 'move'); };
  TICK.valley = (sim, q) => {
    const t = sim.t, F = foot(sim), hid = q.pil.filter(p => p.st === 'hid'), dr = (sim.drones || []).filter(d => !d.foe);
    if (!q.crash) { const m = inn(F, 312, 122, 20)[0]; if (m) { q.crash = t; const p = hid.find(p => !p.hint); if (p) { mark(sim, q, p); sim.say(m.s, [['pcrash', p.n]], 1); sim.rec(m.s, '보고', `추락한 헬기 확인. 발자국이 ${p.n} 쪽으로 이어짐`); } } }
    for (const o of q.sp) if (!o.chk) { const m = inn(F, o.x, o.z, 22)[0], d = !m && dr.find(d => hyp(d.x - o.x, d.z - o.z) < 26); if (!m && !d) continue; o.chk = 1; const p = hid.find(p => p.n === o.n); if (p) { show(p); if (d) sim.info(sim.byId[d.s?.id] || sim.byId.rc, `${o.n}에서 조종사를 찾았습니다. 분대를 보내 데려와야 합니다.`); } else if (hid.length) { if (m) sim.say(m.s, ['pnone'], 1); sim.info(m ? m.s : sim.byId[d.s?.id] || sim.byId.rc, T.emp(o.n)); } }
    // 오래 못 찾으면 대대가 구조 신호로 위치를 알려 준다
    if (t > (q.sigT || 210)) { const p = hid.find(p => !p.hint); q.sigT = t + 80; if (p) { mark(sim, q, p); sim.hq(H.pvsig(p.n)); } }
    for (const p of q.pil) {
      const m = p.m; if (p.st === 'safe' || p.st === 'dead' || p.st === 'hid') continue; if (m.state === 'dead') { const s = p.by; drop(q, p, 'dead'); const w = s || inn(F, m.x, m.z, 60)[0]?.s; if (w) sim.say(w, ['pdown'], 0); if (LEFT(q).length) sim.later(2, () => !sim.over && sim.hq(H.pvdead)); continue; }
      if (p.st === 'seen') { const f = inn(F, m.x, m.z, 10).filter(f => !f.panic)[0]; if (f) { const s = f.s; p.st = 'with'; p.by = s; q.sq.men = q.sq.men.filter(o => o !== m); m.s = s; s.men.push(m); s.n0++; m.hold = 0; sim.say(s, ['pfound'], 0); sim.rec(s, '결과', '조종사를 찾아 함께 움직임'); if (!q.ch) { q.ch = t; sim.later(5, () => !sim.over && sim.hq(H.pvchase)); } if (s.pb) sim.later(2.5, () => p.st === 'with' && home(sim, s)); } }
      else if (!sim.ok(p.by).some(o => !o.pl)) { drop(q, p, 'seen'); continue; }
      { const s = p.by; if (s && p.st === 'with') { if ((!s.step || s.step.act === 'defend') && !s.steps.length && !busy(sim, s)) { s.hmT ??= t; if (t - s.hmT > 20) { s.hmT = undefined; sim.rec(s, '자체 판단', '조종사를 데리고 본부로 이동'); home(sim, s); } } else s.hmT = undefined; } } if (near(m, HQ) < 25) { drop(q, p, 'safe'); sim.go(m, HQ.x, HQ.z, 1, '본부 도착'); if (LEFT(q).length) sim.hq(H.pvsafe); }
    }
    // 쫓아오는 적: 조종사를 데리고 있는 분대를 따라간다
    if (q.ch && !q.wv && t - q.ch > 22) { q.wv = 1; const C = LEFT(q)[0]?.m || HQ, P = N9.rein.P.slice().sort((a, b) => hyp(b[0] - C.x, b[1] - C.z) - hyp(a[0] - C.x, a[1] - C.z)).slice(0, 2); wave(sim, P, N9.rein.N[D(sim)], () => [[C.x, C.z]]); q.cT = t + 15; }
    if (q.wv && t > q.cT) { q.cT = t + 12; const p = q.pil.find(p => p.st === 'with') || q.pil.find(p => p.st === 'seen'); if (p) for (const s of sim.squads) if (s.rf && sim.ok(s).length && !busy(sim, s) && near(sim.mid(s), p.m) > 45) charge(sim, s, p.m.x, p.m.z); }
    if (!LEFT(q).length) { const n = q.pil.filter(p => p.st === 'safe').length; if (n) fin(sim, q, true, n > 1 ? 'pvwin' : 'pvwin1', n > 1 ? T.win : T.win1); else fin(sim, q, false, 'pvlose', T.lose); }
  };
  // 조종사는 몇 발을 버틴다. 첫 총상은 가볍고, 그다음은 위험하다
  const hurt0 = S.hurt; S.hurt = function (e, by, blast, sure) { if (!e.pl) return hurt0.call(this, e, by, blast, sure); if (this.over || e.state !== 'ok') return; e.sup = Math.min(1, e.sup + .4); if (Math.random() < .45) return; if (!e.hurt) { e.hurt = 1; e.hurtT = this.t; e.hp = 60; this.note(e, '가벼운 부상을 입었다'); return; } e.hb = { w: blast ? '적 폭발물' : '적 총격' }; this.die(e, '적의 공격에 숨졌다'); };
  const die0 = S.die; S.die = function (e, why) { if (!e.pl) return die0.call(this, e, why); if (this.over) return; e.state = 'dead'; e.act = '전사'; e.hp = 0; e.goal = e.path = e.lock = e.cl = null; e.fallT = this.t; this.note(e, why); };
  const lead0 = S.leader; S.leader = function (s) { const m = lead0.call(this, s); return m?.pl ? this.ok(s).find(o => !o.pl) || m : m; };
  // 명령
  const BACK = /데리|데려|데꼬|복귀|후송|호송|모시|모셔|본부|기지|빠져|철수|옮겨|후퇴|돌아|이송/, FIND = /찾|수색|정찰|구해|구출|구조|확인|가서|이동|가$|가라|만나|확보/;
  const seen = sim => sim.ms.pil.filter(p => p.st === 'seen');
  ORD.valley = (t, W, last) => {
    if (!/조종사|조정사|조종수|파일럿|기장|생존자/.test(t)) return null; const back = BACK.test(t), P = G.placesOf(t, W).filter(p => !p.rel && p.name !== '본부')[0]; if (!back && !FIND.test(t)) return null;
    const L = W.squads.filter(s => inf(s) && W.ok(s).length), H9 = L.filter(s => HOLD(W, s).length), tgt = seen(W)[0]?.m, nr = tgt && L.filter(s => s.id !== 'rc').sort((a, b) => near(W.mid(a), tgt) - near(W.mid(b), tgt))[0], def = back && H9.length ? H9 : lastOf(W, last).length ? lastOf(W, last) : nr ? [nr] : []; const ids = named(t, W, def); return mk(ids, back ? 'pback' : 'pfind', { at9: P || null });
  };
  asg0 = S.assign; S.assign = function (s, st, app, force) {
    const q = st[0]; if (q?.act !== 'pback' && q?.act !== 'pfind') { if (!app) s.pb = 0; return asg0.call(this, s, st, app, force); } if (this.over) return; if (!inf(s)) return this.fail(s, '이 부대는 조종사를 데려올 수 없습니다');
    if (q.act === 'pback' && HOLD(this, s).length) return go(this, s, pt('본부'), 'move', app); if (!LEFT(this.ms).length) return this.fail(s, T.all); const c = this.mid(s), R = seen(this).sort((a, b) => near(a.m, c) - near(b.m, c))[0]; s.pb = q.act === 'pback' ? 1 : 0;
    if (R) return go(this, s, { name: '조종사 위치', x: R.m.x, y: R.m.z, r: 8 }, 'move', app); if (q.at9) return go(this, s, q.at9, s.id === 'rc' ? 'recon' : 'attack', app); if (q.act === 'pback') return this.fail(s, T.none);
    const o = this.ms.sp.filter(o => !o.chk).sort((a, b) => (b.mk || 0) - (a.mk || 0) || near(a, c) - near(b, c))[0]; if (!o) return this.fail(s, T.none); go(this, s, pt(o.n), s.id === 'rc' ? 'recon' : 'attack', app);
  };
  const say0 = G.sayStep; G.sayStep = (s, W) => s.act === 'pback' ? '조종사를 데리고 본부로 복귀' : s.act === 'pfind' ? (s.at9 ? s.at9.name + '에서 ' : '') + '조종사 수색' : say0(s, W);
  TIPS.valley = (sim, q) => {
    const L = [], U = sim.squads.filter(s => inf(s) && sim.ok(s).length > 2), idle = s => (!s.step || s.step.act === 'defend') && !busy(sim, s); for (const s of sim.squads) if (HOLD(sim, s).length && !(s.step?.act === 'move' && hyp(s.step.x - HQ.x, s.step.z - HQ.z) < 30)) L.push({ p: 98, text: `${s.name} 조종사 데리고 복귀`, why: '본부까지 데려오면 구출이다' });
    for (const p of seen(sim)) { const s = U.filter(s => s.id !== 'rc' && !busy(sim, s) && !HOLD(sim, s).length).sort((a, b) => near(sim.mid(a), p.m) - near(sim.mid(b), p.m))[0]; if (s && !U.some(s => s.pb)) L.push({ p: 94, text: `${s.name} 조종사 데리고 복귀`, why: `${p.n}에서 발견됐다` }); }
    if (q.crash || sim.t > 200) q.sp.filter(o => !o.chk).sort((a, b) => (b.mk || 0) - (a.mk || 0)).forEach((o, i) => { if (q.pil.some(p => p.st === 'hid') && !U.some(s => s.step && hyp((s.step.x ?? 0) - o.x, (s.step.z ?? 0) - o.z) < 26)) { const s = U.filter(s => idle(s) && !HOLD(sim, s).length && !L.some(l => l.text.startsWith(s.name))).sort((a, b) => near(sim.mid(a), o) - near(sim.mid(b), o))[0]; if (s) L.push({ p: o.mk ? 90 : 73 - i, text: s.id === 'rc' ? `${s.name} ${o.n} 은밀히 정찰` : `${s.name} ${o.n} 공격`, why: '조종사가 숨어 있을 만한 곳' }); } });
    return L;
  }; TIPS.drop = (o, sim, q) => q.crash && /추락 지점/.test(o.text);
  HUD.valley = (sim, q) => { const n = k => q.pil.filter(p => p.st === k).length, a = n('safe'), w = n('with'); return w ? ['go', T.go, `${T.goS}. ${T.cnt(a, LEFT(q).length)}`, a / 2] : ['few', T.find, `${T.findS(q.sp.filter(o => !o.chk).length)}. ${T.cnt(a, LEFT(q).length)}`, a / 2]; };
  G.msLab = (label, rig, sim) => { for (const p of sim.ms?.pil || []) if (p.st === 'seen' || p.st === 'with') label('sq tk', `<b>${T.mark}</b><small>${T.st[p.st]}</small>`, p.m.x, M.h(p.m.x, p.m.z) + 2.8 + rig.d * .012, p.m.z); };
  G.msMap = (sim, box) => { for (const p of sim.ms?.pil || []) if (p.st === 'seen' || p.st === 'with') box(p.m.x, p.m.z, '#f0c23c', 0, T.mark); for (const o of sim.ms?.sp || []) if (o.mk && !o.chk) box(o.x, o.z, '#f3ecd8', 0, T.hint); };
}

// ---------- 7단계 호송 ----------
const LIVE = k => k.st === 'wait' || k.st === 'run';
if (OP === 'pass') {
  const R = N9.paved[0], CL = [0]; for (let i = 1; i < R.length; i++) CL.push(CL[i - 1] + hyp(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1]));
  const P = s => { let i = 1; while (i < R.length - 1 && CL[i] < s) i++; const u = clamp((s - CL[i - 1]) / (CL[i] - CL[i - 1]), 0, 1); return [mix(R[i - 1][0], R[i][0], u), mix(R[i - 1][1], R[i][1], u), Math.atan2(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1])]; }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), arc = (x, z) => { let b = 0, bd = 1e9; for (let s = 0; s < CL[CL.length - 1]; s += 1.5) { const p = P(s), d = hyp(p[0] - x, p[1] - z); if (d < bd) { bd = d; b = s; } } return b; };
  const AHEAD = (k, d) => { const p = P(k.s + d); return { x: p[0], z: p[1] }; }, gone = k => k.st === 'dead' || k.st === 'burn';
  INIT.pass = (sim, q) => { q.out = 0; q.go = 0; q.nag = 150; sim.conv = SP.convoy.start.map(([x, z], i) => { const s = arc(x, z), p = P(s); return { cv: 1, no: SP.convoy.n - i, x: p[0], z: p[1], dir: p[2], s, s0: s, v: 0, v0: 0, st: 'wait', box: .9, hp: B.truck, roll: 0, tn: 0, am: 1, sp: [], ck: Math.random() * .5, lat: 0 }; }).sort((a, b) => b.s - a.s); sim.conv.forEach((k, i) => { k.no = i + 1; }); };
  const say = (sim, k, cd = 20) => { const q = sim.ms; q.ss ||= {}; if (sim.over || sim.t - (q.ss[k] ?? -99) < cd) return; q.ss[k] = sim.t; sim.ser(k); };
  const burn = (sim, k, by) => { if (gone(k) || k.st === 'gone') return; k.st = 'burn'; k.v = 0; k.by = by; k.boom = sim.t + 4.2; sim.fx.push({ k: 'tburn', t: k }); say(sim, 'cvdead', 3); sim.rec(null, '피해', `보급 차량 ${k.no} 피격, 화재 발생`); for (const m of sim.men) if (m.state === 'ok' && !m.task && near(m, k) < 14) { const a = Math.atan2(m.x - k.x, m.z - k.z); m.hold = 0; sim.go(m, k.x + Math.sin(a) * 18, k.z + Math.cos(a) * 18, 2, '차량 폭발 회피'); m.hold = sim.t + 4; } };
  const tr0 = S.trucksTick; S.trucksTick = function (dt) {
    tr0.call(this, dt); const q = this.ms, t = this.t; if (!q || !this.conv) return; let front = null;
    for (const k of this.conv) {
      if (k.st === 'gone' || k.st === 'dead') continue; if (k.st === 'burn') { if (t > k.boom) { k.st = 'dead'; k.box = 0; this.fx.push({ k: 'tdead', t: k }); this.blast(k.x, k.z, 5.2, k.by, .95); } continue; }
      k.v0 = k.v; const a = P(k.s), b = P(k.s + 7), turn = Math.abs(wrap(b[2] - a[2])); let want = q.go > 0 ? turn > .8 ? 3.6 : turn > .35 ? 4.8 : 6.6 : 0; if (front) want = Math.min(want, Math.max(0, (front.s - k.s - 11) * 1.1));
      // 앞길: 살아 있는 전차나 장갑차가 있으면 서고, 부서진 차는 비켜 간다
      let stop = 0, side = 0; for (const d of [6, 10, 14]) { const p = P(k.s + d); for (const o of this.armor) if (!o.bk && !o.dummy && o.state !== 'gone' && hyp(o.x - p[0], o.z - p[1]) < (o.state === 'ok' ? 7 : 5)) { if (o.state === 'ok') stop = 1; else side = (o.x - p[0]) * Math.cos(p[2]) - (o.z - p[1]) * Math.sin(p[2]) > 0 ? -2.7 : 2.7; } for (const o of this.conv) if (o !== k && gone(o) && hyp(o.x - p[0], o.z - p[1]) < 5) { if (o.st === 'burn') stop = 2; else side = (o.lat || 0) > 0 ? -2.7 : 2.7; } } if (stop) { want = 0; if (stop === 1 && q.go > 0) say(this, 'cvblock', 45); } if (q.go < 0) want = k.s > Math.max(k.s0, q.bk[k.no] - 48) && (t - (q.hotT ?? -99) < 7 || t - q.bT < 6) ? -3.4 : 0;
      k.v += clamp(want - k.v, -6 * dt, (want ? 2.4 : 6) * dt); if (Math.abs(k.v) < .02 && !want) k.v = 0; k.lat += clamp(side - k.lat, -1.3 * dt, 1.3 * dt) * Math.min(1, Math.abs(k.v) / 2); k.s += k.v * dt; k.roll += k.v * dt; const p = P(k.s), n = P(k.s + 2.5), h = Math.atan2(n[0] - p[0], n[1] - p[1]), e = wrap(h - k.dir); k.tn = e; k.dir += clamp(e, -1.4 * dt, 1.4 * dt) * Math.min(1, Math.abs(k.v) / 1.2); k.x = p[0] + Math.cos(p[2]) * k.lat; k.z = p[1] - Math.sin(p[2]) * k.lat; k.st = Math.abs(k.v) > .1 ? 'run' : 'wait'; front = k;
      if (k.x < 8) { k.st = 'gone'; k.x = k.z = -400; k.v = 0; q.out++; front = null; this.rec(null, '결과', `보급 차량 ${k.no} 통과`); if (q.out === 2 && this.conv.some(LIVE)) this.hq(H.cvhalf); else say(this, 'cvpass', 4); continue; }
      if ((k.ck -= dt) > 0 || this.over) continue; k.ck = .5; if (k.s < k.s0 + 14) continue; const y = M.h(k.x, k.z) + 2; let hit = 0; const E = this.men.filter(e => e.side && e.state === 'ok' && !e.panic && e.sup < .7 && near(e, k) < Math.min(120, e.w.rg * .9) && M.los(e.x, M.h(e.x, e.z) + (e.up || 0) + 1.5, e.z, k.x, y, k.z) >= 0);
      for (const e of E) { hit += (e.mg ? .026 : .0018) * (near(e, k) < 60 ? 1.4 : 1); if (Math.random() < .6 && (!e.tgt || e.mg)) { e.fireT = t; e.seen = true; e.spotT = t; if (e.mag > 2) e.mag -= 2; for (let i = 0; i < (e.mg ? 3 : 1); i++) this.later(i * .09 + rnd(.2), () => this.fx.push({ k: 'shot', m: e, x: k.x + rnd(-2, 2), y: y - .6 + rnd(-.8, .8), z: k.z + rnd(-2, 2), y0: M.h(e.x, e.z) + (e.up || 0) + 1.3, air: 1 })); } }
      for (const a of this.armor) if (a.state === 'ok' && !a.dummy && t > a.stun && !a.tgt && near(a, k) < 130 && M.los(a.x, M.h(a.x, a.z) + 2.4, a.z, k.x, y, k.z) >= 0) { hit += .06; a.lastT = { x: k.x, z: k.z, t }; E.push(a); } if (!hit) continue; k.hp -= hit; q.hotT = t; if (k.hp <= 0) burn(this, k, E[0]); else if (hit > .004) say(this, 'cvhit', 30);
    }
  };
  const bv0 = S.blastVeh; S.blastVeh = function (x, z, r, by, s, pz) { bv0.call(this, x, z, r, by, s, pz); for (const k of this.conv || []) if (LIVE(k) && s > .6 && hyp(k.x - x, k.z - z) < r * .6 + 1.4) { k.hp -= pz || s > 1.8 ? 9 : .6; if (k.hp <= 0) burn(this, k, by); } };
  TICK.pass = (sim, q) => {
    const t = sim.t, L = sim.conv.filter(LIVE), lead = L[0]; if (!q.wv && (lead && lead.x < 236 && lead.z < 150 || inn(foot(sim), 74, 106, 34).length > 3)) { q.wv = 1; sim.hq(H.cvrein); wave(sim, N9.rein.P, B.rn[D(sim)], () => [[74, 116], [112, 118]]); }
    if (q.go < 1 && t > q.nag && !L.some(k => k.v)) { q.nag = t + 100; if (t - sim.ordT > 8) sim.hq(H.cvnag); }
    if (sim.conv.some(k => k.st === 'burn')) return; if (q.out + L.length < SP.convoy.need) return fin(sim, q, false, 'cvlose', T.lose); if (!L.length && q.out >= SP.convoy.need) fin(sim, q, true, 'cvwin', T.win(q.out));
  };
  // 차량 명령: "차량 출발", "차량 정지", "알파 차량 엄호"
  const BACK = /뒤로|후진|후퇴|물러|물려|빼|빠져|돌려/, CAR = /차량|차들|(?:^|\s)차(?=\s|를|는|도)|호송대|수송대|수송\s*차|보급\s*차(?!\s*불러)|트럭/, STOP = /정지|멈|세워|세우|서라|스톱|대기|기다|중지|중단/, GO = /출발|이동|전진|통과|움직|진입|계속|들어와|들어가|보내|올라|따라와|가자|가라|앞으로|\s가\s*$|출동|재개/;
  const send0 = S.send; S.send = function (text, via, H9) {
    const q = this.ms, t = G.canon(text); if (!q || this.over || !CAR.test(t) || /불러|호출|보급\s*트럭/.test(t) || named(t, this).length || /엄호|호위|장갑/.test(t) || !(STOP.test(t) || GO.test(t) || BACK.test(t))) return send0.call(this, text, via, H9); this.log('CO', '중대장', text); this.fx.push({ k: 'radio' }); this.stats.orders++; this.ordT = this.t;
    const back = BACK.test(t), stop = back || STOP.test(t), L = this.conv.filter(LIVE), R9 = this.cR = { n: this.hist.length + 1, t: this.t, text, via, g: [], log: [] }; this.hist.push(R9); if (!L.length) return this.fail(null, T.no); if (back ? q.go < 0 && this.t - q.bT < 5 : stop ? q.go <= 0 : q.go > 0) return this.info({ id: 'ro', name: '행정보급관', men: [] }, stop ? T.off : T.on); const a = back || stop && this.t - (q.hotT ?? -99) < 5 ? 'cvback' : stop ? 'cvstop' : 'cvgo'; q.go = a === 'cvback' ? -1 : stop ? 0 : 1; if (q.go < 0) { q.bT = this.t; q.bk = Object.fromEntries(L.map(k => [k.no, k.s])); } R9.g.push({ ids: ['hq'], steps: [{ act: a }] }); this.later(.6, () => this.ser(a));
  };
  ORD.pass = (t, W, last) => CAR.test(t) && /엄호|호위|지켜|보호|따라/.test(t) && !/보급\s*트럭/.test(t) ? mk(named(t, W, lastOf(W, last)), 'cvesc') : null;
  asg0 = S.assign; S.assign = function (s, st, app, force) { if (st[0]?.act !== 'cvesc') { if (!app) s.esc = 0; return asg0.call(this, s, st, app, force); } if (!inf(s)) return this.fail(s, '이 부대는 차량을 따라갈 수 없습니다'); s.esc = 1; s.escT = 0; };
  const esc = sim => { const L = sim.conv.filter(LIVE)[0]; if (!L) return; for (const s of sim.squads) if (s.esc && sim.t > s.escT && !busy(sim, s)) { s.escT = sim.t + 5; const p = AHEAD(L, 28 + (s.id.charCodeAt(1) % 4) * 6), c = sim.mid(s); if (hyp(p.x - c.x, p.z - c.z) > 16) { const w = M.nearWalk(p.x, p.z); go(sim, s, { name: '차량 앞', x: w[0], y: w[1], r: 8 }, 'move', 1); } } };
  const tick0 = TICK.pass; TICK.pass = (sim, q, dt) => { esc(sim); tick0(sim, q, dt); };
  const say0 = G.sayStep; G.sayStep = (s, W) => ({ cvesc: '차량 엄호', cvback: '차량 후진', cvgo: '차량 출발', cvstop: '차량 정지' })[s.act] || say0(s, W);
  // 앞길이 열렸는지: 앞 90m 길가에 알려진 적이 없고, 아군이 그 앞에 나가 있다
  const clear = (sim, k) => { const F = foot(sim).filter(m => sim.t - m.s.contactT > 6); if (sim.t < 45 || sim.t - (sim.ms.hotT ?? -99) < 15) return 0; for (const a of sim.atgm || []) if (a.st === 'ok' && a.s.men.some(m => m.state === 'ok' && m.seen) && [0, 40, 80].some(d => { const p = AHEAD(k, d); return hyp(a.x - p.x, a.z - p.z) < 230 && M.los(a.x, M.h(a.x, a.z) + 1, a.z, p.x, M.h(p.x, p.z) + 2, p.z) >= 0; })) return 0; let ok = 0; for (const d of [15, 40, 65, 90]) { const p = AHEAD(k, d); if (p.x < 40) break; if (danger(sim, p.x, p.z, 75) || sim.armor.some(a => a.state === 'ok' && a.known && !a.dummy && !(a.bk && sim.t > 480) && hyp(a.x - p.x, a.z - p.z) < 100 && M.los(a.x, M.h(a.x, a.z) + 2, a.z, p.x, M.h(p.x, p.z) + 2, p.z) >= 0)) return 0; if (d > 50 && inn(F, p.x, p.z, 40).length > 2) ok = 1; } return ok || k.x < 70 || F.some(m => lead9(m) > k.s + 50) || sim.t > 240 && !sim.view.enemies.some(e => !e.gone && sim.t - e.lt < 60); }, lead9 = m => { if (sim9 !== m.s) { sim9 = m.s; const s = arc(m.x, m.z), p = P(s); lead1 = hyp(p[0] - m.x, p[1] - m.z) < 60 ? s : 0; } return lead1; }; let sim9 = null, lead1 = 0;
  TIPS.pass = (sim, q) => { const L = [], k = sim.conv.filter(LIVE)[0]; if (!k) return L; const c = clear(sim, k); if (q.go <= 0 && c) L.push({ p: 97, text: '차량 출발', why: '앞 구간이 열렸다' }); if (q.go < 1 && sim.t - (q.hotT ?? -99) < 6 && !(q.go < 0 && sim.t - q.bT < 20)) L.push({ p: 98, text: '차량 뒤로 물러나', why: '차량이 사격받고 있다' }); if (q.go > 0 && !c && !(k.x < 60) && (sim.t - (q.hotT ?? -99) < 6 || danger(sim, AHEAD(k, 45).x, AHEAD(k, 45).z, 55))) L.push({ p: 97, text: '차량 정지', why: '앞길에 적이 있거나 아군이 없다' }); return L; };
  HUD.pass = (sim, q) => { const L = sim.conv.filter(LIVE), d = sim.conv.filter(gone).length, hot = sim.t - (q.hotT ?? -99) < 4, sub = T.cnt(q.out, L.length, d); return hot ? ['no', T.hot, sub, q.out / 4] : q.go > 0 ? ['go', T.run, sub, q.out / 4] : ['few', q.out || L[0]?.s - L[0]?.s0 > 5 ? T.stop : T.wait, L.length === 4 ? T.waitS : sub, q.out / 4]; };
  G.msLab = (label, rig, sim) => { for (const k of sim.conv || []) if (LIVE(k) || k.st === 'burn') label('sq tk', `<b>${T.car(k.no)}</b><small>${T.st[k.st]}</small>`, k.x, M.h(k.x, k.z) + 3.4 + rig.d * .012, k.z); };
  G.msMap = (sim, box) => { for (const k of sim.conv || []) if (LIVE(k) || k.st === 'burn') box(k.x, k.z, k.st === 'burn' ? '#e2571b' : '#e8b93a', 0, String(k.no)); };
}

// ---------- 8단계 야간 파괴 ----------
if (OP === 'mine') {
  const EX = at('복귀 지점'), left = q => q.tg.filter(g => !g.dead);
  INIT.mine = (sim, q) => { const L = SP.targets, tg = L.guns.map(([x, z], i) => ({ k: 'gun', n: T.gun(i + 1), x, z, hp: 1, i })); tg.push({ k: 'ammo', n: T.ammo, x: 303, z: 82, hp: 1, i: 4 }); for (const g of tg) { const w = M.nearWalk(g.x + (g.k === 'gun' ? 0 : -3), g.z + (g.k === 'gun' ? 3.4 : 2)); g.p = { x: w[0], z: w[1] }; } q.tg = tg; };
  const kill = (sim, g, by) => { if (g.dead) return; g.dead = sim.t; sim.rec(by?.s && !by.s.side ? by.s : null, '결과', g.n + ' 파괴'); const s = by?.s && sim.byId[by.s.id] && !by.s.side ? by.s : null; if (s) sim.say(s, ['dboom'], 1, 'dboom', 6); if (g.k === 'ammo') { for (let i = 0; i < 5; i++) sim.later(.5 + i * .7 + rnd(.4), () => sim.fx.push({ k: 'boom', x: g.x + rnd(-8, 8), z: g.z + rnd(-6, 8), s: rnd(1.2, 2.4) })); } sim.ms.boom = sim.t; };
  const plan = (sim, s, d) => { const g = d.L.find(g => !g.dead && !g.set); if (!g) return null; d.g = g; d.ph = 0; go(sim, s, { name: g.n, x: g.p.x, y: g.p.z, r: 6 }, danger(sim, g.p.x, g.p.z, 30) ? 'attack' : 'move', 1); return g; };
  const off = (sim, s, g) => { const c = { x: g.x, z: g.z }, a = Math.atan2(EX.x - c.x, EX.y - c.z), w = M.nearWalk(c.x + Math.sin(a) * 27, c.z + Math.cos(a) * 27); go(sim, s, { name: '폭발 범위 밖', x: w[0], y: w[1], r: 6 }, 'move', 1); };
  const DEMO = sim => {
    const t = sim.t, q = sim.ms; for (const s of sim.squads) {
      const d = s.dm; if (!d) continue; const l = sim.ok(s).filter(m => !m.panic); if (!l.length) { s.dm = null; continue; } if (!d.g || d.g.dead || d.g.set && d.ph < 2) { if (!plan(sim, s, d)) { s.dm = null; continue; } } const g = d.g, dist = m => near(m, g.p);
      if (d.ph === 0) { const b = l.slice().sort((a, b) => dist(a) - dist(b)); if (dist(b[0]) < 13 && sim.avgSup(s) < .5) { d.m = b.find(m => !m.lead && !m.mg && !m.task) || b[0]; d.ph = 1; d.t0 = t; d.t1 = 0; } else if (!s.step && !s.steps.length && t > (d.rt || 0)) { d.rt = t + 6; go(sim, s, { name: g.n, x: g.p.x, y: g.p.z, r: 6 }, 'attack', 1); } }
      if (d.ph === 1) { const m = d.m; if (m.state !== 'ok' || m.panic || t - d.t0 > 25) { d.ph = 0; continue; } if (dist(m) > 2.6) { m.hold = 0; if (!m.goal || hyp(m.goal.x - g.p.x, m.goal.z - g.p.z) > 2) { m.goal = null; sim.go(m, g.p.x, g.p.z, 2, '폭약 설치하러 가는 중'); } } else { m.goal = m.path = null; m.hold = t + 1; m.st = 1; m.anim = 'loot'; m.animT = t; m.face = Math.atan2(g.x - m.x, g.z - m.z); m.act = '폭약 설치 중'; d.t1 ||= t; if (t - d.t1 > 3.6) { m.anim = null; m.hold = 0; g.set = t; g.by = m; sim.say(s, ['dset'], 1, 'dset', 8); sim.rec(s, '완료', g.n + '에 폭약 설치'); const nx = plan(sim, s, d); if (!nx) { off(sim, s, g); s.dm = null; } } } }
    }
    for (const g of q.tg) if (g.set && !g.dead && t - g.set > 6) { const F = sim.men.filter(m => !m.side && m.state === 'ok' && near(m, g) < 9.5); if (F.length && t - g.set < 18) { for (const m of F) if (!m.goal) { const a = Math.atan2(m.x - g.x, m.z - g.z); m.hold = 0; sim.go(m, g.x + Math.sin(a) * 15, g.z + Math.cos(a) * 15, 2, '폭발 회피'); } continue; } sim.bw = 'C4'; sim.blast(g.x, g.z, g.k === 'ammo' ? 9 : 6.5, g.by, 2.9); sim.bw = ''; kill(sim, g, g.by); }
  };
  const arm0 = S.armorTick; S.armorTick = function (dt) { arm0.call(this, dt); if (this.ms && !this.over && this.t > (this.ms.dT || 0)) { this.ms.dT = this.t + .25; DEMO(this); } };
  // 판처, 드론, C4, K9, 고폭탄으로도 부술 수 있다
  const bv0 = S.blastVeh; S.blastVeh = function (x, z, r, by, s, pz) { bv0.call(this, x, z, r, by, s, pz); if (by?.side) return; for (const g of this.ms?.tg || []) { if (g.dead) continue; const d = hyp(g.x - x, g.z - z), w = g.k === 'ammo' ? 3 : 0; if (s > 3 && d < 7 + w || pz === 2 && d < 5 + w) g.hp = 0; else if (pz && d < 3.4 + w || s > .8 && s < 2.9 && d < 2.6 + w) g.hp -= pz ? .5 : .25; if (g.hp <= 0) kill(this, g, by); } };
  TICK.mine = (sim, q) => {
    const t = sim.t, F = foot(sim), L = left(q); q.al0 = sim.squads.some(s => s.side && sim.ok(s).length && t - s.contactT < 2) ? (q.al0 || 0) + 1 : 0;
    if (!q.al && (q.boom || q.al0 > 6)) { q.al = t; sim.hq(H.mnalarm); } if (q.al && !q.wv && t - q.al > 45) { q.wv = 1; const C = L[0] || EX, P = N9.rein.P; sim.hq(H.mnrein); wave(sim, P, B.rn[D(sim)], () => [[250, 100]]); }
    if (!L.length) { if (!q.out) { q.out = t; sim.hq(H.mnout); for (const s of sim.squads) s.dm = null; for (const s of sim.squads) if (s.rf && sim.ok(s).length) charge(sim, s, 170, 215); } q.nd = Math.max(3, Math.ceil(F.length * .5)); q.in = inn(F, EX.x, EX.y, 30).length; if (q.in >= q.nd) fin(sim, q, true, 'mnwin', T.win); }
  };
  const BOOM = /폭파|폭발|폭약|날려|날리|터뜨|터트|파괴|부숴|부수|부셔|부서|때려\s*부/, WHAT = /야포|포병|포진지|포대|자주포|대포|곡사포|탄약|갱도|창고|표적\s*(?:전부|모두|다)/, SELF = /판처|드론|고폭|K9|크레모아|로켓|연막|박격|빅터|표적\s*\d|벙커|장갑|건물|초소/;
  ORD.mine = (t, W, last) => {
    if (!BOOM.test(t) || SELF.test(t.replace(/포병\s*진지|자주포\s*진지/g, '포진지')) || G.placesOf(t, W).some(p => !p.rel && !['포진지', '탄약고'].includes(p.name))) return null; if (/C\s*-?4|씨포/.test(t) && !WHAT.test(t)) return null; const L = left(W.ms), k = /탄약|갱도|창고/.test(t) ? 'ammo' : /야포|포병|포진|포대|자주포|대포|곡사/.test(t) ? 'gun' : 0, n = /야포\s*([1-4])/.exec(t)?.[1];
    const T9 = L.filter(g => (!k || g.k === k) && (!n || g.i === n - 1)), c0 = T9[0] || L[0] || EX, nr = W.squads.filter(s => inf(s) && s.id !== 'rc' && W.ok(s).length > 2).sort((a, b) => near(W.mid(a), c0) - near(W.mid(b), c0)).slice(0, 1); return mk(named(t, W, lastOf(W, last).length ? lastOf(W, last) : nr), 'demo', { k, n: n ? n - 1 : null });
  };
  asg0 = S.assign; S.assign = function (s, st, app, force) {
    const q = st[0]; if (q?.act !== 'demo') { if (!app && !st.every(k => G.SOFT.has(k.act))) s.dm = null; return asg0.call(this, s, st, app, force); } if (this.over) return; if (!inf(s)) return this.fail(s, '이 부대는 폭약을 설치할 수 없습니다');
    const c = this.mid(s), o = this.squads.filter(u => u !== s && u.dm).map(u => u.dm.g), L = left(this.ms).filter(g => (!q.k || g.k === q.k) && (q.n == null || g.i === q.n)).sort((a, b) => (o.includes(a) ? 60 : 0) + near(a, c) - (o.includes(b) ? 60 : 0) - near(b, c)); if (!L.length) return this.fail(s, T.none); s.steps = []; s.step = null; s.path = null; s.gar = null; if (s.roe !== 'avoid') s.roe = 'free'; s.dm = { L, ph: 0 }; plan(this, s, s.dm); this.rec(s, '적용', `${L.map(g => g.n).join(', ')} 폭파`);
  };
  const say0 = G.sayStep; G.sayStep = (s, W) => s.act === 'demo' ? (s.n != null ? T.gun(s.n + 1) : s.k === 'ammo' ? T.ammo : s.k === 'gun' ? '포진지' : '표적') + ' 폭파' : say0(s, W);
  TIPS.mine = (sim, q) => {
    const L = [], U = sim.squads.filter(s => inf(s) && sim.ok(s).length > 2), G9 = left(q).filter(g => !g.set); if (!left(q).length) { const far = U.filter(s => hyp(sim.mid(s).x - EX.x, sim.mid(s).z - EX.y) > 24 && !(s.step && hyp((s.step.x ?? 0) - EX.x, (s.step.z ?? 0) - EX.y) < 48)); if (far.length > 1) L.push({ p: 99, text: '전 분대 복귀 지점으로 이동', why: '표적을 모두 부쉈다' }); far.forEach(s => L.push({ p: 95, text: `${s.name} 복귀 지점으로 이동`, why: '빠져나올 차례다' })); return L; }
    for (const k of ['gun', 'ammo']) { const E = G9.filter(g => g.k === k); if (!E.length || sim.squads.some(s => s.dm?.g?.k === k)) continue; const s = U.filter(s => s.id !== 'rc' && !s.dm && !busy(sim, s) && !L.some(l => l.text.startsWith(s.name))).sort((a, b) => near(sim.mid(a), E[0]) - near(sim.mid(b), E[0]))[0]; if (s && near(sim.mid(s), E[0]) < 62) L.push({ p: 93, text: `${s.name} ${k === 'gun' ? '포진지' : '탄약고'} 폭파`, why: '가까이 붙었다' }); } return L;
  }; TIPS.drop = (o, sim, q) => !left(q).length && /공격|점령|정찰|방어|소탕|돌격/.test(o.text);
  HUD.mine = (sim, q) => { const n = left(q).length; return n ? [q.al ? 'no' : 'go', q.al ? T.al : T.go, T.left(n), (5 - n) / 5] : ['go', T.out, T.outS(q.in || 0, q.nd || 0), Math.min(1, (q.in || 0) / (q.nd || 1))]; };
  G.msLab = (label, rig, sim) => { for (const g of sim.ms?.tg || []) if (!g.dead && (g.set || inn(foot(sim), g.x, g.z, 70).length)) label('sq tk', `<b>${g.n}</b><small>${g.set ? T.set : ''}</small>`, g.x, M.h(g.x, g.z) + 3.4 + rig.d * .012, g.z); };
  G.msMap = (sim, box) => { for (const g of sim.ms?.tg || []) if (!g.dead) box(g.x, g.z, '#d23a22', 1, g.n); };
  // 부서진 표적: 원래 모형을 지우고 그을린 잔해와 연기를 남긴다
  const cd0 = G.clayDraw; G.clayDraw = (sim, scene) => { cd0(sim, scene); const q = sim.ms, T3 = G.THREE || THREE; for (const g of q?.tg || []) if (g.dead && !g.m9) { g.m9 = 1; const LM = M.LM.filter(l => g.k === 'gun' ? l.k === 'howz9' && hyp(l.x - g.x, l.z - g.z) < 3 : l.k === 'ammo9'); G.W9?.breach?.({ dams: [], cols: LM }); const mt = new T3.MeshStandardMaterial({ color: 0x14110e, roughness: 1 }); for (const l of LM) { const o = new T3.Group(), add = (w, h, d, x, y, z, rx, ry, rz) => { const m = new T3.Mesh(new T3.BoxGeometry(w, h, d), mt); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; o.add(m); }; if (g.k === 'gun') { add(.6, .4, 2.1, 0, .35, 0, .1, .2, .1); add(3.4, .2, .22, 1.4, .5, .3, 0, .3, -.12); add(2.6, .16, .2, -1.6, .2, .9, 0, -.4, .05); add(.12, .9, 1.4, .6, .5, -.5, .5, .2, .7); for (const s of [-1, 1]) { const w = new T3.Mesh(new T3.CylinderGeometry(.56, .56, .2, 14), mt); w.position.set(s * .5, .16, s * 1.5); w.rotation.set(.2 * s, 0, .15); w.castShadow = true; o.add(w); } } else for (let i = 0; i < 9; i++) add(rnd(.4, 1.2), rnd(.1, .4), rnd(.3, .8), rnd(-1.8, 1.8), rnd(.1, .3), rnd(-1.2, 1.2), rnd(-.4, .4), rnd(3), rnd(-.4, .4)); o.position.set(l.x, M.h(l.x, l.z), l.z); o.rotation.y = l.r; scene.add(o); } } };
  G.MSV = (dt, sim, fx) => { if (!dt) return; for (const g of sim.ms?.tg || []) if (g.dead) { const a = sim.t - g.dead; if (a < 150 && Math.random() < dt * (a < 50 ? 9 : 4)) fx.add({ x: g.x + rnd(-1.2, 1.2), y: M.h(g.x, g.z) + 1, z: g.z + rnd(-1.2, 1.2), vy: rnd(1.5, 3.2), vx: rnd(.2, .9), dr: .2, s: rnd(.6, 1.2), g: 1, l: rnd(3, 7), c: [.06, .055, .05], a: .6, k: 0 }); if (a < 60 && Math.random() < dt * 12) fx.add({ x: g.x + rnd(-1.2, 1.2), y: M.h(g.x, g.z) + .5, z: g.z + rnd(-1, 1), vy: rnd(1, 2.6), s: rnd(.3, .8), g: .3, l: rnd(.3, .7), c: [6, 2.4, .5], a: .85, k: 1 }); } };
}

// ---------- 9단계 철수 엄호 ----------
if (OP === 'port') {
  const LN = SP.lines, PR = LN[2], T8 = 480; INIT.port = (sim, q) => { sim.limit = T8; q.w = 0; q.lose = 0; q.L = 0; };
  TICK.port = (sim, q, dt) => {
    const t = sim.t, F = foot(sim), E = foes(sim), W = B.port, d = D(sim), P = N9.rein.P;
    if (q.w < W.t.length && t > W.t[q.w]) { const i = q.w++, R = i === 0 ? [P[0]] : i === 1 ? [P[1], P[0]] : i === 2 ? [P[0], P[1], P[3]] : [P[1], P[0]], A = i < 1 ? [[206, 163]] : [[206, 163], [240, 192], [PR.x - 6, PR.z - 6]]; sim.hq(H['ptw' + (i + 1)]); wave(sim, R, W.n[d][i], j => i > 1 && j === 1 ? [[262, 150], [290, 185], [PR.x, PR.z - 6]] : A); if (i > 0) { const L = sim.squads.filter(s => s.side && !s.rf && !s.at9 && !s.sn9 && !s.np9 && !s.sent && sim.ok(s).length).sort((a, b) => hyp(sim.mid(a).x - PR.x, sim.mid(a).z - PR.z) - hyp(sim.mid(b).x - PR.x, sim.mid(b).z - PR.z)).slice(0, i + (d > 1 ? 1 : 0)); L.forEach((s, j) => sim.later(j * 14, () => sim.ok(s).length && !sim.over && charge(sim, s, i > 1 ? PR.x - 6 : 236, i > 1 ? PR.z - 6 : 196))); } }
    if (!q.hf && t > T8 / 2) { q.hf = 1; sim.hq(H.pthalf); } if (!q.on && t > T8 - 60) { q.on = 1; sim.hq(H.ptone); }
    // 적 세 명 이상이 부두를 차지하고 아군이 없으면 시간이 흐른다. 들어가 다투면 멈추고, 몰아내면 처음으로 돌아간다
    const e = inn(E, PR.x, PR.z, 20).length, f = inn(F, PR.x, PR.z, 24).length; q.e = inn(E, PR.x, PR.z, 45).length; if (e >= 3 && !f) { q.lose += dt; if (q.lose > 4 && !q.ls) { q.ls = 1; sim.hq(H.ptlost); } } else if (!e || f > e * 1.5) { if (q.ls) sim.hq(H.ptback); q.ls = 0; q.lose = 0; }
    if (q.lose > W.lose) return fin(sim, q, false, 'ptlose', T.lose); if (t >= T8 && !q.ls) return fin(sim, q, true, 'ptwin', T.win); if (t >= T8 + 40) fin(sim, q, false, 'ptlose', T.lose);
    // 지금 막고 있는 선: 앞선이 뚫리면 다음 선을 권한다
    const A = LN[q.L]; if (q.L < 2 && (inn(E, A.x, A.z, 26).length > inn(F, A.x, A.z, 30).length + 2 && t > 100 || t > [270, 390][q.L])) q.L++;
  };
  TIPS.port = (sim, q) => { const L = [], A = LN[q.L], U = sim.squads.filter(s => inf(s) && sim.ok(s).length > 2), here = s => hyp(sim.mid(s).x - A.x, sim.mid(s).z - A.z) < 30, to = (s, p, r = 26) => { const k = [s.step, ...s.steps].filter(Boolean).pop(); return k?.x !== undefined && hyp(k.x - p.x, k.z - p.z) < r; }; if (q.ls || q.e > 3) { const s = U.filter(s => s.id !== 'rc' && !to(s, PR)).sort((a, b) => near(sim.mid(a), PR) - near(sim.mid(b), PR))[0]; if (s) L.push({ p: 97, text: `${s.name} 부두 ${q.ls ? '공격' : '방어'}`, why: '부두가 위험하다' }); }
    const SPOT = [[['어시장', '얼음 공장', '위판장', '전망 언덕'], '시에라'], [['위판장', '부두', '어시장', '위판장'], ''], [['부두', '위판장', '부두', '부두'], '']][q.L][0]; U.filter(s => s.id !== 'rc').forEach((s, i) => { const n = SPOT[i % 4], p = pt(n); if (hyp(sim.mid(s).x - p.x, sim.mid(s).z - p.y) > 24 && !to(s, { x: p.x, z: p.y }) && (!busy(sim, s) || sim.ok(s).length < s.n0 * .5 && q.L)) L.push({ p: 86 - i, text: sim.t > 90 && q.L ? `${s.name} ${G.ro(n)} 물러나` : `${s.name} ${n} 방어`, why: '다음 공격 전에 자리를 잡는다' }); }); return L; };
  TIPS.drop = o => /공격|점령|돌격|소탕|우회|진입|전진/.test(o.text) && !/표적|드론|판처|C4|K9/.test(o.text) || /언덕 마을|항구 여관/.test(o.text) && !/드론|시에라/.test(o.text);
  HUD.port = (sim, q) => { const r = Math.max(0, Math.ceil(T8 - sim.t)), mm = `${r / 60 | 0}:${String(r % 60).padStart(2, '0')}`; return q.ls ? ['no bar', T.lost, T.lostS(Math.max(0, Math.ceil(B.port.lose - q.lose))), q.lose / B.port.lose] : [q.e > 2 ? 'few bar' : 'go bar', `${T.run} ${mm}`, q.e > 2 ? T.near : T.runS, sim.t / T8]; };
}

// ---------- 10단계 결전 ----------
let CITY2 = () => { };
if (OP === 'city') {
  INIT.city = (sim, q) => { q.ph = 1; sim.limit = 900; }; CITY2 = (sim, q) => { Object.assign(q, { ph: 2, t2: sim.t, w: 0, lose: 0, n0: 0 }); sim.holdT = 0; sim.hq(H.ctw1); };
  TICK.city = (sim, q, dt) => {
    const t = sim.t, O = sim.T.objective, C = B.city, a = t - q.t2, d = D(sim), RT = SP.counter, F = foot(sim), E = foes(sim), left = E.filter(m => m.s.rf || m.s.sent && m.s.caT > q.t2);
    if (q.w < C.t.length && a > C.t[q.w]) { const i = q.w++, N = C.n[d][i], K = [0, 1, 2].sort(() => Math.random() - .5); if (i) sim.hq(H['ctw' + (i + 1)]); wave(sim, K.map(k => RT[k][0]), N, j => [RT[K[j % 3]][1], RT[K[j % 3]][2], [O.x, O.y]]); q.n0 += N.reduce((a, b) => a + b, 0); if (i === 1) for (const s of sim.squads.filter(s => s.side && !s.rf && !s.at9 && !s.sn9 && sim.ok(s).length).slice(0, 3 + d)) charge(sim, s, O.x, O.y); }
    q.left = left.length; const e = inn(E, O.x, O.y, 30).length, f = inn(F, O.x, O.y, 34).length; sim.nin = [f, e]; if (e >= 3 && !f) { q.lose += dt; if (q.lose > 4 && !q.ls) { q.ls = 1; sim.hq(H.ctlost); } } else if (!e || f > e * 1.5) { if (q.ls) sim.hq(H.ctback); q.ls = 0; q.lose = 0; }
    if (q.lose > C.lose) return fin(sim, q, false, 'ctlose', T.lose); if (!q.ls && f >= 3 && (q.w >= C.t.length && a > C.t[2] + 25 && inn(E, O.x, O.y, 46).length < 2 && q.left <= Math.max(2, q.n0 * .22) || a > C.hold + C.t[2] / 2 || t > sim.limit && e < 1)) fin(sim, q, true, 'ctwin', T.win);
  };
  TIPS.city = (sim, q) => { if (q.ph !== 2) return []; const O = sim.T.objective, L = [], U = sim.squads.filter(s => inf(s) && sim.ok(s).length > 2); for (const s of U) if (hyp(sim.mid(s).x - O.x, sim.mid(s).z - O.y) > 38 && !(s.step?.x !== undefined && hyp(s.step.x - O.x, s.step.z - O.y) < 36)) L.push({ p: q.ls ? 97 : 84, text: `${s.name} 시청 ${q.ls ? '공격' : '방어'}`, why: '병력을 시청에 모은다' }); return L; }; TIPS.drop = (o, sim, q) => q.ph === 2 && /공격|정찰|점령|소탕/.test(o.text) && !/시청(?! 광장)|표적|드론|판처|C4|K9/.test(o.text);
  HUD.city = (sim, q) => q.ph !== 2 ? null : q.ls ? ['no bar', T.lost, T.lostS(Math.max(0, Math.ceil(B.city.lose - q.lose))), q.lose / B.city.lose] : ['go', T.hold, `${T.w(Math.max(1, q.w), 3)}, ${T.left(q.left || 0)}`, q.w / 3];
}

// ---------- 명령, 추천, 화면 ----------
// "부두로 물러나": 갈 곳을 말한 후퇴는 그곳까지 뛰어서 물러난다
const RET = /(?:으로|로|까지)\s*(?:천천히\s*|빨리\s*|바로\s*|일단\s*|신속히\s*)?(?:물러|후퇴|철수|퇴각|빠져|복귀|이탈|탈출|돌아)/, ps0 = G.parseOrder, fix9 = t => OP === 'mine' ? t.replace(/(?:적\s*)?(?:포병|자주포|야포)\s*진지|적\s*(?:포병|포대)/g, '포진지') : t;
G.parseOrder = (text, W, last) => { text = fix9(text);
  const t = G.canon(text), g = ORD[OP]?.(t, W, last); if (g) return g; const P = RET.test(t) && !/표적\s*\d|엄호|이어서|그리고|다음/.test(t) && G.placesOf(t, W).filter(p => !p.rel).pop(); if (P) { const ids = named(t, W, lastOf(W, last)); if (ids.length && !ids.includes('mt')) return mk(ids, 'move', { place: P, fast: 1 }); } return ps0(text, W, last);
};
// 부대를 부르지 않아도 뜻이 뚜렷한 임무 명령은 맡을 부대를 붙여 보낸다
{ const s0 = S.send; S.send = function (text, via, H9) { text = fix9(text); const t = G.canon(text); if (this.ms && !this.over && !named(t, this).length) { const g = ORD[OP]?.(t, this, this.last); if (g?.[0].ids.length) text = this.byId[g[0].ids[0]].name + ' ' + text; else if (!g && RET.test(t) && !/표적\s*\d|엄호/.test(t) && G.placesOf(t, this).some(p => !p.rel)) text = '전 분대 ' + text; } return s0.call(this, text, via, H9); }; }
{ const b0 = G.Advisor.prototype.build; G.Advisor.prototype.build = function () {
  const s = this.sim, L0 = b0.call(this) || this.list, q = s.ms; if (!q || s.over) return this.list = L0; const L = (TIPS[OP]?.(s, q) || []).filter(o => { const k = this.sent.get(o.text); return k === undefined || s.t - k > 30; }), un = o => /^전 /.test(o.text) ? '전' : o.text.split(' ')[0]; const nx = OP !== 'port' && !(OP === 'city' && q.ph === 2) && !(OP === 'mine' && q.out) && M.N9.plan?.go[this.stage]; if (nx) for (const u of s.squads) if (inf(u) && u.id !== 'rc' && !u.dm && !u.pb && s.ok(u).length > (s.t > 300 ? 3 : 4) && (!u.step || u.step.act === 'defend') && !busy(s, u) && s.t - (u.ordT ?? -99) > 25 && s.t > 100) { const p = at(nx), c = s.mid(u), tx = u.name + ' ' + nx + ' 공격', k = this.sent.get(tx); if (hyp(p.x - c.x, p.y - c.z) > p.r + 4 && !(k !== undefined && s.t - k < 45)) L.push({ p: 65, text: tx, why: '다음 목표로 나아간다' }); } const all = [...L, ...L0.filter(o => !TIPS.drop?.(o, s, q))].sort((a, b) => b.p - a.p), U = new Set(), out = []; for (const o of [...all, { p: 1, text: '전 분대 상황 보고', why: '전체 상태를 묻는다' }]) { if (out.length > 2 || U.has(un(o)) || out.some(k => k.text === o.text)) continue; U.add(un(o)); out.push(o); } return this.list = out;
}; }
G.msHud = (sim, $, set, dome) => {
  const q = sim.ms, X = q && !sim.over && HUD[OP]?.(sim, q), C = $('cap'); if (!X && OP === 'city' && q?.ph === 1) return false; C.classList.toggle('hide', !X); dome.material.uniforms.p.value = 0; dome.material.uniforms.m.value = 0; if (!X) return true;
  set(C, 'className', 'df ' + X[0]); set($('capt'), 'textContent', X[1]); set($('caps'), 'textContent', X[2]); $('capb').style.width = Math.round((X[3] || 0) * 100) + '%'; set($('capn'), 'textContent', ''); return true;
};
G.msRev?.(OP);
// ---------- 음성 낱말 ----------
{ const W = (id, ...say) => ({ cls: 'A', id, say: [id, ...say].map(s => s.replace(/\s/g, '')) }), A = { valley: [W('조종사 데리고 복귀', '조종사데리고와', '조종사데려와', '조종사를데리고와', '조종사데리고본부로와', '조종사본부로데려와', '조종사후송해', '조종사후송', '조종사데리고돌아와', '조종사데리고빠져', '조종사데리고철수해', '조정사데리고와', '조정사데려와', '조종사델고와', '조종사모시고와', '조종사데리고후퇴해', '파일럿데리고와'), W('조종사 찾아', '조종사찾아라', '조종사를찾아', '조종사수색해', '조종사수색', '조종사구해', '조종사구출해', '조종사구하러가', '조종사한테가', '조종사에게가', '조정사찾아', '조종사확보해')], pass: [W('차량 출발', '차량출발해', '차량출발시켜', '차량이동', '차량이동해', '차량전진', '차량통과', '차량통과해', '차량움직여', '차량가', '차량가자', '차량보내', '차출발', '차량출바', '호송대출발', '보급차량출발', '차량계속가', '차량들어와', '차량진입'), W('차량 정지', '차량정지해', '차량멈춰', '차량멈춰라', '차량세워', '차량서', '차량스톱', '차량대기', '차량대기해', '차멈춰', '차세워', '차량정지시켜', '호송대정지', '보급차량정지', '차량기다려', '차량중지'), W('차량 뒤로 물러나', '차량뒤로', '차량후진', '차량후진해', '차량후퇴', '차량후퇴해', '차량물러나', '차량빼', '차량뒤로빼'), W('차량 엄호', '차량엄호해', '차량지켜', '차량호위해', '차량보호해', '차량을엄호해', '차량따라가')], mine: [W('폭파', '폭파해', '폭파해라', '폭파시켜', '폭파하라', '폭약설치해', '폭약설치', '폭약터뜨려', '날려버려', '파괴해', '파괴하라', '부숴', '부숴버려', '폭파개시', '폭바해', '폭팔해', '폭발시켜'), W('야포 폭파', '야포폭파해', '대포폭파해', '야포부숴', '야포날려버려', '대포부숴')], port: [], city: [] }[OP], l0 = G.lexicon; if (l0 && A.length) G.lexicon = sim => { const X = l0(sim), own = new Set(A.flatMap(w => w.say)); X.words = [...A, ...X.words.map(w => w.cls === 'A' && w.say.some(s => own.has(s)) ? { ...w, say: w.say.filter(s => !own.has(s)) } : w).filter(w => w.say.length)]; return X; }; }
// ---------- 음성 파일: 새 대사는 따로 둔 묶음에서 먼저 찾는다 ----------
if (G.Voice) { const c0 = G.Voice.prototype.clip; G.Voice.prototype.clip = async function (k, t) {
  this.X10 ??= fetch('voice/index10.json').then(r => r.ok ? r.json() : {}).catch(() => ({})); const X = (await this.X10)[k]?.[t]; if (!X) return c0.call(this, k, t); const id = '#' + k + t; if (this.B.has(id)) return this.B.get(id);
  const b = await ((this.P10 ||= {})[k] ??= fetch(`voice/m-${k}.webm`).then(r => r.arrayBuffer()).catch(() => null)); if (!b) return null; const a = this.space(await this.c.decodeAudioData(b.slice(X[0], X[0] + X[1])).catch(() => null), t, k.length > 2); this.B.set(id, a); return a;
}; }
})(window);
