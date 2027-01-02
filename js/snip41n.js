// 12.2 시에라 저격: 공격 명령을 받으면 5초 안에 쏜다. 이동, 정찰, 저격 모두 가까운 길로 바로 간다 (pilot40s.js 다음, main.js 앞)
// 전에 늦던 까닭: (1) 보고된 적만, 그것도 얇은 가림까지만 쐈다 (2) 적 사거리와 들킬 위험을 따져 먼 자리를 골랐다 (3) 앉은걸음으로 돌아갔다
// (4) 저격 중에 "앞으로 가"라고 하면 정찰로 바뀌어 저격 명령이 사라졌다
// 붙이는 값: 분대 h41n(저격 상태), why41n(못 쏘는 까닭), 명령 단계 k41n, sn41n
(function (G) {
const M = G.M, S = G.Sim.prototype, hyp = Math.hypot, near = (a, b) => hyp(a.x - b.x, a.z - b.z), Y = m => M.h(m.x, m.z) + (m.up || 0), EY = [1.52, .95], TY = [1.56, .97, .8];
const N = G.SN41N = {
  thin: 1.7,      // 이만큼까지 가린 것(풀, 나뭇가지)은 바로 쏜다
  thick: 3.2,     // 방금 보고된 적은 이만큼 가려도 쏜다
  see: 1.1,       // 보고되지 않은 적이 조준경에 이만큼 들어와 있으면 찾은 것으로 본다(초)
  age: 90,        // 이 안에 보고된 적 쪽으로 쏠 자리를 찾는다(초)
  r: [5, 16, 30, 60, 110, 190], // 쏠 자리를 찾는 넓이. 가까운 곳부터(m)
  gap: 25,        // 적에게 이보다 가까운 자리는 고르지 않는다(m)
  lost: 3,        // 쏘던 적이 안 보이면 이만큼 기다렸다 옮긴다(초)
  rec: 130, meet: 85, look: 95, calm: 90, // 정찰: 말한 곳의 적이 이 안에서 보이면 도착, 길목의 적이 이보다 가까우면 멈춤, 적이 있을 곳이면 이 안에서 훤히 보일 때 도착, 적이 이 안이면 조용히 걸음(m)
  go: 40          // 쏠 자리가 없을 때 한 번에 다가가는 거리(m)
};
const HID = /은밀|몰래|조용|들키지|숨어서|살금|우회|돌아서|돌아가|뒷길|샛길/;
const on = (W, s) => s?.id === 'rc' && !s.side && !W.over && !W.learn && (!M.isC || M.war27);
const gun = l => l.find(m => m.w.g === 'sr'), stp = s => s.step?.act === 'snipe' ? s.step : s.steps.find(q => q.act === 'snipe') || null;
const now = s => s.step?.act === 'snipe' ? s.step : s.step?.act === 'move' && (s.step.sub || s.step.tr19 || s.step.sn41n) && s.steps[0]?.act === 'snipe' ? s.steps[0] : null; // 저격 중이거나 저격 자리로 가는 중
// 플레이어가 "은밀히"라고 말했을 때만 돌아간다
const hid = G.hid41n = s => HID.test(s.R?.text || '') && s.R.via !== '자동';
const why = (s, k, x) => { s.why41n = { k, x }; };
// 시에라가 지금 쏘고 있는지, 못 쏘면 까닭이 무엇인지 (다른 파일이 읽는 곳). on 저격 명령을 받은 상태, k 종류, x 병사 말투의 한 문장
// k: shoot 사격 중, aim 조준 중, move 쏠 자리로 옮기는 중, hidden 적이 가림, none 아는 적 없음, nogun 지정사수 쓰러짐, panic 공황, ammo 탄약 없음, hold 사격 중지, order 저격 명령을 받지 않음
G.snWhy41n = (W, s = W.byId.rc) => {
  if (!s || !W.ok(s).length) return { on: false, k: 'nogun', x: '' }; if (s.roe === 'hold') return { on: false, k: 'hold', x: '사격 중지 명령을 받아 쏘지 않고 있습니다.' };
  if (!s.h41n || !stp(s)) return { on: false, k: 'order', x: '저격 명령을 받지 않아 감시만 하고 있습니다.' }; return { on: true, ...(s.why41n || { k: 'aim', x: '표적을 겨누고 있습니다.' }) };
};
// ---------- 지금 자리에서 쏠 수 있는 적 ----------
const low = (g, e) => { let b = null; for (const i of [1, 0]) { const L = M.los(g.x, Y(g) + EY[i], g.z, e.x, Y(e) + TY[e.st], e.z); if (L >= 0 && (!b || L < b[0] - .5)) b = [L, i]; } return b; };
const far = W => M.night ? Math.max(M.night.rc || 200, 120) : 265;
const here = (W, q, e) => !q.any && (q.n19 ? W.view.enemies.some(v => v.n === q.n19 && !v.gone && (v.fs?.has(e) || hyp(v.x - e.x, v.y - e.z) < 12)) : hyp(e.x - q.x0, e.z - q.z0) < 46);
const best = (W, s, q, g, h) => {
  const t = W.t, V = h.sn ||= new Map(), R = far(W); let b = null, bs = -1e9; for (const e of W.men) {
    if (!e.side || e.state !== 'ok') continue; const d = near(e, g); if (d > g.w.rg - 3 || d < 3) { V.delete(e); continue; } const nf = !h.f && t - h.t0 > 1.5, fr = e.known && t - (e.spotT ?? -99) < 20, L = (fr || d < R) && low(g, e);
    if (!L || L[0] > (fr ? nf ? 9 : N.thick : N.thin)) { V.delete(e); continue; } if (!e.known || t - (e.spotT ?? -99) > 20) { const a = V.get(e) ?? (V.set(e, t), t); if (t - a < N.see) continue; }
    const v = (here(W, q, e) ? 150 : 0) + (e.cm9 ? 90 : e.dop9 ? 60 : e.mg || e.lead || e.rpg ? s.t19 > 2 ? 45 : 22 : 0) + (e === h.e ? 18 : 0) - d * .25 - L[0] * 22 - M.coverAt(e.x, e.z, g.x, g.z) * 34; if (v > bs) { bs = v; b = e; h.st = L[1]; }
  } return b;
};
const spot = (W, e, g) => { const t = W.t; if (!e.known) g.spots = (g.spots || 0) + 1; e.known = e.seen = true; e.spotT = t; e.ex = Math.max(e.ex || 0, 1.2); g.vis.set(e, near(e, g)); };
// ---------- 쏠 자리: 적이 보이는 가장 가까운 곳. 적 사거리나 들킬 위험은 따지지 않는다 ----------
const known = (W, q, g) => { const t = W.t, L = W.men.filter(e => e.side && e.state === 'ok' && e.known && t - (e.spotT ?? -99) < N.age).sort((a, b) => near(a, g) - near(b, g)), T = L.filter(e => here(W, q, e)); return [...T, ...L.filter(e => !T.includes(e))].slice(0, 6).map(e => [e.x, Y(e) + TY[e.st], e.z]); };
const way = (c, p) => { let d = 0, a = [c.x, c.z]; const P = M.path(c.x, c.z, p[0], p[1]); for (const w of P) { d += hyp(w[0] - a[0], w[1] - a[1]); a = w; } return hyp(a[0] - p[0], a[1] - p[1]) > 6 ? 1e9 : d; };
const place = (W, s, g, c, T, h, lo = N.gap) => {
  const rg = g.w.rg - 8, st = 4; for (let i = 1; i < N.r.length; i++) { const r0 = N.r[i - 1], r1 = N.r[i], k = r1 > 60 ? 7 : st, L = [];
    for (let z = -r1; z <= r1; z += k) for (let x = -r1; x <= r1; x += k) { const D = hyp(x, z), X = c.x + x, Z = c.z + z; if (D > r1 || D <= r0 || X < 5 || Z < 5 || X > M.MW - 5 || Z > M.MD - 5) continue; const a = M.ci(X, Z); if (!M.walk[a] || M.bld[a] >= 0 || M.wet[a] || h.old.some(o => hyp(o[0] - X, o[1] - Z) < 9)) continue; let d = 1e9; for (const p of T) d = Math.min(d, hyp(p[0] - X, p[2] - Z)); if (d > rg || d < lo) continue; L.push([X, Z, D - M.coverAt(X, Z, T[0][0], T[0][2]) * 9]); }
    L.sort((a, b) => a[2] - b[2]); const B = []; let n = 0; for (const p of L) { if (B.length > 3 || ++n > 380) break; const y = M.h(p[0], p[1]) + .95; if (B.some(b => hyp(b[0] - p[0], b[1] - p[1]) < 8)) continue; if (T.some(q => hyp(q[0] - p[0], q[2] - p[1]) < rg && (v => v >= 0 && v < 1.5)(M.los(p[0], y, p[1], ...q)))) B.push(p); }
    if (B.length) { let b = null, bd = 1e9; for (const p of B) { const d = way(c, p) - M.coverAt(p[0], p[1], T[0][0], T[0][2]) * 9; if (d < bd) { bd = d; b = p; } } if (bd < r1 * 3 + 40) return b; } }
  return null;
};
// 쏠 자리가 없으면 적 쪽으로 가까운 길을 따라 나아간다
const ahead = (c, x, z, k = N.go, lo = N.gap) => { let a = [c.x, c.z]; for (const w of M.path(c.x, c.z, x, z)) { const d = hyp(w[0] - a[0], w[1] - a[1]); if (d >= k) { a = [a[0] + (w[0] - a[0]) * k / d, a[1] + (w[1] - a[1]) * k / d]; break; } k -= d; a = w; } a = M.nearWalk(...a); return hyp(a[0] - x, a[1] - z) < lo || hyp(a[0] - c.x, a[1] - c.z) < 5 ? null : a; };
const eyes = (W, s, c, h) => { const t = W.t, P = W.view.enemies.filter(e => !e.ar && !e.gone).sort((a, b) => b.lt - a.lt).slice(0, 5).map(e => [e.x, e.y]); for (const o of W.squads) if (!o.side && o !== s && o.thr && t - o.contactT < 25 && W.ok(o).length) P.push([o.thr.x, o.thr.z]); const O = W.T.objective; P.push([O.x, O.y]); for (const p of M.places) if (p.t !== 'hq' && p.t !== 'water' && hyp(p.x - O.x, p.y - O.y) < 90) P.push([p.x, p.y]); return P.find(p => !h.seen.some(o => t - o[2] < 60 && hyp(o[0] - p[0], o[1] - p[1]) < 22)) || [O.x, O.y]; };
const talk = (W, s, h, k, gap = 40) => { if (W.t - (h['w' + k] ?? -99) > gap) { h['w' + k] = W.t; W.say(s, [k], 1); } };
const go = (W, s, q, p, c, nm, h) => { s.steps.unshift(q); const d = hyp(p[0] - c.x, p[1] - c.z); s.step = { act: 'move', x: p[0], z: p[1], tr19: 1, sn9: 1, sn41n: 1, fast: d > 9 ? 1 : 0, name: nm }; s.path = M.path(c.x, c.z, p[0], p[1]); s.ax = c.x; s.az = c.z; h.e = null; h.mv = { x: c.x, z: c.z, t: W.t }; for (const m of W.ok(s)) m.hold = 0; };
const settle = (W, s, g, e) => { for (const m of W.ok(s)) if (m !== g && !m.task && !m.panic) W.cover(m, g.x, g.z, 9, e, '주변 경계'); if (!g.cb && !g.cl && !(g.dv29 && g.goal)) g.goal = g.path = null; };
// ---------- 저격 단계 ----------
const T0 = (W, g, t) => t - W.byId.rc.h41n.t0 < 4 && W.men.some(e => e.side && e.state === 'ok' && e.known && t - (e.spotT ?? -99) < 1.6 && near(e, g) < g.w.rg - 3); // 방금까지 보이던 적이면 옮기지 않고 잠깐 더 겨눈다
const am0 = S.aimed; S.aimed = function (s, q, l, c) {
  if (q.act !== 'snipe' || !on(this, s)) return am0.call(this, s, q, l, c); const t = this.t, g = gun(l), h = s.h41n ||= fresh(t);
  if (!g) { why(s, 'nogun', '지정사수가 쓰러져 저격하지 못하고 있습니다.'); return am0.call(this, s, q, l, c); }
  if (q.car) return am0.call(this, s, q, l, c);
  if (!q.k41n) { q.k41n = 1; q.T41n = t; q.k0 = g.kills; q.x0 = q.x; q.z0 = q.z; if (!q.i19) { q.i19 = 1; q.any ??= 0; q.n19 ??= 0; } const A = this.armor.find(a => a.state === 'ok' && a.known && !a.dummy && hyp(a.x - q.x, a.z - q.z) < 12), x = s.R?.text || ''; q.old41n = A && (/장갑차|전차|탱크|방사포|차량/.test(x) || /^표적/.test(q.name || '') && !this.men.some(e => e.side && e.state === 'ok' && e.known && near(e, A) < 14)) ? 1 : 0; }
  if (q.old41n) { if (q.c9 && !q.car && s.step === q && !this.armor.some(a => a.state === 'ok' && hyp(a.x - q.x, a.z - q.z) < 14)) q.old41n = 0; else return am0.call(this, s, q, l, c); }
  if (s.fo) { s.fo.t = t; s.fo.keep = 1; } else s.fo = { t, all: 1, keep: 1, dir: 1, r: 48 }; s.go28f = 1; if (s.h30e) s.h30e.tell = t; s.wt19 = 0;
  if (q.n19) { const v = this.view.enemies.find(v => v.n === q.n19 && !v.gone); if (v) { q.x0 = v.x; q.z0 = v.y; } }
  if (g.kills > q.k0 && t - (q.kt || 0) > 5) { this.say(s, [['got', Math.min(10, g.kills - q.k0)]], 1); this.rec(s, '결과', `저격으로 ${g.kills - q.k0}명 쓰러뜨림`); q.k0 = g.kills; q.kt = t; }
  if (g.panic) { h.e = null; return why(s, 'panic', '지정사수가 공황에 빠져 쏘지 못하고 있습니다.'); } if (g.mag <= 0 && g.mags <= 0) { h.e = null; return why(s, 'ammo', '저격총 탄약이 떨어졌습니다.'); }
  // 말한 표적을 처리했으면 보이는 다른 적으로 이어 간다
  if (!q.any && t - q.T41n > 1 && (q.n19 ? !this.view.enemies.some(v => v.n === q.n19 && !v.gone) : h.f && !this.men.some(e => e.side && e.state === 'ok' && e.known && t - (e.spotT ?? -99) < 30 && here(this, q, e)))) { q.any = 1; q.n19 = 0; }
  const e = best(this, s, q, g, h); if (e) {
    spot(this, e, g); if (h.e !== e || q.ph !== 2) { if (q.ph !== 2) { settle(this, s, g, e); if (!q.on) { q.on = 1; this.rec(s, '완료', `저격 자리 잡음. 표적까지 ${Math.round(near(e, g))}m`); } } q.ph = 2; }
    h.e = e; h.ls = t; h.old.length = 0; h.seen.length = 0; q.p = [g.x, g.z]; q.t1 = t; q.t0 ??= t; if (q.any) { q.x = e.x; q.z = e.z; } const inq = here(this, q, e); s.fo.all = q.any || !inq ? 1 : s.fo.all; s.snipe = { x: e.x, z: e.z, r: q.any ? 400 : 42 }; s.path = null; return h.f ? why(s, 'shoot', '보이는 적을 저격하고 있습니다.') : why(s, 'aim', '표적을 겨누고 있습니다.');
  }
  h.e = null; h.ls ??= -99; if (s.steps.some(k => !k.sub) && t - Math.max(q.T41n, h.ls) > 14) { s.step = null; s.snipe = null; return; }
  if (t - h.ls < N.lost) return; if (g.cl || g.cb) { if (t - Math.max(q.T41n, h.ls) < 8) return; g.cl = null; if (g.cb?.ph === 0) g.cb = null; } /* 자리를 잡고 있어도 쏠 적이 없으면 오래 머물지 않는다 */ if (t < (h.nx || 0)) return; h.nx = t + 1;
  if (!h.f && T0(this, g, t)) return; const T = known(this, q, g); s.snipe = { x: q.x, z: q.z, r: 400 }; let p = null;
  if (T.length) { p = place(this, s, g, c, T, h); if (p) { q.ph = undefined; why(s, 'move', '표적이 가려 있습니다. 쏠 자리로 옮기는 중입니다.'); talk(this, s, h, 'sn19mv', 30); this.rec(s, '자체 판단', `저격 자리로 이동. ${Math.round(hyp(p[0] - c.x, p[1] - c.z))}m`); h.old.push([g.x, g.z], p); if (h.old.length > 8) h.old.splice(0, 2); return go(this, s, q, p, c, '저격 자리', h); }
    h.old.length = 0; p = ahead(c, T[0][0], T[0][2]); why(s, 'hidden', '적이 건물이나 지형에 가려 있습니다. 적 쪽으로 다가가고 있습니다.'); if (p) { q.ph = undefined; talk(this, s, h, 'sn19mv', 30); this.rec(s, '자체 판단', '쏠 자리가 없어 적 쪽으로 다가감'); return go(this, s, q, p, c, '적 쪽', h); } talk(this, s, h, 'sh30e'); return; }
  const E = eyes(this, s, c, h), T1 = [[E[0], M.h(...E) + 1.3, E[1]]], see = near(g, { x: E[0], z: E[1] }) < g.w.rg - 8 && (v => v >= 0 && v < 1.5)(M.los(g.x, Y(g) + .95, g.z, ...T1[0]));
  why(s, 'none', '확인된 적이 없습니다. 적이 보이는 곳으로 옮겨 찾고 있습니다.'); talk(this, s, h, 'sf30e', 60); if (see && near(g, { x: E[0], z: E[1] }) < 110) { h.seen.push([...E, t]); h.nx = t + 3; return; }
  p = !see && place(this, s, g, c, T1, h, 45) || ahead(c, E[0], E[1], N.go, 45); if (!p) { h.seen.push([...E, t]); return; } q.ph = undefined; this.rec(s, '자체 판단', `적을 찾아 쏠 수 있는 자리로 이동. ${Math.round(hyp(p[0] - c.x, p[1] - c.z))}m`); return go(this, s, q, p, c, '관측할 자리', h);
};
const fresh = t => ({ t0: t, f: 0, e: null, old: [], seen: [], nx: 0 });
// ---------- 명령 받기 ----------
// "앞으로 가"는 정찰이 아니라 적 쪽으로 나아가라는 말이다
const po0 = G.parseOrder; G.parseOrder = function (x, W, ...a) {
  const P = po0.call(this, x, W, ...a), s = W?.byId?.rc; if (!Array.isArray(P) || !on(W, s) || !/앞으로|전진/.test(x) || /정찰|감시|관측|수색(?!조|대|팀|분대)|확인|살펴|드론|열상/.test(x)) return P;
  for (const g of P) { const q = g.steps?.[0]; if (g.need || g.ids?.length !== 1 || g.ids[0] !== 'rc' || g.steps.length !== 1 || !['recon', 'move'].includes(q.act) || q.unit || q.place?.fwd || q.place?.name && x.includes(q.place.name) || !W.ok(s).length) continue;
    const c = W.mid(s), k = W.view.enemies.filter(e => !e.gone).sort((a, b) => hyp(a.x - c.x, a.y - c.z) - hyp(b.x - c.x, b.y - c.z))[0] || W.T.objective, p = ahead(c, k.x, k.y, 40, 12); if (p) g.steps = [{ act: 'move', place: { x: p[0], y: p[1], name: '앞쪽 40m', r: 8 } }]; }
  return P;
};
const SOFT = q => G.SOFT.has(q.act), STOP = new Set(['holdfire', 'avoid']);
const as0 = S.assign; S.assign = function (s, L, app, ...a) {
  if (!on(this, s) || !Array.isArray(L) || !L.length) return as0.call(this, s, L, app, ...a); const t = this.t, x = s.pR?.text || '', was = s.h41n && stp(s), c = this.ok(s).length ? this.mid(s) : null;
  let any = 0; if (!app && c && L.length === 1 && L[0].act === 'snipe' && !L[0].place && !L[0].unit && !L[0].foe) { const V = this.view.enemies.filter(e => !e.gone && !e.ar && t - e.lt < N.age).sort((a, b) => hyp(a.x - c.x, a.y - c.z) - hyp(b.x - c.x, b.y - c.z))[0], O = this.T.objective; any = 1; L = [{ ...L[0], nop: 1, place: V ? { x: V.x, y: V.y, name: '표적 ' + V.n } : { x: O.x, y: O.y, name: O.name } }]; }
  const mv = L.every(q => SOFT(q) || ['move', 'climb'].includes(q.act)) && L.some(q => !SOFT(q)) && !L.some(q => STOP.has(q.act)), free = !app && L.every(SOFT) && L.some(q => q.act === 'firefree'), stop = L.some(q => STOP.has(q.act)), hard = L.some(q => !SOFT(q));
  const r = as0.call(this, s, L, app, ...a), q = stp(s); if (stop) { s.h41n = null; if (s.step && now(s)) s.step = s.path = null; s.steps = s.steps.filter(k => k.act !== 'snipe' && !k.sn41n); s.snipe = null; return r; }
  if (any && q) { q.any = 1; q.n19 = 0; q.i19 = 1; if (s.fo) s.fo.all = 1; }
  // 저격 중에 자리를 옮기라고 하면 저격 명령은 남는다. 자유 사격도 쏠 자리를 찾아 쏘라는 명령이다
  if (!q && !app && c && (mv && was || free)) { const O = this.T.objective; s.steps.push({ act: 'snipe', x: O.x, z: O.y, name: '보이는 적', any: 1, i19: 1, n19: 0 }); s.fo = { t, all: 1, keep: 1, dir: 1, r: 48 }; if (s.roe === 'avoid' || s.roe === 'hold') s.roe = 'free'; if (mv) this.rec(s, '적용', '저격 명령은 이어 감. 도착하면 바로 저격'); s.h41n = fresh(t); return r; }
  if (!app && (hard || free)) s.h41n = q ? fresh(t) : null; else if (q && !s.h41n) s.h41n = fresh(t); return r;
};
// ---------- 이동과 정찰: 말한 곳으로 가까운 길로 바로 간다 ----------
const sp0 = S.scoutPlan; S.scoutPlan = function (s, ...a) { return on(this, s) && !hid(s) ? false : sp0.call(this, s, ...a); };
const br0 = S.brain; S.brain = function (s) {
  if (!on(this, s)) return br0.call(this, s); const t = this.t, q = s.step, l = this.ok(s); if (!l.length) return br0.call(this, s); const h = s.h41n, c = this.mid(s), g = gun(l);
  if (h) { h.b = t; if (!stp(s)) h.e = null; if (t - (s.uf ?? -99) > 6) s.mvT19 = t; /* 숙련 특성의 자리 바꾸기는 적이 쏠 때만 */ }
  // 손실을 보고하고 답을 기다리는 동안에도 저격 명령은 남는다. 답이 없으면 그 자리에서 이어서 쏜다
  if (!q && !s.steps.length && s.lossS && s.old9?.length && s.ls41n !== s.lossT && t - s.lossT > 1.5) { const k = s.old9.find(k => k.act === 'snipe'); s.ls41n = s.lossT; if (k) { s.steps = [k]; s.hold = 0; s.wait = 0; k.ph = undefined; if (s.h41n) s.h41n.e = null; return br0.call(this, s); } }
  const sq = q && q !== now(s) && now(s); if (h && sq && q.act === 'move' && g && !g.panic && !sq.car && !sq.old41n) { // 쏠 자리로 가다가 적이 보이면 멈춰서 쏜다
    sq.x0 ??= sq.x; sq.z0 ??= sq.z; if (!q.sn41n && !q.tr19) { /* 플레이어가 시킨 이동은 끝까지 간다 */ } else { const e = best(this, s, sq, g, h); if (e) { s.step = s.steps.shift(); s.path = null; sq.ph = undefined; h.e = e; h.ls = t; h.nx = 0; }
      else if (q.sn41n) { h.mv ??= { x: c.x, z: c.z, t }; if (hyp(h.mv.x - c.x, h.mv.z - c.z) > 3) h.mv = { x: c.x, z: c.z, t }; else if (t - h.mv.t > 7) { s.step = s.steps.shift(); s.path = null; sq.ph = undefined; h.old.push([q.x, q.z]); } } } }
  const k = s.step; if (k && !k.sub && !k.tr19 && k.x !== undefined && ['move', 'recon', 'defend', 'attack', 'climb'].includes(k.act) && !hid(s)) {
    if (k.quiet) { k.quiet = 0; if (s.roe === 'stealth' && !s.fo && k.act !== 'recon') s.roe = 'free'; }
    if (k.act === 'recon') { // 정찰은 보고 오는 일이다. 가까운 길로 가다가 그곳의 적이 보이거나, 길목의 적이 코앞이면 거기서 살핀다
      const V = this.view.enemies.filter(e => !e.gone && t - e.lt < 12), d = hyp(k.x - c.x, k.z - c.z), foe = k => hyp(k.x - this.T.objective.x, k.z - this.T.objective.y) < 50 || this.view.enemies.some(e => !e.gone && hyp(e.x - k.x, e.y - k.z) < 55), /* 적이 있을 곳만 떨어져서 살핀다. 그 밖에는 말한 곳까지 간다 */ eye = (x, z) => l.some(m => (v => v >= 0 && v < 2)(M.los(m.x, Y(m) + 1.4, m.z, x, M.h(x, z) + 1.4, z)));
      k.quiet = V.some(e => hyp(e.x - c.x, e.y - c.z) < N.calm) ? 1 : 0;
      if (!k.op && d > 20 && (d < N.rec && V.some(e => hyp(e.x - k.x, e.y - k.z) < 55 && eye(e.x, e.y)) || foe(k) && d < N.look && eye(k.x, k.z))) { k.op = 1; k.x = c.x; k.z = c.z; s.path = null; }
      else if (!k.op && d > 20 && V.some(e => hyp(e.x - c.x, e.y - c.z) < N.meet && eye(e.x, e.y))) { this.rec(s, '중단', `길목에서 적을 발견해 멈추고 감시. ${this.gap(s, k)}`); s.rest = s.steps.filter(o => !o.sub); s.rw = (k.re || 0) < 2 ? { ...k, re: (k.re || 0) + 1 } : null; s.rwT = t; s.step = null; s.steps = []; this.say(s, ['watch'], 1, 'rec', 20); s.roe = 'stealth'; this.post(s, c.x, c.z, 9); s.hold = 1; return; }
    }
    if (!s.path && ['move', 'recon'].includes(k.act)) { s.path = M.path(c.x, c.z, k.x, k.z, 0, k.ford); s.ax = c.x; s.az = c.z; }
  }
  // 엄호 중에도 보이는 적은 쏜다 (보고된 적이 아니어도 조준경에 들어오면)
  if (k?.act === 'follow' && k.cov && g && !g.goal && !g.panic && !g.task && s.roe !== 'hold') { const f = s.cv41n ||= fresh(t); f.f ||= t; const e = best(this, s, { any: 1 }, g, f); f.e = e; if (e) spot(this, e, g); } else if (s.cv41n) s.cv41n.e = null;
  return br0.call(this, s);
};
// ---------- 맞으면 엄폐: 명령을 받은 동안은 멀리 물러나지 않고 가장 가까운 가려진 자리로 들어갔다가 이어 간다 ----------
const bt0 = S.backTo; S.backTo = function (s, c, ...a) {
  if (!on(this, s) || hid(s) || !s.thr || !s.step || s.step.sub || s.step.act === 'retreat') return bt0.call(this, s, c, ...a);
  const T = s.thr, P = [[T.x, T.z]]; for (const e of this.men) if (e.side && e.state === 'ok' && e.known && this.t - (e.spotT ?? -99) < 6 && near(e, { x: c.x, z: c.z }) < 200 && P.length < 5) P.push([e.x, e.z]);
  for (const r of [7, 13, 20]) { let b = null, bv = 1e9; for (let i = 0; i < 16; i++) { const x = c.x + Math.sin(i * Math.PI / 8) * r, z = c.z + Math.cos(i * Math.PI / 8) * r; if (x < 5 || z < 5 || x > M.MW - 5 || z > M.MD - 5) continue; const k = M.ci(x, z); if (!M.walk[k] || M.bld[k] >= 0 || M.wet[k]) continue;
      let n = 0; for (const q of P) { const L = M.los(x, M.h(x, z) + .8, z, q[0], M.h(...q) + 1.4, q[1]); if (L < 0 || L > 2.5) n++; } if (n < P.length) continue; const v = hyp(x - s.step.x, z - s.step.z) || 0; if (v < bv) { bv = v; b = [x, z]; } } if (b) return b; }
  return bt0.call(this, s, c, ...a);
};
// ---------- 첫 발: 명령 뒤 아직 못 쏘았으면 겨눈 적을 바로 쏜다 ----------
const sh0 = S.shoot; S.shoot = function (m, dt) {
  const s = m.s, cv = s.step?.act === 'follow' && s.step.cov, h = !m.side && m.w.g === 'sr' && (cv ? s.cv41n : s.h41n), e = h && h.e; if (!e || !on(this, s) || !cv && s.step?.act !== 'snipe' || cv && (m.goal || m.task) || s.roe === 'hold' || e.state !== 'ok' || m.panic || m.cl || m.cb || m.lock || m.fl) return sh0.call(this, m, dt);
  const F = m.fireT; if (!m.tgt || !h.f) { if (m.tgt !== e) { m.tgt = e; m.act = '조준'; } if (!m.vis.has(e)) m.vis.set(e, near(e, m)); m.st = Math.min(m.st, h.st); }
  if (!h.f) { if (m.task && m.task.k !== 'gun') { if (m.task.v && m.task.v !== m) m.task.v.drag = false; m.task = m.anim = null; } if (m.goal && !(m.dv29 > this.t)) m.goal = m.path = null; m.hT = -9; if (m.reload > 2) m.reload = 2; if (m.cd > .5) m.cd = .5; if (!m.goal && !m.anim && m.cd <= 0 && m.off < .2 && m.mag > 0 && !(m.reload > 0) && !(m.burst > 0) && !(m.stn > this.t)) { m.burst = 1; m.bt = 0; } }
  const r = sh0.call(this, m, dt); if (m.fireT !== F) h.f ||= this.t; return r;
};
// ---------- 추천 명령: 시에라에게는 "은밀히"를 붙이지 않는다 ----------
if (G.Advisor) { const A = G.Advisor.prototype, b0 = A.build, n0 = A.note, K = new Map(), cut = o => { if (/^시에라 .*은밀히 /.test(o.text)) { const x = o.text.replace('은밀히 ', ''); K.set(x, o.text); o.text = x; } return o; };
  A.build = function (...a) { const r = b0.apply(this, a); if (this.sim?.learn || M.isC) return r; for (const L of new Set([r, this.list])) if (Array.isArray(L)) L.forEach(cut); return r; };
  A.note = function (x, ...a) { const o = K.get(x); if (o) this.sent.set(o, this.sim.t); return n0.call(this, x, ...a); }; }
})(window);
