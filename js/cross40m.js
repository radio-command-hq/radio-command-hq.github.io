// 12.1 대천교 마지막 단계: 미사일조를 찾을 근거, 제거 확인 뒤 도하, 건넌 뒤의 적 역습(폭풍호), 서쪽 맵 끝까지 전진
// 차례(d.x): hunt 수색 → safe 다리 안전 → (도하) → ctr 마지막 역습 → adv 서쪽으로 전진. 숫자는 모두 X의 표에서 고친다
(function (G) {
const M = G.M, R = G.BR40m; if (!M?.isR || !R) return;
const S = G.Sim.prototype, hyp = Math.hypot, H = G.HQ, T = G.TX.df, { clamp } = M, { O, D, P, hd, near, rnd, wrap, LIVE, inf, mine, foes, inn, fin, hit } = R;
const X = G.X40m = {
  n: [[5], [6, 5], [6, 6, 6]], k: [.28, .4, .46], tk: [1, 1, 2], // 마지막 역습의 보병, 기량, 폭풍호 수 [쉬움, 보통, 어려움]
  wait: 4, push: 26, cap: 170, // 다 건넌 뒤 역습까지, 전차가 다음 자리로 나오는 간격, 이만큼 지나면 적이 물러남(초)
  gun: [9, 13], p: .72, dm: .36, foe: { rg: 150, hit: .5, aim: 4.5, cd: [13, 19] }, // 기갑 부대 K2의 주포 간격, 명중률, 폭풍호에 주는 피해. 폭풍호가 기갑 부대를 쏠 때
  pen: 5, clean: 6, sni: [175, 12], // 차량 한 대를 잃을 때 깎는 점수, 한 곳을 살피는 시간, 시에라가 흔적을 알아보는 거리와 시간
};
// ---------- 글과 대사. 화면 글과 녹음이 같은 문장을 쓴다 ----------
const W = ['과수원', '비닐하우스', '축사'], num = ['', '한', '두', '세'];
Object.assign(H, {
  x40come1: '역습 격퇴 확인. 기갑 부대가 도착한다. 정찰기가 강 건너 과수원, 비닐하우스, 축사에서 적의 움직임을 포착했다. 그 가운데 미사일조 한 개가 숨어 있다. 먼저 찾아 제거하라.',
  x40come2: '역습 격퇴 확인. 기갑 부대가 도착한다. 정찰기가 강 건너 과수원, 비닐하우스, 축사에서 적의 움직임을 포착했다. 그 가운데 미사일조 두 개가 숨어 있다. 먼저 찾아 제거하라.',
  x40one: '미사일조 한 개 제거 확인. 아직 한 개가 남아 있다. 나머지 의심 지역을 수색하라.',
  x40safe: '적 미사일조 제거를 확인했다. 다리는 안전하다. 기갑 부대에 도하를 명령하라.',
  x40nag: '기갑 부대가 대기 중이다. 남은 의심 지역을 수색해 미사일조를 제거하라.',
  x40ctr: '기갑 부대가 다리를 건넜다. 서쪽에서 적이 역습해 온다. 폭풍호도 있다. 기갑 부대와 함께 격퇴하라.',
  x40lost: '기갑 부대 차량을 잃었다. 남은 차량을 지켜라.', x40last: '기갑 부대가 한 대만 남았다. 반드시 지켜라.',
  x40adv: '역습 격퇴 확인. 기갑 부대가 서쪽으로 전진한다. 끝까지 엄호하라.',
  dfwin: '기갑 부대가 적진으로 들어갔다. 도하 작전은 성공이다. 이제 우리가 밀고 올라간다. 중대장, 수고했다. 이상.',
  brlose: '기갑 부대를 모두 잃었다. 도하를 중지한다. 중대는 철수하라. 이상.',
});
const F = { x40o: '과수원에 위장망이 보입니다. 미사일조로 보입니다.', x40b: '비닐하우스에 위장망이 보입니다. 미사일조로 보입니다.', x40c: '축사에 위장망이 보입니다. 미사일조로 보입니다.', x40n: '이곳에는 미사일조가 없습니다.' }, FK = { 과수원: 'x40o', 비닐하우스: 'x40b', 축사: 'x40c' };
const l0 = G.line, h0 = G.hasLine; G.hasLine = k => !!F[k] || h0(k); G.line = (key, k, a) => F[key] || l0(key, k, a);
const L40 = Object.assign(T, {
  end: '기갑 부대가 강을 건너 서쪽으로 진출했습니다.', lose: '기갑 부대를 모두 잃었습니다.',
  x40: { hunt: '미사일조 수색', left: L => (L.length < 3 ? '남은 곳: ' : '') + L.join(', '), none: '발견한 미사일조 제거', safe: '다리 안전 확보', safeS: '기갑 부대에 도하 명령', run: '기갑 부대 도하 중', gather: '기갑 부대 집결 중', ctr: '적 역습', ctrS: n => `기갑 부대와 함께 격퇴, 남은 차량 ${n}대`, adv: '기갑 부대 전진 중', advS: (n, d) => `서쪽 끝까지 ${d}m, 남은 차량 ${n}대`, n: n => `남은 차량 ${n}대`, sus: '미사일조 의심 지역', sus2: '의심 지역', hint: '미사일조 흔적',
    ask: n => `미사일조 ${num[n]} 개가 아직 남아 있습니다. 지금 건너면 기갑 부대가 공격받습니다. 그래도 진입시킵니까?`, go: '진입', pen: '기갑 부대 차량 손실', cars: n => `${n}대` } });
const TX = L40.x40, live = sim => (sim.col || []).filter(LIVE), teams = sim => (sim.atgm || []).filter(a => a.cr), up = (sim, a) => a.st === 'ok' && sim.ok(a.s).length > 0, leftT = sim => teams(sim).filter(a => up(sim, a)), tank = sim => sim.armor.filter(a => a.x40 && a.state === 'ok');
G.x40Lines = () => ({ hq: Object.keys(H).filter(k => /^x40/.test(k) || ['dfwin', 'brlose'].includes(k)).map(k => H[k]), sq: Object.values(F) });

// ---------- 시작: 살필 곳은 세 곳. 대대본부가 까닭과 수를 함께 말한다 ----------
const in0 = S.crInit; S.crInit = function () {
  const b = H.brcome; H.brcome = H['x40come' + R.B.ms[D(this)]]; try { in0.call(this); } finally { H.brcome = b; }
  const d = this.df; d.x = 'hunt'; d.sp = d.sp.filter(o => W.includes(o.n)); d.lost = 0; d.nag = this.t + 110;
};
const team = (sim, o) => leftT(sim).find(a => hyp(a.x - o.x, a.z - o.z) < 32);
const look = (sim, d, dt) => { // 살필 곳: 들어가서 살피거나 드론을 띄우면 확인된다. 숨은 미사일조가 있으면 반드시 드러난다
  const t = sim.t, F9 = mine(sim), rc = sim.byId.rc;
  for (const o of d.sp) {
    const a = team(sim, o); if (o.chk) continue;
    const s = F9.find(m => m.s.id !== 'mt' && hyp(m.x - o.x, m.z - o.z) < 24)?.s, dr = sim.drones.some(q => !q.foe && q.kind !== 'strike' && hyp(q.x - o.x, q.z - o.z) < 30);
    if (s || dr) { o.w = (o.w || 0) + dt; if (o.w > X.clean) { if (a) for (const m of sim.ok(a.s)) { m.seen = m.known = true; m.ex = Math.max(m.ex || 0, 1.3); m.spotT = t; } else if (!foes(sim).some(e => e.known && hyp(e.x - o.x, e.z - o.z) < 26)) { o.chk = t; if (s && d.x === 'hunt' && leftT(sim).length) sim.say(s, ['x40n'], 2); if (d.x === 'hunt') sim.rec(s || null, '보고', `${o.n}에는 미사일조가 없음`); } } } else o.w = 0;
    // 시에라가 멀리서 위장망을 알아본다
    if (a && !o.mk && rc) { const see = sim.ok(rc).some(m => !m.goal && near(m, a) < X.sni[0] && M.los(m.x, M.h(m.x, m.z) + 1.4, m.z, a.x, M.h(a.x, a.z) + 1.2, a.z) >= 0); o.rcT = see ? (o.rcT || 0) + dt : Math.max(0, (o.rcT || 0) - dt); if (o.rcT > X.sni[1]) { o.mk = t; sim.say(rc, [FK[o.n]], 3); sim.rec(rc, '보고', `${o.n}에서 위장망 확인. 미사일조로 보임`); } }
    if (!a && teams(sim).some(q => !up(sim, q) && hyp(q.x - o.x, q.z - o.z) < 32)) o.chk = t;
  }
  const n = leftT(sim).length; d.n40 ??= n; if (n < d.n40) { d.n40 = n; if (n === 1 && d.x === 'hunt') sim.later(4, () => !sim.over && leftT(sim).length === 1 && sim.hq(H.x40one)); }
  if (!n && !d.safe) { d.safe = t; d.hs = 1; if (d.go < 1) sim.later(3.5, () => { if (!sim.over && d.go < 1) sim.hq(H.x40safe); d.nag = sim.t + 60; }); if (d.x === 'hunt') d.x = 'safe'; }
};
// 미사일조가 남아 있는데 진입을 명령하면 한 번 묻고 따른다
S.gate40m = function () {
  const d = this.df, n = leftT(this).length; if (d.x !== 'hunt' || !n || d.ok40) return false; if (d.ak40) { /* 한 번 물었는데 다시 명령하면 따른다 */ d.ok40 = 1; if (this.prop?.x40) this.prop = null; return false; } d.ak40 = 1; const ro = { id: 'ro', name: '통신병', men: [] }, R9 = this.cR;
  this.propose(ro, TX.ask(n), [{ n: TX.go, re: /^(?:진입|그래|진행|가|보내|건너|도하|출발|계속|강행)/, v: 0, f: () => { d.ok40 = 1; d.go = 1; R9?.g?.push({ ids: ['hq'], steps: [{ act: 'brgo' }] }); this.later(.6, () => !this.over && this.hq(H.brgo)); } }]); return true;
};
// 기갑 부대를 말하지 않고 "도하", "다리 건너", "진입"이라고만 해도 기갑 부대에 내린 명령으로 듣는다
const sd0 = S.send; S.send = function (text, ...a) { const d = this.df; if (d?.ph === 'cross' && !this.over && !this.prop && typeof text === 'string' && /^\s*(?:(?:이제|지금|바로)\s*)?(?:다리\s*(?:를|로|에)?\s*)?(?:도하|건너|진입)(?:해|하라|하자|시켜|시키|개시|가|라|서)?\S{0,3}\s*$/.test(text)) text = '기갑 부대 ' + text.trim(); return sd0.call(this, text, ...a); };
// ---------- 마지막 역습 ----------
const GATE = [[8, 78], [8, 150], [8, 212], [58, 9], [124, 10], [72, 290], [112, 290]];
const counter = sim => {
  const d = sim.df, i = D(sim), t = sim.t, F9 = mine(sim), C = live(sim), c0 = C.reduce((a, k) => [a[0] + k.x / C.length, a[1] + k.z / C.length], [0, 0]); Object.assign(d, { x: 'ctr', cT: t, hs: 1, broke: 0 }); sim.hq(H.x40ctr);
  const E = GATE.map(q => { const w = M.nearWalk(...q), m = Math.min(...F9.map(m => hyp(m.x - w[0], m.z - w[1])), 1e9), see = F9.some(m => hyp(m.x - w[0], m.z - w[1]) < 150 && M.los(m.x, M.h(m.x, m.z) + 1.5, m.z, w[0], M.h(...w) + 1.2, w[1]) >= 0); return [w, (see ? -200 : 0) + Math.min(m, 90) + Math.random() * 20 - Math.abs(w[1] - 130) * .12]; }).sort((a, b) => b[1] - a[1]);
  const L = X.n[i].map((n, j) => { const p = E[j][0], s = sim.add('r' + sim.squads.length, 1, X.k[i], n, p[0], p[1]); s.rf = 1; s.x40 = 1; s.sent = true; s.caT = t; for (const m of s.men) { const w = M.nearWalk(m.x, m.z); m.x = w[0]; m.z = w[1]; m.i = sim.men.indexOf(m); } const g = M.nearWalk(c0[0] - 14 + rnd(-10, 10), c0[1] + (p[1] < c0[1] ? -14 : 14)); s.steps = [{ act: 'attack', x: g[0], z: g[1], fast: 1 }, { act: 'defend', x: g[0], z: g[1], r: 15 }]; if (n > 5 && j % 2) { const m = s.men[n - 1]; m.rpg = 1; m.role = '발사관 사수'; m.rpT = 0; } return s; });
  d.c0 = L.reduce((a, s) => a + s.men.length, 0); d.cL = L; const q = L.map(s => sim.mid(s)); sim.ctrGo(L, [q.reduce((a, b) => a + b.x, 0) / q.length, q.reduce((a, b) => a + b.z, 0) / q.length], ['서']);
  const F = Math.PI / 2, fit = (x, z) => sim.carFit(x, z, F); for (let j = 0; j < X.tk[i]; j++) sim.later(2 + j * 12, () => { if (sim.over || d.x !== 'ctr') return; const p = fit(8, 113 + (j ? 22 : 0)); if (!p) return; const a = sim.addArmor(p[0], p[1], F, { tank: 1, ty: 'pokpung' }), z = j ? 134 : 117, Q = [fit(30, z - 2), fit(50, z)].filter(Boolean); a.x40 = 1; a.home = p; a.P = Q.length > 1 ? Q : [Q[0] || p, Q[0] || p]; a.pi = 1; a.dir0 = F; a.mvT = sim.t + 1; a.psh = sim.t + X.push + j * 8; d.tk0 = (d.tk0 || 0) + 1; });
};
const ctr = (sim, d) => {
  const t = sim.t, L = d.cL.flatMap(s => s.flee ? [] : sim.ok(s)), K = tank(sim);
  // 전차는 기갑 부대가 보이는 데까지 차례로 앞으로 나온다
  const C = live(sim); for (const a of K) if (t > a.psh && !a.path && !a.flee) { a.psh = t + X.push; if (!C.length || a.s40 && t - a.s40 < 12) continue; const k = C.slice().sort((p, q) => near(p, a) - near(q, a))[0], q = Math.max(0, near(k, a) - 34); if (q < 8) continue; const f = Math.min(1, 22 / near(k, a)), p = sim.carFit(a.x + (k.x - a.x) * f, a.z + (k.z - a.z) * f, Math.PI / 2); if (p) { a.P = [[a.x, a.z], p]; a.pi = 0; a.mvT = 0; } }
  if (!d.broke && t - d.cT > 20 && (L.length <= Math.max(1, d.c0 * .25) && !K.length || t - d.cT > X.cap)) { d.broke = t; sim.dfFlee(); sim.ctr = null; }
  if (d.broke && t - d.broke > 5) { d.x = 'adv'; d.aT = t; d.nag = t + 60; sim.hq(H.x40adv); }
};
// ---------- 매초 살피는 것: 승패와 단계 ----------
S.crTick = function (dt) {
  const d = this.df, t = this.t, C = this.col, L = live(this), SE = R.end();
  if (!L.length) return fin(this, false, T.lose, 'brlose'); const lost = C.length - L.length; if (lost > d.lost) { d.lost = lost; if (L.length < 2) this.hq(H.x40last); else if (d.x === 'ctr' || d.x === 'adv' || lost > 1) this.hq(H.x40lost); }
  look(this, d, dt); if (!d.ov && L[0].s >= SE) { d.ov = 1; this.hq(H.brover); }
  for (const a of teams(this)) { const q = this.squads.filter(q => inf(q) && this.ok(q).length).sort((p, c) => near(this.mid(p), a) - near(this.mid(c), a))[0]; if (!q) continue; if (!a.sn && a.s.men.some(m => m.state === 'ok' && m.seen)) { a.sn = t; this.say(q, ['brms'], 3); this.rec(q, '보고', '적 대전차 미사일조 발견'); } if (!a.dn && !up(this, a)) { a.dn = t; if (a.sn) this.later(1.5, () => !this.over && this.say(q, ['brmsk'], 2)); this.rec(q, '결과', '적 대전차 미사일조 제거'); } }
  if ((d.x === 'hunt' || d.x === 'safe') && L.every(k => k.s >= SE)) { d.xT ??= t; if (t - d.xT > X.wait) counter(this); }
  if (d.x === 'ctr') ctr(this, d); if (d.x === 'adv' && L[0].s >= R.len() - 5) return fin(this, true, T.end);
  if (d.go < 1 && t > d.nag && L.every(k => k.v < .1)) { d.nag = t + 100; if (t - this.ordT > 8) this.hq(d.x === 'hunt' ? H.x40nag : H.brnag); }
};
// 다리를 건넌 뒤에는 기갑 부대가 한 대라도 남아 있으면 지지 않는다. 중대원이 적게 남아도 기갑 부대가 끝까지 싸운다
const en0 = S.end; S.end = function (win, text, ...a) { const d = this.df; if (!win && /^(?:safe|ctr|adv)$/.test(d?.x || '') && live(this).length && /전투력을 잃|남은 병력으로는/.test(text || '')) { if (d.go < 1) d.go = 1; return; } return en0.call(this, win, text, ...a); };
// 차량을 잃을 때마다 점수를 조금 깎는다
const sc0 = S.score; if (sc0) S.score = function () { const r = sc0.call(this), n = this.df?.lost || 0; if (!n || !this.over?.win || !r?.L) return r; r.L.push([TX.pen, -X.pen * n, 0, TX.cars(n)]); r.s = Math.max(0, r.s - X.pen * n); r.g = r.s >= 90 ? 'S' : r.s >= 80 ? 'A' : r.s >= 70 ? 'B' : r.s >= 60 ? 'C' : 'D'; return r; };
// ---------- 기갑 부대의 움직임과 사격 ----------
X.col = (sim, dt) => {
  const d = sim.df, t = sim.t, SE = R.end(), END = R.len(), x = d.x; let front = null; for (const k of sim.col) {
    if (!LIVE(k)) continue; let want = d.go > 0 ? R.B.spd : k.s < k.sw ? 6.5 : 0; const hold = x === 'adv' ? END - 2 : SE + 38 - (k.no - 1) * 10.5; if (d.go > 0 && k.s > hold) want = 0; if (d.go < 1 && k.s > k.sw + 1) want = 0; if (front) want = Math.min(want, Math.max(0, (front.s - k.s - 10.5) * 1.1)); let side = 0;
    // 부서진 차량은 옆으로 비켜 지나간다. 다리 위에서는 폭이 좁아 천천히 밀면서 지난다
    for (const o of [...sim.col, ...sim.armor, ...(sim.tks || [])]) if (o !== k && (o.st === 'dead' || o.state === 'dead' && !o.bk && !o.dummy) && near(o, k) < 26) for (let f = -4; f <= 21; f += 2.5) { const p = P(k.s + f), h = hd(k.s + f), l = (o.x - p[0]) * Math.cos(h) - (o.z - p[1]) * Math.sin(h); if (hyp(o.x - p[0], o.z - p[1]) > 7 || Math.abs((o.x - p[0]) * Math.sin(h) + (o.z - p[1]) * Math.cos(h)) > 2) continue; if (Math.abs(l) > 4.6) break; const br = M.deckAt?.(p[0], p[1], 9, 2), free = g => { const q = M.ci(p[0] + Math.cos(h) * (g + Math.sign(g) * 1.9), p[1] - Math.sin(h) * (g + Math.sign(g) * 1.9)); return M.bld[q] < 0 && !M.wet[q]; }, u = l > 0 ? -1 : 1, g = br ? 2.5 * u : l + 4.3 * u; side = br || free(g) ? g : free(l - 4.3 * u) ? l - 4.3 * u : 2.5 * u; want = Math.min(want, 2.6); break; }
    for (const f of [5, 9, 13]) { const p = P(k.s + f), h = hd(k.s + f); for (const o of sim.armor) if (o.state === 'ok' && !o.bk && !o.dummy && hyp(o.x - p[0], o.z - p[1]) < 7) want = 0; for (const m of sim.men) if (f < 10 && m.state === 'ok' && !m.side && k.v > .3 && hyp(m.x - p[0], m.z - p[1]) < 2.8 && t > (m.cv9 || 0)) { m.cv9 = t + 3; const c = Math.cos(h), s = Math.sin(h), q = (m.x - p[0]) * c - (m.z - p[1]) * s < 0 ? -1 : 1, w = M.nearWalk(m.x + c * q * 4, m.z - s * q * 4); m.hold = 0; sim.go(m, w[0], w[1], 2, '차량을 비켜 주는 중'); } }
    if (G.VEH40m && want > 0) want = Math.min(want, G.VEH40m.ahead(sim, k, f => P(k.s + f)));
    k.v += clamp(want - k.v, -5 * dt, (want ? 1.8 : 5) * dt); if (k.v < .03 && !want) k.v = 0; k.lat += clamp(side - k.lat, -1.7 * dt, 1.7 * dt) * Math.min(1, k.v / 2); k.s += k.v * dt; const p = P(k.s), h = hd(k.s); k.dir = wrap(k.dir + clamp(wrap(h - k.dir), -1.2 * dt, 1.2 * dt)); k.x = p[0] + Math.cos(h) * k.lat; k.z = p[1] - Math.sin(h) * k.lat; front = k;
    gun(sim, k, dt);
    // 발사관 사수는 가까이 지나는 차량을 쏜다
    if (k.s > k.sw + 10) for (const m of sim.men) if (m.side && m.rpg > 0 && m.state === 'ok' && !m.panic && m.sup < .6 && t > (m.rp9 || 0)) { const q = near(m, k); if (q < 24 || q > 88 || M.los(m.x, M.h(m.x, m.z) + 1.3, m.z, k.x, M.h(k.x, k.z) + 1.4, k.z) < 0) { continue; } if (!(t < (m.pz7 ?? -9) + 2)) { m.pz7 = t + 1.1; m.pzH = { t: t + 1.1, x: k.x, z: k.z }; } if (t < m.pz7) continue; m.pz7 = -9; m.pzF = t; m.pzH = { t, x: k.x, z: k.z }; m.rp9 = t + rnd(13, 20); m.rpg--; const er = q * .035, tx = k.x + Math.sin(k.dir) * k.v * .7 + rnd(-er, er), tz = k.z + Math.cos(k.dir) * k.v * .7 + rnd(-er, er), y = M.h(m.x, m.z) + 1.3; m.fireT = t; m.seen = true; m.spotT = t; m.face = Math.atan2(tx - m.x, tz - m.z); sim.rockets.push({ rp: 1, side: 1, by: m, x: m.x, y, z: m.z, tx, ty: M.h(tx, tz) + 1, tz, d: q, t0: t, T: q / 78, w: rnd(6) }); sim.fx.push({ k: 'tube', m, x: tx, z: tz, y, rp: 1 }); }
  }
  foeTank(sim, d, t);
};
// 표적은 적 전차와 장갑차가 먼저, 그다음 보고된 보병. 보병은 아군과 떨어져 있을 때만 쏜다
const gun = (sim, k, dt) => {
  const t = sim.t, y = M.h(k.x, k.z) + 2; if ((k.pk40 = (k.pk40 || 0) - dt) < 0 && !sim.over) { k.pk40 = .6;
    const a = k.kd === 'k2' && sim.armor.filter(a => a.state === 'ok' && a.side !== 0 && !a.dummy && !a.bk && near(a, k) < 165 && M.los(k.x, y + .4, k.z, a.x, M.h(a.x, a.z) + 1.6, a.z) >= 0).sort((a, b) => near(a, k) - near(b, k))[0]; if (a && !a.known) { a.spotT = t; sim.armorSpot(a, null); } if (a) a.seen = true;
    for (const e of sim.men) if (e.side && e.state === 'ok' && !e.seen && near(e, k) < 75 && M.los(k.x, y, k.z, e.x, M.h(e.x, e.z) + 1, e.z) >= 0) { e.ex = Math.max(e.ex || 0, 1.3); e.seen = e.known = true; e.spotT = t; } /* 가까운 적은 승무원이 직접 본다 */
    k.tg = a || sim.men.filter(e => e.side && e.state === 'ok' && e.seen && near(e, k) < 150 && near(e, k) > 4 && M.los(k.x, y, k.z, e.x, M.h(e.x, e.z) + 1, e.z) >= 0).sort((a, b) => near(a, k) - near(b, k))[0] || null; }
  const E = k.tg?.state === 'ok' ? k.tg : null, ta = E ? Math.atan2(E.x - k.x, E.z - k.z) : k.dir; k.tur = wrap(k.tur + clamp(wrap(ta - k.tur), -.9 * dt, .9 * dt)); k.cd -= dt; k.mc40 = (k.mc40 || 0) - dt; if (!E || sim.over || Math.abs(wrap(ta - k.tur)) > .1) return; const car = !!E.ar || E.tank, dd = near(E, k); k.by.x = k.x; k.by.z = k.z;
  if (k.kd === 'k2' && k.cd < 0 && (car || dd > 14) && (car || !sim.men.some(m => !m.side && m.state !== 'dead' && near(m, E) < 13))) { k.cd = rnd(...X.gun); k.fT = t; const r = car ? 0 : 2.4, ok = !car || Math.random() < X.p, Z9 = ok ? r : 5, tx = E.x + rnd(-Z9, Z9), tz = E.z + rnd(-Z9, Z9); sim.fx.push({ k: 'k2gun', o: k, x: k.x + Math.sin(k.tur) * 7, z: k.z + Math.cos(k.tur) * 7, y, X: tx, Z: tz }); sim.later(.15 + dd / 900, () => { sim.bw = 'K2 주포'; sim.blast(tx, tz, car ? 3 : 4.2, k.by, car ? .9 : 1); if (car && ok && E.state === 'ok') sim.arDam(E, E.tank ? X.dm : 1, k.by, 'K2 주포'); sim.bw = ''; }); return; }
  if (!car && k.mc40 < 0 && dd < 130) { k.mb40 = (k.mb40 || 0) + 1; k.mc40 = k.mb40 % 7 ? .12 : rnd(1.6, 3.2); k.by.fireT = t; const c = M.coverAt(E.x, E.z, k.x, k.z), h = Math.random() < .07 / (1 + (dd / 85) ** 2) * (1 - c * .8) * [1, .7, .4][E.st], x = E.x + rnd(-1, 1) * (h ? .1 : 1.7), z = E.z + rnd(-1, 1) * (h ? .1 : 1.7); sim.fx.push({ k: 'k2mg', o: k, x, y: M.h(x, z) + .7, z, hit: h }); for (const e of sim.men) if (e.side && e.state === 'ok' && hyp(e.x - x, e.z - z) < 4) e.sup = Math.min(1, e.sup + .05); if (h) { sim.bw = '기갑 부대 기관총'; sim.hurt(E, k.by); sim.bw = ''; } }
};
const foeTank = (sim, d, t) => { if (sim.over) return; const V = X.foe; for (const a of sim.armor) { if (!a.tank || a.state !== 'ok' || a.dummy || t < (a.stun || 0) || a.path && a.v > 1) continue; const k = live(sim).filter(k => near(k, a) < V.rg && M.los(a.x, M.h(a.x, a.z) + 1.9, a.z, k.x, M.h(k.x, k.z) + 1.6, k.z) >= 0).sort((p, q) => near(p, a) - near(q, a))[0]; if (!k) { a.c40 = 0; continue; } a.s40 = t; a.c40 ||= t; if (t - a.c40 < V.aim || t < (a.k2N || 0)) continue; a.k2N = t + rnd(...V.cd); a.fireT = t; const q = Math.atan2(k.x - a.x, k.z - a.z), ok = Math.random() < V.hit, x = k.x + (ok ? rnd(-.6, .6) : rnd(3.5, 6) * (Math.random() < .5 ? -1 : 1)), z = k.z + (ok ? rnd(-.6, .6) : rnd(3.5, 6) * (Math.random() < .5 ? -1 : 1)); a.tur = q; sim.fx.push({ k: 'k2gun', o: a, x: a.x + Math.sin(q) * 5, z: a.z + Math.cos(q) * 5, y: M.h(a.x, a.z) + 1.9, X: x, Z: z }); sim.later(.3, () => { sim.bw = '전차포'; sim.blast(x, z, 3.4, a, .95); sim.bw = ''; }); } };
// ---------- 화면 위 띠, 이름표, 지도, 목표 원 ----------
const hu0 = G.dfHud; G.dfHud = (sim, $, set, dome) => {
  hu0(sim, $, set, dome); const d = sim.df; if (sim.over || d.ph !== 'cross') return; const L = live(sim), n = L.length, Q = d.sp.filter(o => !o.chk).map(o => o.n), hot = sim.t - d.hotT < 5, x = d.x;
  const Y = hot ? ['no', T.hot, TX.n(n)] : x === 'ctr' ? ['no', TX.ctr, TX.ctrS(n)] : x === 'adv' ? [d.go > 0 ? 'go' : 'few', d.go > 0 ? TX.adv : T.stop, TX.advS(n, Math.max(0, Math.round((R.len() - 5 - (L[0]?.s || 0)) / 10) * 10))] : d.go > 0 ? ['go', d.ov ? TX.gather : TX.run, TX.n(n)] : x === 'safe' ? ['go', L[0]?.s > L[0]?.sw + 4 ? T.stop : TX.safe, TX.safeS] : ['few', TX.hunt, Q.length ? TX.left(Q) : TX.none];
  set($('cap'), 'className', 'df ' + Y[0]); set($('capt'), 'textContent', Y[1]); set($('caps'), 'textContent', Y[2]);
};
const sus = sim => { const d = sim.df; return !sim.over && d?.ph === 'cross' && d.x === 'hunt' ? d.sp.filter(o => !o.chk) : []; };
const la0 = G.msLab, ma0 = G.msMap; G.msLab = (label, rig, sim) => { la0?.(label, rig, sim); for (const o of sus(sim)) label('sq tk', `<b>${o.mk ? TX.hint : TX.sus}</b><small>${o.n}</small>`, o.x, M.h(o.x, o.z) + 4 + rig.d * .014, o.z); };
G.msMap = (sim, box) => { ma0?.(sim, box); for (const o of sus(sim)) box(o.x, o.z, o.mk ? '#d23a22' : '#f0c23c', 0, o.mk ? TX.hint : TX.sus2); };
const br = R.pt('다리'), gp = new Map(), goalAt = (n, x, z) => { let p = gp.get(n); if (!p) gp.set(n, p = { name: n, x, y: z, r: 20, alias: [], t: 'road' }); return p; };
const go0 = G.goal9; G.goal9 = sim => { const d = sim.df; if (d?.ph !== 'cross' || sim.over) return go0?.(sim) || sim.T.objective; if (d.x === 'hunt') { const o = d.g40 && !d.g40.chk ? d.g40 : d.g40 = d.sp.filter(o => !o.chk).sort((a, b) => (b.mk || 0) - (a.mk || 0))[0]; return o ? R.pt(o.n) : br; } if (d.x === 'adv') return goalAt('서쪽 도로', 20, 114); if (d.x === 'ctr') return goalAt('기갑 부대', ...(p => [p[0], p[1]])(P(R.end() + 20))); return br; };
// ---------- 추천 명령: 미사일조를 다 없애기 전에는 진입을 권하지 않는다 ----------
const f0 = G.dfFilter; G.dfFilter = (sim, L) => {
  const d = sim.df, t = sim.t; if (d.ph !== 'cross') return f0(sim, L); let Y = f0(sim, L).filter(o => !/기갑 부대 진입/.test(o.text)); const F9 = mine(sim).filter(m => inf(m.s)).length, U = sim.squads.filter(s => inf(s) && s.id !== 'rc' && sim.ok(s).length > 2);
  const add = (p, text, why) => { Y = Y.filter(o => o.text !== text); Y.unshift({ p, text, why }); };
  if (d.x === 'hunt' && d.go < 1) { for (const a of leftT(sim)) if (a.sn) { const v = sim.view.enemies.find(e => !e.gone && !e.ar && hyp(e.x - a.x, e.y - a.z) < 12), s = U.filter(s => sim.avgSup(s) < .5).sort((p, q) => near(sim.mid(p), a) - near(sim.mid(q), a))[0]; if (s && !Y.some(o => o.text.startsWith(s.name) && /공격|사격/.test(o.text)) && !(s.step && hyp((s.step.x ?? 0) - a.x, (s.step.z ?? 0) - a.z) < 26)) add(97, v ? `${s.name} 표적 ${v.n} 공격` : `${s.name} ${d.sp.slice().sort((p, q) => hyp(p.x - a.x, p.z - a.z) - hyp(q.x - a.x, q.z - a.z))[0].n} 공격`, '미사일조부터 제거한다'); }
    const c = d.sp.filter(o => !o.chk)[0], it = U.find(s => !s.step || s.step.act === 'defend'); if (c && it && !Y.some(o => o.text.includes(c.n)) && t - (d.tp40 || -99) > 30 && !U.some(s => s.step && hyp((s.step.x ?? 0) - c.x, (s.step.z ?? 0) - c.z) < 30)) { d.tp40 = t; add(90, `${it.name} ${c.n} 공격`, '남은 의심 지역이다'); }
    if (F9 < 9 && t - d.t3 > 90) add(96, '기갑 부대 진입', '수색할 병력이 모자란다'); }
  else if (d.go < 1 && t - d.hotT > (d.x === 'adv' ? 4 : 8)) add(99, '기갑 부대 진입', d.x === 'adv' ? '남은 길을 마저 간다' : '다리가 안전하다');
  else if (d.x === 'ctr') { const a = tank(sim).find(a => a.known), v = a && sim.view.enemies.find(e => e.ar === a); if (v) { const s = U.find(s => sim.ok(s).some(m => m.pz > 0)), q = U.find(s => s.dr > 0); if (q) add(98, `${q.name} 드론으로 표적 ${v.n} 공격`, '폭풍호를 친다'); else if (s) add(98, `${s.name} 판처파우스트로 표적 ${v.n} 공격`, '폭풍호를 친다'); } }
  return Y.slice(0, 3);
};
// 진행률(중간에 졌을 때의 글과 저장에 쓰인다)
const pr0 = G.prog16; if (pr0) G.prog16 = s => { const d = s.df; if (d?.ph !== 'cross' || !d.x) return pr0(s); const L = live(s), k = L[0]; return Math.min(.99, { hunt: .74, safe: .8, ctr: .88, adv: .94 }[d.x] + (d.x === 'adv' && k ? .05 * clamp((k.s - R.end()) / (R.len() - R.end()), 0, 1) : 0)); };
// 폭풍호 모형을 미리 받는다
const GF = G.GearFit; if (GF?.more) { const m0 = GF.more; GF.more = () => [...new Set([...m0(), 'v6', 'v3', 'v7'])]; }
// 기갑 부대와 폭풍호(멀쩡한 것과 부서진 것)를 불러오는 화면 뒤에서 한 번 그려 둔다. 처음 나오는 순간 화면이 멈추지 않는다
// G.warm120은 port120.js나 warm40h.js가 정한다. 어느 쪽이 나중에 정해도 되게 여기서 감싼다
let W0 = G.warm120; const warm = (frame, o) => {
  const { sim, rig } = o, ar = sim.armor, col = sim.col, n = sim.men.length, fx = sim.fx, st = { ...sim.stats }, own = Object.prototype.hasOwnProperty.call(sim, 'step'), s0 = sim.step, C0 = new Set(rig.scene?.children), Q0 = []; let did = 0;
  const put = f => { if (did) return f(); did = 1; const c = { x: rig.tx ?? rig.x, z: rig.tz ?? rig.z }, at = (i, d) => { const a = rig.yaw + (i - 1.5) * .16; return Q0[Q0.length] = [clamp(c.x - Math.sin(a) * d, 8, M.MW - 8), clamp(c.z - Math.cos(a) * d, 8, M.MD - 8)]; };
    for (let i = 0; i < 2; i++) { const p = at(i * 3, 18), a = sim.addArmor(p[0], p[1], i, { tank: 1, ty: 'pokpung' }); a.seen = a.known = true; a.spotT = 1e9; if (i) a.state = 'dead'; }
    sim.col = ['k2', 'apc'].map((kd, i) => { const p = at(i + 1, 10); return { cl: 1, no: i + 1, kd, nm: '', x: p[0], z: p[1], s: 0, sw: 0, v: 0, lat: 0, dir: i, tur: i, st: 'ok', hp: 1, cd: 9, fT: -99, pv: { x: p[0], z: p[1], st: 'run', s: 0, s0: 0 }, by: { side: 0, name: '', log: [], s: { men: [] } } }; }); f(); f(); };
  try { W0?.((...a) => G.warming120 ? put(() => frame(...a)) : frame(...a), o); if (!did) { G.warming120 = 1; sim.armor = ar.slice(); sim.step = () => { }; put(() => frame(performance.now(), .016)); } } catch (e) { console.warn('warm40m', e.message); } finally { G.warming120 = 0; if (own) sim.step = s0; else delete sim.step; sim.armor = ar; sim.col = col; if (sim.men.length > n) sim.men.length = n; sim.stats = st; sim.fx = fx; fx.length = 0; G.DP?.armor?.splice(ar.length); /* 미리 그린 차량은 장면에서 뺀다 */ for (const o of [...rig.scene?.children || []]) if (!C0.has(o) && o.type === 'Group' && Q0.some(q => Math.hypot(o.position.x - q[0], o.position.z - q[1]) < 1.5)) o.removeFromParent(); }
  frame(performance.now(), .016);
};
Object.defineProperty(G, 'warm120', { configurable: true, get: () => warm, set: f => { W0 = f; } });
})(window);
