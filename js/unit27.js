// 11.27 부대 움직임: C4를 바로 던지기, 끝까지 따라다니는 엄호, 남은 분대의 합류 요청, 저격의 벽 관통, 옆 부대 보급
// flow25.js 뒤, main.js 앞에서 읽는다. 대사는 text/x27.js
(function (G) {
const M = G.M, S = G.Sim.prototype, hyp = Math.hypot, near = (a, b) => hyp(a.x - b.x, a.z - b.z), Y = m => M.h(m.x, m.z) + (m.up || 0), clamp = M.clamp, H1 = [1.7, 1.05, .35], INF = /^p[1-4]$/, MB = M.mix;
const N = G.UN27 = {
  run: 45,            // 이 거리(m) 안이면 분대는 그대로 두고 던질 병사만 뛰어간다
  far: 25.5,          // C4를 던지는 거리
  cov: [12, 40, 50],  // 엄호: 가장 가까이, 좋은 거리의 끝, 이보다 멀면 따라붙는다
  join: [12, 320, 75, 200], // 합류 요청: 공격이 시작된 뒤 초, 거리, 답이 없을 때와 거절됐을 때 다시 묻기까지 초
  tk: 65,             // 함께 보급받는 거리
  k14: [1, 2.3, .5], am: [2, 4, .72], // 벽 관통: 뚫는 벽의 수, 벽 하나의 두께(m), 남는 명중률
  known: 20,          // 벽 너머로는 이 초 안에 확인됐고 그 자리에 있는 적만 쏜다
  back: 90            // 이 초 안에 보고된 적이 가리지 않고 있으면 저격수가 조준경으로 다시 찾는다
};
const veh = (sim, x, z) => sim.armor.some(a => hyp(a.x - x, a.z - z) < 4.5) || M.nests.some(n => !n.gone && n.roof && hyp(n.x - x, n.z - z) < 3.4);

// ---------- 저격: K14는 얇은 벽 한 겹, 대물저격총은 두꺼운 벽까지 뚫는다. 언덕, 벙커, 차량은 못 뚫는다 ----------
// 1 훤히 보임, 0~1 벽을 뚫고 쏨, 0 막힘
S.pen27 = function (w, ax, ay, az, bx, by, bz) {
  const L = M.los(ax, ay, az, bx, by, bz); if (L >= 0) return L < 1.9 ? 1 : 0;
  const P = w.am ? N.am : N.k14, D = hyp(bx - ax, bz - az), n = Math.ceil(D / .4), st = D / n; let r = 0, w0 = 0, sf = 0;
  for (let i = 1; i < n; i++) { const t = i / n, x = MB(ax, bx, t), z = MB(az, bz, t), y = MB(ay, by, t), k = M.ci(x, z), h = M.h(x, z), e = Math.min(t, 1 - t) * D, b = M.bld[k];
    if (y < h + .05 && e > 2.6) return 0;
    if (y - h < 6) sf += M.soft[k] * st; if (sf > 1.9) return 0;
    const wall = M.block[k] && y < h + M.block[k] && !(e < 2.2 && M.block[k] < 1.5) || b >= 0 && y > h + 2.5 && M.buildings[b].st === 'ok' && y < h + (M.buildings[b].vh || M.buildings[b].h);
    if (!wall) { r = 0; continue; }
    if (!r) { if (++w0 > P[0]) return 0; if (!w.am && b >= 0 && this.sturdy(b)) return 0; if (b < 0 && (M.block[k] > 1.9 || veh(this, x, z))) return 0; }
    r += st; if (r > P[1]) return 0; }
  return M.smokeOn(ax, az, bx, bz) > 1 ? 0 : P[2] ** Math.max(1, w0);
};
const stay = (sim, e, n) => { const t = sim.t; if (e.seen && t - (e.spotT ?? -99) < 3) return true; return t - (e.spotT ?? -99) < n && e.x27 !== undefined && hyp(e.x - e.x27, e.z - e.z27) < 3; };
const pen = (sim, g, e, x = g.x, z = g.z) => sim.pen27(g.w, x, M.h(x, z) + (x === g.x ? g.up || 0 : 0) + 1.05, z, e.x, Y(e) + Math.max(.8, H1[e.st] * .92), e.z);
// 벽 너머로 쏠 적: 방금 확인됐고, 말한 표적 둘레에 있고, 곁에 아군이 없다
S.wall27 = function (s, q, g) { let b = null, bs = -1e9; const t = this.t;
  for (const e of this.men) { if (!e.side || e.state !== 'ok' || !e.known || !stay(this, e, N.known)) continue; const d = near(e, g); if (d > g.w.rg - 4 || d < 12 || !q.any && hyp(e.x - q.x, e.z - q.z) > 42) continue;
    const v = (e.cm9 ? 200 : e.mg || e.lead || e.rpg ? 25 : 0) - d * .3 + (e === g.wal27 ? 15 : 0); if (v <= bs || this.men.some(o => !o.side && o.state !== 'dead' && near(o, e) < 4)) continue; const k = pen(this, g, e); if (k > 0 && k < 1) { bs = v; b = e; } }
  return b; };
const sn0 = S.snNow; S.snNow = function (s, q, g) { return sn0.call(this, s, q, g) || this.wall27(s, q, g); };
// 명령받은 저격수가 바로 보이는 적이 없으면, 벽 너머의 적을 겨눈다
const pc0 = S.perceive; S.perceive = function (m) { pc0.call(this, m); if (m.side || m.w.g !== 'sr') return; m.wal27 = null; const s = m.s, q = s.snipe; if (!q || this.learn || m.goal || s.id !== 'rc' || !s.fo) return;
  for (const [e, d] of m.vis) if (e.state === 'ok' && d < m.w.rg && this.scoutFire(s, e)) return;
  // 이미 보고된 적이 가리지 않고 서 있으면 조준경으로 다시 찾아낸다: 그 자리에 있으면 1초, 옮겼으면 3초쯤
  { const t = this.t; let n = 0; for (const e of this.men) { if (!e.side || e.state !== 'ok' || !e.known || t - (e.spotT ?? -99) > N.back || hyp(e.x - q.x, e.z - q.z) > 44) continue; const d = near(e, m); if (d > m.w.rg - 4 || d < 8 || pen(this, m, e) < 1) continue; n++; if (t - (m.lk27 ??= t) > (stay(this, e, N.back) ? 1.2 : 3)) { m.vis.set(e, d); e.spotT = t; e.seen = true; if (s.step?.act === 'snipe') s.step.t1 = t; return; } } if (!n) m.lk27 = undefined; else return; }
  const e = this.wall27(s, { x: q.x, z: q.z }, m); if (e) { m.wal27 = e; m.vis.set(e, near(e, m)); if (s.step?.act === 'snipe') s.step.t1 = this.t; if (!s.wl27 || this.t - s.wl27 > 60) { s.wl27 = this.t; this.rec(s, '자체 판단', `벽 너머의 적을 ${m.w.am ? '대물저격총' : 'K14'}로 관통 사격`); } } };
S.penHit27 = function (m, T) { const k = pen(this, m, T); return k === 1 ? .3 : k || .1; };
// 겨눈 적이 몸을 낮춰 가려도, 벽을 뚫거나 머리 위를 스칠 수 있으면 사격을 그만두지 않는다
S.thru27 = function (m, T) { if (m.side || m.w.g !== 'sr' || !m.s.snipe) return false; if (pen(this, m, T) > 0) { m.wal27 = T; return true; } return false; };
S.escOk27 = function (s, u) { return !s.side && !this.learn && INF.test(s.id) && !s.hv && INF.test(u.id) && !u.hv; };
// 쏠 자리를 찾을 때: 알려진 적이 정말 보이는(또는 벽을 뚫을 수 있는) 자리를 먼저 고른다.
// 가까이(45m) 없으면 85m까지 넓혀 보되, 적에게서 멀어지는 쪽이나 적 곁으로는 가지 않는다. 11.26은 적이 안 보이는 자리로 두 번 옮기고 끝났다
const sp0 = S.snSpot; S.snSpot = function (s, q, g, c) { const p = sp0.call(this, s, q, g, c); if (q.car || s.id !== 'rc' || s.side || this.learn) return p;
  const E = this.snEyes(q); if (!E.length) return p; const RG = g.w.rg - 8, d0 = hyp(g.x - q.x, g.z - q.z), ok = (x, z) => E.reduce((a, e) => hyp(e[0] - x, e[2] - z) > g.w.rg - 5 ? a : a + this.pen27(g.w, x, M.h(x, z) + 1.05, z, ...e), 0); if (p && ok(...p) > 0) return p;
  const Z = q.oldP || [], V = this.view.enemies.filter(e => !e.gone); let b = null, bs = -1e9;
  for (let z = 5; z < M.MD - 4; z += 6) for (let x = 5; x < M.MW - 4; x += 6) { const D = hyp(x - c.x, z - c.z), d = hyp(x - q.x, z - q.z); if (D > 85 || d < 45 || d > RG || d > d0 + 8) continue; const k = M.ci(x, z); if (!M.walk[k] || M.bld[k] >= 0 || M.wet[k] || Z.some(o => hyp(o[0] - x, o[1] - z) < 14)) continue; const v = M.coverAt(x, z, q.x, q.z) * 18 - D * .5 + M.soft[k] * 6; if (v + 40 < bs) continue; const n = ok(x, z); if (!(n > 0)) continue; const w = v + Math.min(n, 2) * 20 - (V.some(e => hyp(e.x - x, e.y - z) < 48) ? 50 : 0); if (w > bs) { bs = w; b = [x, z]; } }
  return b || p; };

// ---------- C4: 가장 빨리 던질 수 있는 병사가 바로 던지고, 던진 직후에 엄폐한다 ----------
const sap0 = S.sapper; S.sapper = function (s, q, l, c) {
  if (q.ph === 3 || !(s.c4 > 0)) return sap0.call(this, s, q, l, c);
  const t = this.t, CR = 10.4 * (s.u9?.pw ? 1.2 : 1), FUSE = 4.4 * (s.u9?.fu ? .8 : 1), mn = CR + 1.6; q.t27 ??= t; s.gar = null; s.hold = 0;
  const T = q.T ||= this.c4aim(s, q); if (T.a) { T.x = T.a.x; T.z = T.a.z; }
  const b = T.b >= 0 ? M.buildings[T.b] : null, tx = b ? b.x : T.x, tz = b ? b.z : T.z, ty = M.h(tx, tz) + 1.4, dist = (x, z) => b ? this.edge(b, x, z) : hyp(x - tx, z - tz), tr = M.trenchG[M.ci(tx, tz)], k9 = b ? .55 : .12;
  const at = (x, z, up = 0, f = N.far) => { const d = dist(x, z); return d >= mn && d <= f && (tr || M.los(x, M.h(x, z) + up + 1.4, z, tx + (x - tx) * k9, ty, tz + (z - tz) * k9) >= 0); };
  const stop = m => { s.step = s.path = null; s.hold = 1; this.post(s, c.x, c.z, 11); this.fail(s, m); };
  const eff = l.filter(m => !m.panic && !m.lock && !m.cl && (!m.task || m.task.k !== 'pz' && !m.task.v)); if (!eff.length) return; const h30 = G.c430g?.(this, s), E30 = h30 ? (L => L.length ? L : eff)(eff.filter(m => h30.includes(m))) : eff; /* 특전사는 C4가 남은 대원이 던진다 */
  if (t - q.t27 > 110) return stop('사격이 거세 C4를 던질 거리까지 다가가지 못했습니다');
  // 지금 던질 수 있는 병사
  let g = E30.filter(m => m !== q.ex && m.sup < .8 && (at(m.x, m.z, m.up) || m === q.g && near(m, { x: q.p[0], z: q.p[1] }) < 2.5 && dist(m.x, m.z) >= mn - .5 && dist(m.x, m.z) < 27)).sort((a, b) => (a.sup * 3 + (a.mg ? 1 : 0) - (a.role === '폭파병' ? .6 : 0)) - (b.sup * 3 + (b.mg ? 1 : 0) - (b.role === '폭파병' ? .6 : 0)))[0];
  const ask = () => { if (q.ok1) return false; const F = this.inDanger(tx, tz, CR + 4).filter(o => o.s !== s || o.h); if (!F.length) return false; s.step = s.path = null; s.hold = 1; this.post(s, c.x, c.z, 11); this.propose(s, `C4 폭파: ${this.warnText(F)}`, [{ n: '폭파', v: 'c4', f: () => { this.clearOut(F, tx, tz); s.steps.unshift({ ...q, ok1: 1, t27: undefined, ph: undefined, g: null, p: null }); s.step = null; } }], 'mclose'); return true; };
  if (!g) {
    if (q.ph === 2 && q.g?.state === 'ok' && !q.g.panic && eff.includes(q.g)) { const m = q.g; if (t - q.r27 < 14 && !(m.sup > .85 && t - q.r27 > 5)) { if (!m.goal) { m.hold = 0; this.go(m, q.p[0], q.p[1], 2, 'C4 던지러 감'); if (!m.goal && near(m, { x: q.p[0], z: q.p[1] }) < 2) { q.ex = m; q.ph = undefined; } } this.c4cv27(s, tx, tz); return; } q.ex = m; }
    // 뛰어갈 병사와 던질 자리: 길이 가장 짧은 쪽
    let bm = null, bp = null, bd = 1e9; const C = E30.filter(m => m !== q.ex || E30.length === 1).sort((a, b) => dist(a.x, a.z) - dist(b.x, b.z)), R = [...new Set([...C.slice(0, 4), ...C.filter(m => m.role === '폭파병')])], ex = b ? Math.max(b.w, b.d) / 2 : 0;
    for (const m of R) { const a0 = Math.atan2(m.x - tx, m.z - tz), L = []; for (const da of [0, .2, -.2, .45, -.45, .75, -.75, 1.1, -1.1, 1.6, -1.6, 2.3, -2.3, 3.1]) for (let r = ex + N.far - 1; r > mn * .8; r -= 2.5) { const x = tx + Math.sin(a0 + da) * r, z = tz + Math.cos(a0 + da) * r; if (x < 4 || z < 4 || x > M.MW - 4 || z > M.MD - 4) continue; const k = M.ci(x, z); if (!M.walk[k] || M.bld[k] >= 0 || !at(x, z, 0, N.far - 1)) continue; L.push([x, z, hyp(x - m.x, z - m.z)]); break; }
      for (const p of L.sort((a, b) => a[2] - b[2]).slice(0, 3)) { const e = m.sup * 14 + (m.mg ? 4 : 0) - (m.role === '폭파병' ? 2.5 : 0) + (this.men.some(f => f.side && f.state === 'ok' && f.known && hyp(f.x - p[0], f.z - p[1]) < 11) ? 12 : 0); if (p[2] + e >= bd) continue; let d = 0, o = [m.x, m.z]; for (const w of M.path(m.x, m.z, p[0], p[1])) { d += hyp(w[0] - o[0], w[1] - o[1]); o = w; } if (hyp(o[0] - p[0], o[1] - p[1]) > 3) continue; if (d + e < bd) { bd = d + e; bm = m; bp = p; q.d27 = d; } } }
    if (!bm) { if ((q.no27 = (q.no27 || 0) + 1) < 6) { q.ex = null; return; } return stop('C4를 던질 만한 자리에 다가갈 수 없습니다'); }
    if (q.d27 > N.run) { s.steps.unshift(q); q.ph = undefined; s.step = { act: 'move', x: bp[0], z: bp[1], fast: 1, sub: 1, c27: q }; s.path = null; if (!q.sd27) { q.sd27 = 1; this.rec(s, '자체 판단', `C4를 던질 거리까지 이동. 표적까지 ${Math.round(dist(c.x, c.z))}m`); } return; }
    if (ask()) return; q.ph = 2; q.g = bm; q.p = bp; q.r27 = t; bm.hold = 0; bm.goal = bm.path = null; bm.task = bm.anim = null; bm.win = null; this.go(bm, bp[0], bp[1], 2, 'C4 던지러 감'); for (const m of eff) if (m !== bm && /^이동$|약진/.test(m.why || '')) m.goal = m.path = null; this.c4cv27(s, tx, tz); return; }
  if (ask()) return;
  let X = tx, Z = tz; if (!b && !T.a && !this.learn) { const n = this.c4aim(s, { x: tx, z: tz, b: -1 }), d = n.mv ? hyp(n.x - g.x, n.z - g.z) : 0; if (n.mv && d < 27 && d > mn - .5 && !this.inDanger(n.x, n.z, CR + 2).some(o => o.s !== s || o.h)) { T.x = X = n.x; T.z = Z = n.z; } }
  if (b) { const d = dist(g.x, g.z), D = hyp(g.x - b.x, g.z - b.z) || 1; X = g.x + (b.x - g.x) / D * (d + 1); Z = g.z + (b.z - g.z) / D * (d + 1); for (let i = 0; i < 30 && this.edge(b, X, Z) > .6; i++) { X += (b.x - g.x) / D * .6; Z += (b.z - g.z) / D * .6; } }
  else { const o = this.sct((1.2 - g.aim) * 1.4 / (1 + .2 * (s.u9?.ac || 0)), 4); X += o[0]; Z += o[1]; }
  g.goal = g.path = null; g.win = null; if (g.st === 2) g.st = 1; g.face = g.dir = Math.atan2(X - g.x, Z - g.z); g.anim = 'throw'; g.animT = t; g.cd = 2; s.c4--; G.c430g?.(this, s, g); s.cU22 = (s.cU22 || 0) + 1; this.shout(g, 'C4 던진다! 다 숨어!', 1); this.note(g, 'C4를 던졌다');
  this.nades.push({ c4: 1, cr: CR, x: g.x, z: g.z, tx: X, tz: Z, t0: t + .5, land: t + 1.8, boom: t + 1.8 + FUSE, side: 0, by: g, warn: false, b: T.b, s, R: s.R }); q.ph = 3; q.end = t + FUSE + 3.6; s.supp = null; this.rec(s, '시작', `C4 투척 (명령 뒤 ${Math.round(t - q.t27)}초). ${FUSE.toFixed(1).replace('.0', '')}초 뒤 폭발. 남은 C4 ${s.c4}개`);
  const a0 = Math.atan2(c.x - X, c.z - Z), hx = X + Math.sin(a0) * (CR + 16), hz = Z + Math.cos(a0) * (CR + 16), hide = m => { if (m.panic || m.task || m.state !== 'ok') return; m.hold = 0; if (hyp(m.x - X, m.z - Z) < CR + 12) this.cover(m, hx, hz, 10, { x: X, z: Z }, '폭발 피해 엄폐'); else if (!M.trenchG[M.ci(m.x, m.z)] && this.inb(m) < 0 && M.coverAt(m.x, m.z, X, Z) < .5) this.cover(m, m.x, m.z, 8, { x: X, z: Z }, '폭발 대비 엄폐'); };
  this.later(.3, () => { for (const m of this.ok(s)) if (m !== g) hide(m); }); this.later(.95, () => { g.anim = null; hide(g); });
  this.later(FUSE - .6, () => { for (const m of this.ok(s)) if (!m.panic && !m.goal) { m.st = 2; m.shock = this.t + 2; } if (this.ok(s).length) s.duck = this.t + 2.4; });
};
// 던지러 가는 동안 나머지는 그 자리에서 쏴 준다
S.c4cv27 = function (s, x, z) { if (s.roe === 'free' && this.view.enemies.some(e => !e.gone && hyp(e.x - x, e.y - z) < 20) && !this.men.some(m => !m.side && m.state !== 'dead' && hyp(m.x - x, m.z - z) < 12)) s.supp = { x, z, end: this.t + 1.2 }; };

// ---------- 수류탄: 조금만 가면 되면 대형을 짜지 않고 가까운 병사만 다가가 던진다 ----------
const nd0 = S.nadeStep; S.nadeStep = function (s, q, l, c) {
  if (!q.ph && !q.bk && !s.side && !q.no27) { const t = this.t, H = l.filter(m => m.nade > 0 && !m.task && !m.panic).sort((a, b) => near(a, q) - near(b, q))[0], d = H ? near(H, q) : 0; q.t0 ??= t;
    if (H && d > 25 && d < 25 + N.run) { q.r27 ??= t; if (t - q.r27 < 15) { if (!H.goal || H.why !== '수류탄 던지러 감') { const w = M.nearWalk(q.x + (H.x - q.x) / d * 22, q.z + (H.z - q.z) / d * 22); H.hold = 0; H.goal = H.path = null; this.go(H, w[0], w[1], 2, '수류탄 던지러 감'); } this.c4cv27(s, q.x, q.z); return; } q.no27 = 1; } }
  return nd0.call(this, s, q, l, c);
};

// ---------- 엄호: 새 명령을 받을 때까지 그 부대를 따라다니며, 그 부대를 노리는 적부터 쏜다 ----------
const esc = s => [s.step, ...s.steps].find(k => k?.act === 'follow' && k.cov);
const sees = (m, T) => { const d = near(m, T); if (d > m.w.rg * .95) return false; const L = M.los(m.x, Y(m) + 1.2, m.z, T.x, Y(T) + 1.1, T.z); return L >= 0 && L < 1.9; };
const threat = (sim, s, u, m) => { const t = sim.t, L = sim.ok(s).filter(o => !o.goal), P = [L[0], L[L.length >> 1]].filter(Boolean); let b = null, bs = -1e9; for (const e of sim.men) { if (!e.side || e.state !== 'ok' || !e.known || t - (e.spotT ?? -99) > 12) continue; const d = hyp(e.x - m.x, e.z - m.z); if (d > 130) continue; const v = (e.tgt?.s === u ? 60 : 0) + (e.mg ? 20 : 0) - d * .5 - (sim.men.some(o => !o.side && o.s !== s && o.state !== 'dead' && near(o, e) < 13) ? 70 : 0) + (P.some(o => sees(o, e)) ? 45 : 0); if (v > bs) { bs = v; b = e; } } return b; };
// 엄호할 자리: 대상의 옆이나 뒤, 적이 보이고 대상을 사이에 두지 않는 곳
const spot = (sim, s, u, c, m, T) => { const DT = near(T, m), at = Math.atan2(m.x - T.x, m.z - T.z); let b = null, bs = -1e9;
  for (let i = 0; i < 90; i++) { const a = Math.random() * 6.283, r = N.cov[0] + Math.random() * (N.cov[1] - N.cov[0] - 4), p = M.nearWalk(clamp(m.x + Math.sin(a) * r, 5, M.MW - 5), clamp(m.z + Math.cos(a) * r, 5, M.MD - 5)), k = M.ci(...p), d = hyp(p[0] - T.x, p[1] - T.z); if (M.bld[k] >= 0 || M.wet[k] || d < Math.max(16, DT - 6) || d > 115 || hyp(p[0] - c.x, p[1] - c.z) > 32) continue;
    let da = Math.atan2(p[0] - T.x, p[1] - T.z) - at; da = Math.abs(Math.atan2(Math.sin(da), Math.cos(da))); const v = M.coverAt(p[0], p[1], T.x, T.z) * 20 - hyp(p[0] - c.x, p[1] - c.z) * .9 - Math.abs(r - 22) * .4 - (da * d < 5 ? 16 : 0) - (sim.squads.some(o => !o.side && o !== s && o !== u && sim.ok(o).length && hyp(sim.mid(o).x - p[0], sim.mid(o).z - p[1]) < 10) ? 14 : 0); if (v <= bs) continue;
    const L = M.los(p[0], M.h(...p) + 1.2, p[1], T.x, Y(T) + 1.1, T.z); if (L < 0 || L > 1.9) continue; bs = v; b = p; }
  return b; };
S.escort27 = function (s, q, u, l, c, hot) {
  const t = this.t, m = this.mid(u), d = hyp(m.x - c.x, m.z - c.z), mv = !!u.step && !['defend', 'halt', 'ambush'].includes(u.step.act); q.x = m.x; q.z = m.z; q.name = u.name; s.cv27 = u; s.cvT27 = t; if (s.roe !== 'hold' && s.roe !== 'avoid') s.roe = 'free'; if (s.fo) s.fo.t = t;
  if (u.step?.act === 'retreat' || u.step?.refit) q.bk27 = t; const bk = t - (q.bk27 ?? -99) < 5, T = threat(this, s, u, m), go = (x, z, fast) => { const w = M.nearWalk(clamp(x, 5, M.MW - 5), clamp(z, 5, M.MD - 5)); if (hyp(w[0] - c.x, w[1] - c.z) < 4) return false; s.steps.unshift(q); s.step = { act: 'move', x: w[0], z: w[1], fast: fast ? 1 : 0, ch: t, sub: 1, e27: 1 }; s.path = null; return true; }, post = g => { if (!(s.pt > t - g)) { s.pt = t; this.post(s, c.x, c.z, 9, bk ? 1 : 0); } };
  if (T && s.roe === 'free' && !this.men.some(o => !o.side && o.s !== s && o.state !== 'dead' && hyp(o.x - T.x, o.z - T.z) < 13)) s.supp = { x: T.x, z: T.z, end: t + 1.6 };
  // 물러나는 부대: 적이 있으면 그 자리에서 쏴 주고, 멀어지면 따라 물러난다
  if (bk && T && d < 55) return post(10);
  if (T && d < N.cov[2] && !bk) { const n = l.filter(o => !o.goal && sees(o, T)).length, D = hyp(T.x - c.x, T.z - c.z); if (n >= Math.max(2, l.length * .34) && D > hyp(T.x - m.x, T.z - m.z) - 14) { q.sh27 = t; return post(10); }
    if (t - (q.mv27 ?? -99) > 12 && t - (q.sh27 ?? -99) > 3 && this.avgSup(s) < .55) { q.mv27 = t; const p = spot(this, s, u, c, m, T); if (p && go(p[0], p[1], hyp(p[0] - c.x, p[1] - c.z) > 25 && !hot)) return; }
    if (d > N.cov[0] - 4 && d < N.cov[1]) return post(10); }
  // 적이 없으면 옆 뒤에서 같은 속도로 따라간다. 여럿이면 좌우로 나뉜다
  const E = this.squads.filter(o => !o.side && this.ok(o).length && esc(o)?.u === u.id), i = Math.max(0, E.indexOf(s)), h = T ? Math.atan2(T.x - m.x, T.z - m.z) : mv ? u.hd ?? M.hdg : q.h27 ?? u.hd ?? M.hdg, sd = (E.length < 2 ? 5 : (i % 2 ? 1 : -1) * (11 + (i >> 1) * 12)), b = mv ? 17 : 12; if (mv) q.h27 = h;
  const x = m.x - Math.sin(h) * b + Math.cos(h) * sd, z = m.z - Math.cos(h) * b - Math.sin(h) * sd, e = hyp(x - c.x, z - c.z);
  if (e > (mv ? 9 : 15) && go(x, z, d > 46 && !(hot && T))) return; post(hot ? 10 : 40);
};
// 옮기다가 엄호할 적이 보이면 바로 멈춰서 쏜다
const br0 = S.brain; S.brain = function (s) { const k = s.step; if (k?.e27 && !s.side && s.steps[0]?.cov) { const u = this.byId[s.steps[0].u], l = this.ok(s); if (u && l.length && this.ok(u).length) { const t = this.t, m = this.mid(u), c = this.mid(s), d = hyp(m.x - c.x, m.z - c.z), T = d < N.cov[2] && d > 7 && threat(this, s, u, m); if (T && t - k.ch > 1.5 && hyp(T.x - c.x, T.z - c.z) > hyp(T.x - m.x, T.z - m.z) - 14 && l.filter(o => sees(o, T)).length >= Math.max(2, l.length * .34)) { const q = s.step = s.steps.shift(); s.path = null; q.sh27 = t; s.pt = t; for (const o of l) if (!o.task && !o.panic) o.goal = o.path = null; } } } return br0.call(this, s); };
// 11.26까지는 엄호할 "자리"를 70초 쏘고 끝났다. 그 자리로 가는 아군이 있으면 그 부대를 따라다니는 엄호로 바꾼다
const moving = (sim, q) => { const k = [q.step, ...q.steps].find(k => k && !k.sub && k.x !== undefined && ['attack', 'move', 'clear', 'recon'].includes(k.act)); return k; };
const as0 = S.assign; S.assign = function (s, st, app, fc) {
  if (s && !s.side && INF.test(s.id) && !this.over && st.length) {
    if (!M.lane || M.isC && !this.learn) st = st.map(q => { if (q.act !== 'cover' || q.bare || q.unit || !q.place || /^표적|건물|참호/.test(q.place.name || '') && !q.pr) return q; const c = this.mid(s), u = this.squads.filter(o => o !== s && INF.test(o.id) && this.ok(o).length && !esc(o)).map(o => [o, moving(this, o)]).filter(([, k]) => k && hyp(k.x - q.place.x, k.z - q.place.y) < 45).sort((a, b) => near(this.mid(a[0]), c) - near(this.mid(b[0]), c))[0]?.[0]; return u ? { act: 'cover', unit: u.id, sup: 1, place: null, pr: q.pr } : q; });
    // 서로 엄호하며 맴돌지 않게: 나중에 명령받은 쪽이 따라가고, 먼저 따르던 쪽은 앞장선다
    for (const q of st) if (q.act === 'cover' && q.unit && !q.place) { const u = this.byId[q.unit], k = u && esc(u); if (k && k.u === s.id) { u.steps = []; u.step = u.path = null; u.hold = 0; this.rec(u, '자체 판단', `${s.name}의 엄호를 받으므로 앞장섬`); } }
    if (!app && st.some(q => !G.SOFT.has(q.act))) { s.o27 = { act: st[st.length - 1].act, t: this.t }; if (!this.in27) s.no27 = 0; } }
  return as0.call(this, s, st, app, fc);
};

// ---------- 남은 분대: 다른 분대가 공격하는데 할 일이 없으면 합류하겠다고 중대장에게 묻는다. 승인 전에는 움직이지 않는다 ----------
const free = (sim, u) => { const t = sim.t, c = sim.mid(u); return INF.test(u.id) && sim.ok(u).length > 2 && !u.hv && !u.ride && !u.pR && !u.pb && !u.dm && !u.dm16 && !u.refT && !u.tkW && !u.steps.length && (!u.step || u.step.act === 'defend') && !(u.cvP && u.cvP.end > t) && u.roe !== 'avoid' && u.roe !== 'hold' && !(u.wait > t) && !['defend', 'ambush', 'halt', 'retreat', 'climb'].includes(u.o27?.act) && t - (u.o27?.t ?? -99) > 15 && t - u.contactT > 9 && !(t < (u.no27 || 0)) && sim.avgSup(u) < .3 && !sim.view.enemies.some(e => !e.gone && t - e.lt < 40 && hyp(e.x - c.x, e.y - c.z) < 75); };
S.join27 = function () { const t = this.t; if (this.over || this.learn || M.isC || this.sup9 || this.prop || this.won17 || t < 30 || this.fl17 && this.fl17.ph !== 'rest' || this.df || this.so && ['ambush', 'comms', 'post'].includes(G.SO9?.k)) return;
  const A = this.squads.filter(a => INF.test(a.id) && this.ok(a).length && !a.ride).map(a => [a, [a.step, ...a.steps].find(k => k && !k.sub && k.x !== undefined && ['attack', 'clear'].includes(k.act))]).filter(([a, k]) => k && t - (a.at27 ??= t) > N.join[0]);
  for (const a of this.squads) if (INF.test(a.id) && ![a.step, ...a.steps].some(k => k && ['attack', 'clear'].includes(k.act))) a.at27 = undefined;
  if (!A.length) return; const L = [];
  for (const u of this.squads) { if (!free(this, u)) continue; const c = this.mid(u), [a, k] = A.filter(([a]) => a !== u).sort((a, b) => near(this.mid(a[0]), c) - near(this.mid(b[0]), c))[0] || []; if (!a) continue; const D = near(this.mid(a), c); if (D > N.join[1] || hyp(k.x - c.x, k.z - c.z) < 30 && D < 45) continue; L.push({ s: u, k: 'jn', text: G.TX.sup.jn(a.name), st: [{ act: 'cover', unit: a.id, sup: 1, place: null }], v: [['pjn27', a.name]], n9: u.sqN || 0, a, q: k }); u.no27 = t + N.join[2]; }
  if (!L.length) return; const o = L[0]; this.sup9 = { a: o.a, T: { x: o.q.x, z: o.q.z }, L, left: 12, max: 12, t, n: this.supN = (this.supN || 0) + 1 }; L.forEach((o, i) => { this.rec(o.s, '건의', o.text); if (i) this.log(o.s.id, o.s.name, `${o.s.name}입니다. ${o.text}`); else this.say(o.s, o.v, 2); }); };
const no0 = S.supNo; S.supNo = function (...a) { const L = this.sup9?.L || [], r = no0.apply(this, a); if (r) for (const o of L) o.s.no27 = this.t + N.join[3]; return r; };
const step0 = S.step; S.step = function (dt) { if (this.t >= (this.jn27 || 0)) { this.jn27 = this.t + 2; for (const e of this.men) if (e.side && e.known && e.spotT !== e.s27) { e.s27 = e.spotT; e.x27 = e.x; e.z27 = e.z; } if (M.isC) M.war27 = !this.learn; this.join27(); } return step0.call(this, dt); };

// ---------- 보급: 부른 부대를 먼저 채우고, 곁에 모자란 부대가 있으면 남은 물자를 이어서 나눠 준다 ----------
const fu0 = S.filledUp; S.filledUp = function (s, L, k) { fu0.call(this, s, L, k); if (!k || !s || s.side || this.over || !['back', 'wait'].includes(k.st) || !k.load) return; const t = this.t;
  const U = this.squads.filter(u => !u.side && u !== s && (INF.test(u.id) || u.id === 'rc') && this.ok(u).length && near(this.mid(u), k) < N.tk && t - u.contactT > 8 && this.avgSup(u) < .2 && !u.ride && !this.tq.some(q => q.s === u) && (!u.step || ['defend', 'follow', 'halt'].includes(u.step.act) || u.step.e27) && !u.steps.some(q => !q.sub && q.act !== 'follow') && (k.am > .08 && this.ammoNeed(u) > .15 || this.lackT(u).some(q => k.sp.includes(q) || k.hf29?.[q]))).sort((a, b) => near(this.mid(a), k) - near(this.mid(b), k)), u = U[0]; if (!u) return;
  k.st = 'park'; k.who = u; k.t0 = t; k.path = null; k.v = 0; u.said.tk = 0; this.rec(u, '자체 판단', `${s.name}에 이어 남은 물자로 함께 보급`); this.hq(G.TX.tk27(u.name), { name: '행정보급관', vo: 'ser' }); };
// 부대 칸 글: 엄호하러 옮기는 동안에도 엄호라고 보여 준다
const sc0 = G.specCard; G.specCard = (s, sim) => sc0?.(s, sim) || (sim.ok(s).length && !s.ride && !(s.rout > sim.t) && (s.step?.e27 || s.step?.act === 'follow' && s.step.cov) ? sim.fights(s) ? '교전, 엄호' : '엄호 중' : '');
})(window);
