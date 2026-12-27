// 분대 전술: "공격" 명령만 받으면 분대가 상황에 맞는 방법을 스스로 고른다. 숙련도가 높을수록 더 어려운 전술까지 쓴다
// 1 신병: 전진, 건물 진입, 참호 소탕. 2 보통: 교대 전진, 연막 돌격, 지원 사격, 묶어 두고 지원 요청. 3 숙련: 측면 공격, 기관총 진지 공격, 돌파. 4 정예: 양쪽 포위, 은밀 침투
(function (G) {
const S = G.Sim.prototype, M = G.M, { clamp, mix } = M, hyp = Math.hypot, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), Y = m => M.h(m.x, m.z) + (m.up || 0);
const avg = (L, k) => L.reduce((a, m) => a + m[k], 0) / Math.max(1, L.length), ctr = L => ({ x: avg(L, 'x'), z: avg(L, 'z') }), free = m => m.state === 'ok' && !m.panic && !m.task && !m.cl && !m.lock;
const NAME = G.TACN = { flank: '측면 공격', both: '양쪽 포위', mgn: '기관총 진지 측면 공격', rush: '돌파', smk: '연막 돌격', sup: '옆 분대 지원 사격', hold: '묶어 두고 지원 요청', tr: '참호 소탕', inf: '은밀 침투' };
// 분대 숙련 단계 1~4. 분대장이 쓰러지면 한 단계 내려간다
S.tier = function (s) {
  if (!s.men?.length) return 1; const down = s.men[0].state === 'ok' || s.men[0].state === 'ride' ? 0 : 1;
  if (s.side) { if (M.isC) return 1; const k = s.k9s ??= s.skill - (this.eK || 0), d = { easy: -1, normal: 0, hard: 1 }[this.diff]; return clamp((k < .475 ? 1 : k < .515 ? 2 : 3) + d - down, 1, d > 0 ? 4 : 3); }
  const k = s.sk9 ??= s.skill; return clamp((k < .5 ? 1 : k < .64 ? 2 : k < .77 ? 3 : 4) - down, 1, 4);
};
const tnote = (o, s, k, x) => { if (!s.side) o.rec(s, '자체 판단', NAME[k] + (x ? '. ' + x : '')); };
S.sig = function (s) { const L = this.leader(s); if (L && !L.goal && !L.anim && L.st < 2 && L.sup < .5) { L.anim = 'sig'; L.animT = this.t + .5; } };
S.tacEnd = function (s, why, wait = 8) { const K = s.tc; if (!K) return; s.tc = null; s.tcN = this.t + wait; s.supp = null; s.path = null; s.pinT = 0; s.wd = null; const l = this.ok(s); if (l.length) { const c = ctr(l); s.ax = c.x; s.az = c.z; } for (const m of l) if (m.flk) { m.flk = 0; if (!m.task) m.goal = m.path = null; } if (why) tnote(this, s, K.k, why); (this.tcS ||= []).push([s.side ? 'E' : s.id, K.k, why || '', this.t - K.t0 | 0]); };
// 옆으로 도는 길: sg 1이면 왼쪽. 적에게 덜 보이는 길을 고른다
S.flankWay = function (s, c, g, sg, E) {
  const dx = g.x - c.x, dz = g.z - c.z, D = hyp(dx, dz) || 1, ux = dx / D, uz = dz / D, px = uz * sg, pz = -ux * sg, eye = E.slice(0, 5).map(e => [e.x, Y(e) + 1.1, e.z]); let B = null;
  for (const k of [.5, .75, 1]) for (const f of [.25, .55]) { const w = clamp(D * k, 24, 62), a = [c.x + dx * f + px * w, c.z + dz * f + pz * w], r = Math.min(26, Math.max(17, D * .45)), b = [g.x + px * r - ux * 5, g.z + pz * r - uz * 5]; if ([a, b].some(p => p[0] < 6 || p[1] < 6 || p[0] > 394 || p[1] > 294)) continue; const A = M.nearWalk(...a), Q = M.nearWalk(...b); if (hyp(A[0] - a[0], A[1] - a[1]) > 9 || hyp(Q[0] - b[0], Q[1] - b[1]) > 8 || hyp(Q[0] - g.x, Q[1] - g.z) < 11) continue;
    let n = 0, ex = 0, len = 0; for (const [p, q] of [[[c.x, c.z], A], [A, Q]]) { const L = hyp(q[0] - p[0], q[1] - p[1]), N = Math.max(1, Math.round(L / 7)); len += L; for (let i = 1; i <= N; i++) { const x = mix(p[0], q[0], i / N), z = mix(p[1], q[1], i / N), y = M.h(x, z) + 1; n++; if (eye.some(e => { const L = M.los(...e, x, y, z); return L >= 0 && L < 2; })) ex += M.coverAt(x, z, g.x, g.z) > .5 ? .4 : 1; for (const o of this.men) if (o.side !== s.side && o.state === 'ok' && (o.known || s.side && o.seen) && !E.includes(o) && hyp(o.x - x, o.z - z) < 20) { ex += .7; break; } } }
    ex /= n; const v = ex + len / D * .16; if (ex < .66 && (!B || v < B.v)) B = { v, A, Q, ex, sg }; }
  if (!B) return null; const P = M.path(c.x, c.z, ...B.A, 1).concat(M.path(...B.A, ...B.Q, 1)); let len = 0; P.forEach((p, i) => { const o = i ? P[i - 1] : [c.x, c.z]; len += hyp(p[0] - o[0], p[1] - o[1]); }); if (!P.length || len > D * 3 + 50) return null; B.pts = P.filter((p, i) => i === P.length - 1 || i % 2 === 1); return B;
};
// ---------- 고르기 ----------
S.tac = function (s, q, l, c, hot, foes) {
  const t = this.t; if (s.tc) return this.tacRun(s, s.tc, q, l, c); if (M.isC || this.learn || s.hv || s.id === 'rc' || s.id === 'mt' || q.adv || q.sub || s.ride || ['hold', 'avoid', 'ambush'].includes(s.roe)) return false;
  const T = this.tier(s), eff = l.filter(m => free(m) && !m.cb), N = eff.length;
  // 은밀 침투: 정예 분대는 싸움이 붙기 전에는 들킬 때까지 쏘지 않고 다가간다
  if (!s.side && !q.inf && T > 3 && !hot && !q.fast && !q.quiet && t - s.contactT > 15) { const e = this.view.enemies.some(e => !e.gone && !e.ar && hyp(e.x - c.x, e.y - c.z) < 105), d = hyp(q.x - c.x, q.z - c.z); if ((e || d < 105) && d > 40) { q.inf = 1; q.quiet = 1; s.roe = 'stealth'; s.found = 0; s.path = null; tnote(this, s, 'inf', '들킬 때까지 쏘지 않고 다가감'); this.talk(this.leader(s), 'inf'); this.sig(s); (this.tcS ||= []).push([s.id, 'inf', '', 0]); return false; } }
  if (t < (s.tcN || 0) || N < 3) return false; const F = [...foes].filter(e => e.state === 'ok'); if (!F.length) { if (q.inf === 1 && s.found) this.infOff(s, q); return false; }
  const e0 = F.sort((a, b) => hyp(a.x - c.x, a.z - c.z) - hyp(b.x - c.x, b.z - c.z))[0], E = this.men.filter(e => e.side !== s.side && e.state === 'ok' && hyp(e.x - e0.x, e.z - e0.z) < 22 && (F.includes(e) || t - e.spotT < 25)), g = ctr(E), D = hyp(g.x - c.x, g.z - c.z), n = E.length;
  if (q.inf === 1) { if (!s.found && D > 58) return false; this.infOff(s, q); } if (D > 112 || D < 16) return false; if (!hot && D > 80) return false;
  const inB = E.filter(e => this.inb(e) >= 0).length, tr = M.trAt(g.x, g.z, 7), inT = tr ? E.filter(e => M.lineDist(e.x, e.z, tr.l) < 3).length : 0, dug = E.filter(e => this.inb(e) >= 0 || M.trenchG[M.ci(e.x, e.z)] || M.coverAt(e.x, e.z, c.x, c.z) > .6).length >= n * .5, mg = E.find(e => e.mg), near2 = (o, r) => o.tc && !['sup', 'hold'].includes(o.tc.k) && hyp(o.tc.gx - g.x, o.tc.gz - g.z) < r;
  const base = { q, t0: t, gx: g.x, gz: g.z, G: E, T, D, b: inB > n * .5 ? this.inb(E.find(e => this.inb(e) >= 0)) : -1, tr: inT >= Math.max(1, n * .5) ? tr : null }, go = (k, o) => this.tacGo(s, { ...base, k, ...o }, eff, c);
  // 지원 사격: 다른 분대가 같은 적에게 들어가고 있으면 그동안 묶어 둔다
  if (T > 1 && D < 95 && !(t - (s.supT ?? -99) < 45)) { const o = this.squads.find(o => o !== s && o.side === s.side && near2(o, 24) && this.ok(o).length > 2); if (o) { s.supT = t; return go('sup', { o }); } }
  if (T > 1 && D > 22 && D < 85 && M.smokeOn(c.x, c.z, g.x, g.z) >= 3) return go('smk');
  if (base.tr && N >= 4 && D < 46) return go('tr');
  if (T > 1 && dug && n >= N && D > 25 && !(t - (s.hdT ?? -99) < 75)) { s.hdT = t; return go('hold'); }
  if (T > 2 && !dug && N >= n * 2 && N > 3 && D < 62) return go('rush');
  if (T < 3) return false; const lim = q.side === 'L' ? [1] : q.side === 'R' ? [-1] : [1, -1], W = lim.map(sg => this.flankWay(s, c, g, sg, E)).filter(Boolean).sort((a, b) => a.v - b.v); if (!W.length) { s.tcN = t + 6; return false; }
  if (T > 3 && N >= 6 && W.length > 1 && D > 26) return go('both', { W }); if (mg && N >= 4) { const f = W.map(w => { const a = Math.atan2(w.Q[0] - mg.x, w.Q[1] - mg.z) - mg.dir; return [w, Math.abs(Math.atan2(Math.sin(a), Math.cos(a)))]; }).sort((a, b) => b[1] - a[1])[0][0]; return go('mgn', { W: [f] }); } return go('flank', { W: [W[0]] });
};
S.infOff = function (s, q) { q.inf = 2; q.quiet = 0; if (s.roe === 'stealth') s.roe = 'free'; s.path = null; };
// ---------- 시작 ----------
S.tacGo = function (s, K, eff, c) {
  const t = this.t, th = { x: K.gx, z: K.gz }, L = this.leader(s); s.tc = K; s.pinT = 0; s.gar = null; K.ph = 0; K.B = []; s.thr = { x: K.gx, z: K.gz, t }; const N = eff.length;
  // 1조는 기관총과 유탄수를 앞세워 쏘고, 발 빠른 병사가 돈다
  const R = eff.slice().sort((a, b) => (b.mg ? 3 : b.w.g === 'gl' ? 1.2 : 0) - b.fit - b.nerve * .4 - (a.mg ? 3 : a.w.g === 'gl' ? 1.2 : 0) + a.fit + a.nerve * .4), one = m => { m.flk = 1; m.goal = m.path = null; return m; };
  if (K.W) { const nb = K.k === 'both' ? Math.max(2, N - 2 * Math.floor(N * .7 / 2)) : Math.max(1, Math.round(N * (K.k === 'mgn' ? .5 : .45))); K.A = R.slice(0, nb); const X = R.slice(nb), k = K.W.length; K.W.forEach((w, i) => K.B.push({ m: X.filter((_, j) => j % k === i).map(one), pts: w.pts, i: 0, sg: w.sg })); this.later(rnd(1.4, 2.2) + (4 - K.T) * .6, () => { if (s.tc === K && !K.ph) K.ph = 1; }); }
  else if (K.k === 'tr') { const nb = Math.max(1, Math.round(N * .45)); K.A = R.slice(0, nb); K.B.push({ m: R.slice(nb).map(one) }); this.trGo(s, K); } else if (K.k === 'rush' || K.k === 'smk') { const nb = N > 4 ? Math.max(1, Math.round(N * .3)) : 0; K.A = R.slice(0, nb); K.B.push({ m: R.slice(nb).map(one) }); K.ph = 3; K.at = t; } else K.A = eff.slice();
  for (const m of K.A) this.cover(m, m.x, m.z, 9, th, K.k === 'hold' ? '적을 묶어 둠' : '1조, 엄호 사격'); this.sig(s);
  const sg = K.B[0]?.sg, side = sg > 0 ? '왼쪽' : '오른쪽', say = { flank: sg > 0 ? 'left' : 'right', tr: 'base' }[K.k] || K.k; this.talk(L, say, { a: .9, by: K.B[0]?.m }); if (K.W && K.A[0]) this.later(3.4, () => s.tc === K && K.A.find(free) && this.talk(K.A.find(free), 'base'));
  tnote(this, s, K.k, { flank: `1조가 쏘는 동안 2조가 ${side}으로 돌아감`, mgn: `1조가 쏘는 동안 2조가 ${side}에서 기관총을 노림`, both: '가운데서 쏘고 두 조가 양옆으로 돌아감', tr: '한 조가 쏘고 한 조가 들어가 훑음', sup: `${K.o?.name}의 공격을 도움`, hold: '숨은 적이 많아 정면으로 밀지 않음' }[K.k]);
  if (K.k === 'hold' && !s.side) this.askHelp(s, K); return true;
};
// 혼자 밀 수 없는 적: 묶어 둔 채 지원을 요청한다
S.askHelp = function (s, K) {
  const e = this.view.enemies.filter(e => !e.gone && !e.ar && hyp(e.x - K.gx, e.y - K.gz) < 26).sort((a, b) => hyp(a.x - K.gx, a.y - K.gz) - hyp(b.x - K.gx, b.y - K.gz))[0], mt = this.byId.mt, nm = e ? '표적 ' + e.n : '앞의 적', cl = () => { K.go = 1; };
  if (!e || this.prop || this.sup9 || t9(this, s) || !this.ok(mt).length || !(mt.he > 0) || this.gun.st !== 'set' || this.t < (mt.fireT || 0) || hyp(e.x - this.gun.x, e.y - this.gun.z) > G.MTR || this.toughAt(e.x, e.y) || this.inDanger(e.x, e.y, 21).length) return this.say(s, ['dugin'], 1, 'dugin', 60);
  this.propose(s, `${nm}, 숨어 있는 적이 많습니다. 묶어 두겠습니다. 박격포로 때립니까?`, [{ n: '박격포 사격', re: /박격|고폭|쏴|때려|사격/, v: 0, f: () => { K.wt = this.t + 26; this.mortar(mt, { act: 'fire', place: { x: e.x, y: e.y, name: nm } }); } }, { n: '그대로 공격', re: /그대로|공격|돌격|밀어/, v: 'yes', f: cl }], 'dugin', () => !e.gone && s.tc === K);
};
const t9 = (o, s) => o.squads.some(q => !q.side && q.ck && !q.ck.old && o.t - q.ck.t < 20);
// ---------- 참호 소탕 ----------
S.trGo = function (s, K) {
  const P = [], l = K.tr.l; for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], n = Math.max(1, Math.round(hyp(b[0] - a[0], b[1] - a[1]) / 3)); for (let j = i > 1 ? 1 : 0; j <= n; j++) P.push([mix(a[0], b[0], j / n), mix(a[1], b[1], j / n)]); }
  const X = P.map(p => M.nearWalk(...p)).filter((p, i) => hyp(p[0] - P[i][0], p[1] - P[i][1]) < 2.5), E = K.G.filter(e => e.state === 'ok'), c = ctr(K.B[0].m.length ? K.B[0].m : K.A); let b = 0, bv = 1e9; X.forEach((p, i) => { const d = Math.min(99, ...E.map(e => hyp(e.x - p[0], e.z - p[1]))), v = hyp(p[0] - c.x, p[1] - c.z) + (d < 8 ? (8 - d) * 12 : 0) + (i && i < X.length - 1 ? 3 : 0); if (v < bv) { bv = v; b = i; } });
  K.k = 'tr'; K.P = X; K.en = b; K.t0 = this.t; const ei = E.length ? X.map((p, i) => [i, Math.min(...E.map(e => hyp(e.x - p[0], e.z - p[1])))]).sort((a, b) => a[1] - b[1])[0][0] : b < X.length / 2 ? X.length - 1 : 0, d = ei === b ? (b < X.length / 2 ? 1 : -1) : Math.sign(ei - b), all = K.B.flatMap(b => b.m).filter(m => m.state === 'ok');
  // 신병은 한 줄로 몰려가고 끝까지 훑지 않는다. 숙련병은 둘로 나뉘어 양쪽을 본다
  const two = K.T > 2 && all.length > 3 && b > 1 && b < X.length - 2; K.B = two ? [{ m: all.filter((_, i) => i % 2 === 0), i: b, d }, { m: all.filter((_, i) => i % 2), i: b, d: -d }] : [{ m: all, i: b, d, back: K.T > 1 }]; for (const o of K.B) { o.end = o.d > 0 ? X.length - 1 : 0; if (K.T < 2 && Math.random() < .45) { o.end = Math.round(mix(b, o.end, .6)); K.lazy = 1; } } K.ph = 10; K.w = this.t + (K.T < 2 ? rnd(1.5, 4) : .4);
};
S.throwAt = function (m, e, n = 3) { if (!m?.nade || m.anim) return false; const d = hyp(e.x - m.x, e.z - m.z); if (d < 9 || d > 28 || this.men.some(o => o.side === m.side && o.state !== 'dead' && o !== m && this.nearGo(o, e, 9))) return false; const t = this.t; m.nade--; m.anim = 'throw'; m.animT = t; m.cd = 1.6; m.goal = m.path = null; const q = this.sct((1.1 - m.aim) * n, 4); this.nades.push({ x: m.x, z: m.z, tx: e.x + q[0], tz: e.z + q[1], t0: t + .5, land: t + 1.8, boom: t + 3, side: m.side, by: m }); this.shout(m, '수류탄 던진다!'); this.note(m, '수류탄을 던졌다'); return true; };
S.trRun = function (s, K, E) {
  const t = this.t, P = K.P, B = K.B.map(b => (b.l = b.m.filter(free), b)), all = B.flatMap(b => b.l); if (!all.length) return this.tacEnd(s, '들어갈 병사가 없어 그만둠', 16);
  if (K.ph === 10) { if (t < K.w) return; const e = E.filter(e => e.seen)[0]; if (e && (K.nd || 0) < (K.T > 2 ? 2 : 1) && Math.random() < [0, .25, .7, 1, 1][K.T]) { K.nd = (K.nd || 0) + 1; const m = [...all, ...K.A.filter(free)].find(m => this.throwAt(m, e)); if (m) { K.w = t + 2.4; return; } } K.ph = 11; K.w = t + 16; const p = P[K.en]; all.forEach((m, i) => { const w = M.nearWalk(p[0] + (i % 3 - 1) * 1.1, p[1] + ((i / 3 | 0) - .5) * 1.1); this.go(m, w[0], w[1], 2, '참호로 뛰어듦'); }); this.talk(all[0], 'tin', { a: .7, by: all }); return; }
  if (K.ph === 11) { const p = P[K.en], n = all.filter(m => hyp(m.x - p[0], m.z - p[1]) < 4).length; if (n < Math.max(1, all.length * (K.T > 1 ? .6 : .4)) && t < K.w) { for (const m of all) if (!m.goal && hyp(m.x - p[0], m.z - p[1]) > 4) this.go(m, p[0], p[1], 2, '참호로 뛰어듦'); return; } if (!n) return this.tacEnd(s, '참호에 닿지 못함', 16); K.ph = 12; }
  let live = 0; for (const b of B) { if (b.fin || !b.l.length) continue; live++; const p = P[b.i], hd = b.l.slice().sort((a, c) => hyp(a.x - p[0], a.z - p[1]) - hyp(c.x - p[0], c.z - p[1])), e = hd[0].tgt || E.filter(e => e.seen && hyp(e.x - hd[0].x, e.z - hd[0].z) < 22)[0];
    if (e && K.T > 1 && !b.nd && Math.random() < .3 * K.T) { b.nd = 1; if (hd.some(m => this.throwAt(m, e, 2))) { b.w = t + 2; continue; } } if (e && t < (b.w2 || 0)) { for (const m of hd.slice(0, 2)) if (m.goal && hd[0].tgt) m.goal = m.path = null; continue; } if (t < (b.w || 0)) continue; if (e) { b.w2 = t + 1.7; b.w = 0; }
    if (hyp(hd[0].x - p[0], hd[0].z - p[1]) < 2.2 || (b.st = (b.st || 0) + 1) > 6) { b.st = 0; if (b.i === b.end) { if (b.back) { b.back = 0; b.d *= -1; b.end = b.d > 0 ? P.length - 1 : 0; if (Math.abs(b.end - K.en) < 2) b.fin = 1; } else b.fin = 1; if (b.fin) continue; } b.i = clamp(b.i + b.d, 0, P.length - 1); }
    hd.forEach((m, j) => { const q = P[clamp(b.i - b.d * (K.T > 1 ? j : j >> 2), 0, P.length - 1)]; if (!m.goal || hyp(m.goal.x - q[0], m.goal.z - q[1]) > 2) this.go(m, q[0], q[1], K.T > 2 ? 1.5 : 2, '참호 소탕'); }); }
  if (live) return; const rest = this.men.filter(e => e.side !== s.side && e.state === 'ok' && M.lineDist(e.x, e.z, K.tr.l) < 3); if (rest.some(e => e.seen || s.side)) { if (!K.re) { K.re = 1; for (const b of B) { b.fin = 0; b.d *= -1; b.end = b.d > 0 ? P.length - 1 : 0; } this.talk(all[0], 'miss'); return; } return this.tacEnd(s, '참호에 적이 아직 남아 있음', 6); }
  this.talk(all[0], 'tok'); if (rest.length && !s.side) this.stats.lazy = (this.stats.lazy || 0) + 1; this.tacEnd(s, '참호를 끝까지 훑음', 5);
};
// ---------- 0.5초마다 ----------
S.tacRun = function (s, K, q, l, c) {
  const t = this.t, dt = t - K.t0, th = { x: K.gx, z: K.gz }; let E = K.G.filter(e => e.state === 'ok'); if (!K.sc || t - K.sc > 1.5) { K.sc = t; for (const e of this.men) if (e.side !== s.side && e.state === 'ok' && e.seen && !E.includes(e) && hyp(e.x - K.gx, e.z - K.gz) < 20) { K.G.push(e); E.push(e); } }
  // 못 본 지 오래된 적은 없는 셈 친다. 다가가면 다시 보인다
  const V = E.filter(e => e.seen || t - e.spotT < 12); if (V.length) { const g = ctr(V); K.gx = mix(K.gx, g.x, .3); K.gz = mix(K.gz, g.z, .3); K.vt = t; } K.A = K.A.filter(m => m.state === 'ok'); for (const b of K.B) b.m = b.m.filter(m => m.state === 'ok');
  const fl = K.B.flatMap(b => b.m), into = fl.some(m => hyp(m.x - K.gx, m.z - K.gz) < 11) || this.men.some(m => m.side === s.side && m.s !== s && m.state === 'ok' && hyp(m.x - K.gx, m.z - K.gz) < 11); if (K.A.length && !into) s.supp = { x: K.gx, z: K.gz, end: t + 1.2 }; else s.supp = null; s.contactT = Math.max(s.contactT, t - 4);
  if (dt > 80) return this.tacEnd(s, '시간이 걸려 다시 나아감', 10), true; if (K.k === 'tr') { this.trRun(s, K, E); return true; } if (!E.length || t - (K.vt ?? K.t0) > 14) { this.tacEnd(s, E.length ? '적이 자리를 떠남' : '적을 처리함', 3); return true; }
  if (K.k === 'sup') { const o = K.o; if (dt > 30 || !o.tc && dt > 4 || !this.ok(o).length) this.tacEnd(s, '지원 사격을 마침', 4); return true; }
  if (K.k === 'hold') { if (K.go || E.length < this.ok(s).length * .6 || dt > (K.wt ? K.wt - K.t0 : 24) || M.smokeOn(c.x, c.z, K.gx, K.gz) >= 3) this.tacEnd(s, '다시 나아감', K.go ? 0 : 1); return true; }
  if (K.ph === 0) return true;
  if (K.ph === 1) { let wait = 0, ok = 0; for (const b of K.B) { const m9 = b.m.filter(free); if (!m9.length) { b.out = 1; continue; } if (b.out) continue; if (b.at) { ok++; continue; } const p = b.pts[b.i], g = ctr(m9), last = b.i === b.pts.length - 1; if (avg(m9, 'sup') > .62) b.hs = (b.hs || 0) + .5; else b.hs = Math.max(0, (b.hs || 0) - .5); if (b.hs > 4) { b.out = 1; for (const m of m9) { m.flk = 0; m.goal = m.path = null; this.cover(m, m.x, m.z, 9, th); } this.talk(m9[0], 'back'); continue; }
      if (hyp(g.x - p[0], g.z - p[1]) < (last ? 5 : 7) || (b.st = (b.st || 0) + .5) > 14) { b.st = 0; if (last) { b.at = t; for (const m of m9) this.cover(m, p[0], p[1], 6, th, '측면에 자리 잡음'); this.later(1.6, () => s.tc === K && this.talk(m9[0], 'fup')); ok++; continue; } b.i++; } wait++; const w = b.pts[b.i], o = b.pts[b.i - 1] || [g.x, g.z], a = Math.atan2(w[0] - o[0], w[1] - o[1]); m9.forEach((m, j) => { const k = j % 2 ? 1 : -1, sd = k * 1.6, bk = (j >> 1) * 2.2, z = M.nearWalk(w[0] + Math.cos(a) * sd - Math.sin(a) * bk, w[1] - Math.sin(a) * sd - Math.cos(a) * bk); if (!m.goal || hyp(m.goal.x - z[0], m.goal.z - z[1]) > 1.5) this.go(m, z[0], z[1], 2, K.k === 'both' ? '양쪽으로 우회' : '측면으로 우회'); }); }
    if (!ok && !wait) { this.tacEnd(s, '우회하던 조가 막혀 그만둠', 22); return true; } if (ok) K.w1 ||= t; if (ok && (!wait || t - K.w1 > 12)) { K.ph = 2; K.at = t; } return true; }
  // 옆에서 몇 초 쏜 뒤 들어간다. 건물이면 건물 진입으로, 참호면 참호 소탕으로 이어진다
  if (K.ph === 2) { if (t - K.at < (K.T > 3 ? 3.5 : 5)) return true; if (K.b >= 0 && !M.buildings[K.b].down && M.buildings[K.b].doors.length && this.foesIn(K.b, s.side).length) { const b = M.buildings[K.b]; this.tacEnd(s, '옆에서 건물로 들어감', 4); s.steps.unshift(q); s.step = { act: 'clear', b: K.b, x: b.x, z: b.z, auto: 1 }; s.path = null; return true; } if (K.tr && this.ok(s).length > 3) { this.trGo(s, K); return true; } K.ph = 3; K.at = t; return true; }
  const go = K.B.filter(b => !b.out).flatMap(b => b.m).filter(free); if (!go.length) { this.tacEnd(s, '더 나아가지 못함', 16); return true; }
  if (!K.as) { K.as = 1; const e = V[0]; if (e && K.k !== 'rush' && K.k !== 'smk') { const m = go.find(m => this.throwAt(m, e)); if (m) { K.at = t + 2; return true; } } } if (t < K.at) return true;
  if (!K.ch) { K.ch = 1; K.at = t; if (K.k !== 'rush' && K.k !== 'smk') this.talk(go[0], 'asl', { a: 0 }); }
  if (avg(go, 'sup') > .72 && (K.hs = (K.hs || 0) + .5) > 3) { this.talk(go[0], 'back'); this.tacEnd(s, '사격이 거세 멈춤', 14); return true; }
  go.forEach((m, i) => { if (m.goal || m.tgt && t - K.at < 1.5) return; const e = V.slice().sort((a, b) => hyp(a.x - m.x, a.z - m.z) - hyp(b.x - m.x, b.z - m.z))[i % Math.min(2, V.length || 1)] || th, d = hyp(e.x - m.x, e.z - m.z); if (d < 6) return; const k = K.k === 'rush' || K.k === 'smk' ? Math.min(d - 4, 22) : d - 4, w = M.nearWalk(m.x + (e.x - m.x) / d * k + rnd(-1.5, 1.5), m.z + (e.z - m.z) / d * k + rnd(-1.5, 1.5)); if ((m.asT || 0) > t) return; m.asT = t + 2.2; if (K.T > 1 && d > 14 && i % 2) this.cover(m, w[0], w[1], 5, e, '돌격'); else this.go(m, w[0], w[1], 2, '돌격'); });
  if (t - K.at > (K.k === 'rush' || K.k === 'smk' ? 14 : 16)) this.tacEnd(s, '적 자리까지 밀고 들어감', 5); return true;
};
{ const b0 = S.brain; S.brain = function (s) { { const K = s.tc, q = s.step; /* 같은 곳을 다시 공격하라는 명령이면 하던 전술을 이어 간다 */ if (K && K.q !== q) { if (q?.act === 'attack' && !q.side && !q.adv && !q.sub && hyp(q.x - K.q.x, q.z - K.q.z) < 22) K.q = q; else this.tacEnd(s); } } if (s.step?.act !== 'attack' && s.inf9 && s.roe === 'stealth') { s.roe = 'free'; s.inf9 = 0; } if (s.step?.inf === 1) s.inf9 = 1; else if (s.step?.inf) s.inf9 = 0; b0.call(this, s); }; }
// 지도 화살표: 나뉘어 움직이는 조가 갈 길
G.tacArr = s => { const K = s.tc; if (!K || s.side) return []; if (K.W && K.ph < 2) return K.B.filter(b => b.pts && !b.at && !b.out && b.m.length).map(b => { const c = ctr(b.m); return [[c.x, c.z], ...b.pts.slice(b.i)]; }); if (K.k === 'tr') return K.B.filter(b => !b.fin && b.m.length).map(b => { const c = ctr(b.m); return [[c.x, c.z], ...(K.ph < 12 ? [K.P[K.en]] : []), K.P[b.end]]; }); if (K.B.length && K.ph > 1) return K.B.filter(b => !b.out && b.m.length).map(b => { const c = ctr(b.m); return [[c.x, c.z], [K.gx, K.gz]]; }); return []; };
G.drawTac = (g, L, P, k, col) => { for (const s of L) for (const A of G.tacArr(s)) { const q = A.map(p => P(p[0], p[1])); if (q.length < 2 || hyp(q[0][0] - q[q.length - 1][0], q[0][1] - q[q.length - 1][1]) < 8) continue; g.save(); g.lineJoin = g.lineCap = 'round'; for (const [c, w] of [['#fff', 7.5], [col[s.id], 4.5]]) { g.strokeStyle = c; g.lineWidth = w * k; g.beginPath(); g.moveTo(...q[0]); for (let i = 1; i < q.length - 1; i++) g.quadraticCurveTo(...q[i], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2); const e = q[q.length - 1]; g.lineTo(...e); g.stroke(); } const e = q[q.length - 1], o = q[q.length - 2]; g.translate(...e); g.rotate(Math.atan2(e[1] - o[1], e[0] - o[0])); g.fillStyle = col[s.id]; g.strokeStyle = '#fff'; g.lineWidth = 1.6 * k; g.beginPath(); g.moveTo(13 * k, 0); g.lineTo(-6 * k, -9 * k); g.lineTo(-6 * k, 9 * k); g.closePath(); g.fill(); g.stroke(); g.restore(); } };
})(window);