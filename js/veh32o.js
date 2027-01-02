// 12.0 차량: 적 차량 공격 명령(판처, 드론, C4로 부술 때까지), 전면 돌리기, 약점 글, 포구와 섬광, 적 RPG 발수, 되풀이 건의. main.js 바로 앞에 온다
// 붙이는 값: 명령 단계 q.act 'vh32o', s.fc32o(명령받은 전면), 차량 v.au32o(스스로 돌리는 전면), m.rk32o
(function (G) {
const S = G.Sim.prototype, M = G.M, SP = G.Spec, V = SP?.V, TX = G.TX, hyp = Math.hypot, { clamp, mix } = M, near = (a, b) => hyp(a.x - b.x, a.z - b.z), rnd = (a, b) => a + Math.random() * (b - a), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), J = G.josa;
const N = G.VEH32O = {
  far: 150,                     // 이보다 멀면 판처를 쏘기 전에 다가간다(m)
  turn: { ap: .5, kt: .55 },    // 제자리에서 차체를 돌리는 빠르기(초당 라디안)
  dead: .2, done: .04,          // 이보다 어긋나면 돌기 시작, 이 안에 들면 멈춤
  keep: 1.35, sw: 2.5,          // 새 위협이 이 배수보다 크고 이만큼 이어져야 방향을 바꾼다(초)
  see: 320, mem: 30,            // 스스로 살피는 거리와, 마지막으로 본 뒤 기억하는 초
  rpg: { near: 35, far: .62, rg: 120, er: 1 }, // 노획한 RPG: 판처(97%는 90m, 그 밖 90%)보다 덜 정확하다
  rk: { easy: 2, hard: 3 },     // 정예 부대 RPG 사수의 발수
  rkN: { easy: 2, hard: 3 },    // 한꺼번에 나와 있는 정예 RPG 사수 수의 한도
  quiet: 45, gap: 12            // 지원 건의를 물린 뒤 쉬는 초, 손실 건의 사이의 초
};
const INF = /^(?:p[1-4]|sf)$/, off = W => W.learn || M.isC, T = { none: k => `${k}를 부술 무기가 없습니다.`, left: k => `${k}를 부술 무기가 남지 않았습니다.` };
const kn = a => a.tank ? '전차' : '장갑차', lives = a => a && a.state === 'ok';
// ---------- 1. 적 차량 공격 ----------
const arOf = (W, p) => { if (!p) return null; const n = /^표적\s*(\d+)$/.exec(p.name || ''), e = n && W.view.enemies.find(e => e.n === +n[1]); if (e) return e.ar && !e.ar.bk && !e.ar.dummy && lives(e.ar) ? e.ar : null; if (/장갑차|전차/.test(p.name || '')) return W.armor.filter(a => lives(a) && !a.bk && !a.dummy && a.known && hyp(a.x - p.x, a.z - p.y) < 14)[0] || null; return null; };
const nOf = (W, a) => { const e = W.view.enemies.find(e => e.ar === a); return e ? '표적 ' + e.n : '적 ' + kn(a); };
const pzN = s => s.men.reduce((n, m) => n + (m.state === 'ok' ? m.pz || 0 : 0), 0), means = s => ({ pz: pzN(s), dr: s.dr || 0, c4: s.c4 || 0 }), any = s => { const k = means(s); return k.pz + k.dr + k.c4 > 0; };
// 부술 수단이 없으면 가지 않고, 맡길 수 있는 부대를 함께 말한다
const refuse = (W, s, a, left) => {
  const t = (left ? T.left : T.none)(kn(a)), L = W.squads.filter(u => !u.side && u !== s && !u.wait9 && W.ok(u).length && (INF.test(u.id) && any(u) && !(u.step?.act === 'retreat') || u.id === 'kt' && W.tkOk().some(k => k.shells > 0))).sort((p, q) => near(W.mid(p), a) - near(W.mid(q), a)).slice(0, 2), nm = nOf(W, a);
  if (!L.length) { W.fail(s, `${t} 드론이나 판처, C4가 필요합니다`); return; }
  W.rec(s, '실패', t); const how = u => { const k = means(u); return u.id === 'kt' ? '주포' : k.pz ? '판처파우스트' : k.dr ? '공격 드론' : 'C4'; };
  W.propose(s, `${t} ${L.map(u => `${u.name}에 ${how(u)}`).join(', ')}${/[가-힣]$/.test(how(L[L.length - 1])) ? J(how(L[L.length - 1]), '이', '가').slice(-1) : '가'} 있습니다.`, L.map(u => ({ n: u.name + ' 공격', v: 'yes', f: () => W.give(u, [{ act: 'attack', place: { x: a.x, y: a.z, name: nm } }]) })), [(left ? 'no32l' : 'no32n') + (a.tank ? 't' : 'a')], () => lives(a));
};
const as0 = S.assign; S.assign = function (s, st, app, fc) {
  if (!s || s.side || off(this) || this.over || !Array.isArray(st) || !st.length) return as0.call(this, s, st, app, fc);
  if (s.id === 'ap' || s.id === 'kt') return face(this, s, st, app, fc);
  const H = []; let go = st;
  if (INF.test(s.id) || s.id === 'rc') { go = st.map(q => { const a = ['attack', 'clear'].includes(q.act) && arOf(this, q.place); if (!a) return q; if (s.id === 'rc') return this.ok(s).some(m => m.w.am) ? { ...q, act: 'snipe' } : (refuse(this, s, a), null); if (!any(s)) return refuse(this, s, a), null; H.push([a, q.place.name]); return { ...q, act: 'attack' }; }).filter(Boolean); if (!go.length) { if (!app) { s.steps = []; s.step = s.path = null; s.hold = 0; } return; } }
  if (INF.test(s.id) && go[0].act === 'loot29' && s.men.some(m => m.state === 'ok' && m.task?.e29)) { this.info(s, '지금 가지러 가고 있습니다.'); this.rec(s, '적용', '이미 적 무기를 가지러 가는 중'); return; }
  s.rp32o = go.some(q => q.rp32o) ? 1 : 0; if (!app && go.some(q => !G.SOFT.has(q.act))) s.vc32o = null; const r = as0.call(this, s, go, app, fc);
  for (const [a, n] of H) { const o = [s.step, ...s.steps].find(k => k && k.act === 'attack' && !k.sub && k.name === n); if (!o) continue; const k = means(s); o.act = 'vh32o'; o.a = a; o.t0 = this.t; o.x = a.x; o.z = a.z; o.R = s.R; this.rec(s, '적용', `${n}(${kn(a)}) 공격: 가진 무기 ${[k.pz && `판처파우스트 ${k.pz}발`, k.dr && `공격 드론 ${k.dr}대`, k.c4 && `C4 ${k.c4}개`].filter(Boolean).join(', ')}`); }
  return r;
};
const fly = (W, s, a) => W.rockets.some(r => r.by?.s === s && !r.rp) || (W.nades || []).some(n => n.c4 && n.s === s), drs = (W, s, a) => W.drones.filter(d => !d.foe && d.s === s && d.kind === 'strike' && d.ar === a).length;
const lane = (W, s, a, c, D) => { const F = W.men.filter(m => !m.side && m.s !== s && m.state === 'ok'), y = M.h(a.x, a.z) + 1.4, a0 = Math.atan2(c.x - a.x, c.z - a.z); let b = null, bs = 1e9; for (const da of [.35, -.35, .6, -.6, .9, -.9, 1.3, -1.3, 1.9, -1.9, 2.6, -2.6]) for (const k of [.75, 1, .55, 1.3]) { const R = clamp(D * k, 45, 145), w = M.nearWalk(a.x + Math.sin(a0 + da) * R, a.z + Math.cos(a0 + da) * R), d = hyp(w[0] - c.x, w[1] - c.z); if (w[0] < 5 || w[1] < 5 || w[0] > M.MW - 5 || w[1] > M.MD - 5 || M.bld[M.ci(w[0], w[1])] >= 0 || M.los(w[0], M.h(w[0], w[1]) + 1.5, w[1], a.x, y, a.z) < 0) continue; if (F.some(m => near(m, a) < 16 || M.segDist(m.x, m.z, w, [a.x, a.z]) < 7)) continue; if (d < bs) { bs = d; b = w; } } return b; };
// 한 번에 한 가지씩 시키고, 부순 것을 확인할 때까지 되풀이한다
const hunt = (W, s, q) => {
  const t = W.t, a = q.a, l = W.ok(s), c = W.mid(s), D = hyp(a.x - c.x, a.z - c.z), name = nOf(W, a); q.x = a.x; q.z = a.z;
  const hold = (w = .6) => { s.steps.unshift(q); s.step = null; s.wait = t + w; if (!(q.pt > t - 20)) { q.pt = t; W.post(s, c.x, c.z, 10); } return true; }, sub = o => { s.steps.unshift({ sub: 1, name, x: a.x, z: a.z, v32o: a, ...o }, q); s.step = s.path = null; s.wait = 0; s.dwell = 0; s.gar = null; return true; };
  if (!lives(a)) { if (fly(W, s, a)) return hold(); const by = a.by32o === s; W.rec(s, '완료', `${name}(${kn(a)}) 파괴 확인${by ? '' : ', 다른 부대가 부숨'}. 남은 판처파우스트 ${pzN(s)}발, C4 ${s.c4 || 0}개, 드론 ${s.dr || 0}대`); s.step = null; if (!s.steps.length) { s.ax = c.x; s.az = c.z; W.post(s, c.x, c.z, 10); s.hold = 1; } return true; }
  if (W.prop?.s === s) return hold(1); if (fly(W, s, a)) return hold(); if (q.u && t - q.u.t < 1.5) return hold();
  // 앞에 시킨 것이 무기를 쓰지 못하고 끝났으면 그 수단을 잠시 접는다
  if (q.u) { const u = q.u, n = means(s)[u.k]; if (n >= u.n && u.k !== 'mv') { q.no ||= {}; q.ng = (q.ng || 0) + 1; q.no[u.k] = t + 25; } q.u = null; }
  // 아군이 앞을 가리거나 사선이 막혔으면 옆으로 옮겨 다시 쏜다
  if (q.no?.pz > t && pzN(s) && !(s.dr || s.c4) && (q.rs = (q.rs || 0) + 1) < 4) { q.no.pz = 0; const p = lane(W, s, a, c, D); if (p) { W.rec(s, '자체 판단', `${name}을 쏠 수 있는 옆자리로 옮김`.replace(/(표적 \d+|적 [가-힣]+)을/, (x, n) => J(n, '을', '를'))); q.ng = 0; return sub({ act: 'move', x: p[0], z: p[1], ch: 0, name: '발사 자리', fast: 1 }); } q.ng = 9; }
  const k = means(s), f = drs(W, s, a), no = x => q.no && q.no[x] > t, use = (x, o) => { q.u = { k: x, n: k[x], t }; return sub(o); };
  const ready = l.some(m => m.pz > 0 && !m.panic);
  if (f) { if (f < W.drNeed(a) && k.dr > 0 && t - (q.dt || 0) > 3) { q.dt = t; W.drone(s, { act: 'dstrike', fresh: 1, place: { x: a.x, y: a.z, name } }); } return hold(1); }
  if (q.ng > 3) { s.step = null; s.hold = 1; W.post(s, c.x, c.z, 10); W.fail(s, `${J(name, '을', '를')} 맞힐 자리를 찾지 못했습니다. 다른 방향으로 옮기거나 드론을 쓰게 해 주십시오`); return true; }
  if (k.pz && ready && !no('pz')) { if (D > N.far && (q.mv = (q.mv || 0) + 1) < 7) { const d = Math.min(D - 110, 60), p = M.nearWalk(mix(c.x, a.x, d / D), mix(c.z, a.z, d / D)); if (q.mv === 1) W.rec(s, '자체 판단', `${name}까지 ${Math.round(D)}m라 쏠 수 있는 곳까지 다가감`); return sub({ act: 'move', x: p[0], z: p[1], ch: 0, name: '발사 자리', fast: t - s.contactT > 9 ? 1 : 0 }); } return use('pz', { act: 'pzf' }); }
  if (k.dr && !no('dr') && !s.rp32o) { q.u = { k: 'dr', n: k.dr, t }; q.dt = t; W.drone(s, { act: 'dstrike', fresh: 1, place: { x: a.x, y: a.z, name } }); return hold(1.5); }
  if (k.c4 && !no('c4')) { if (!q.c9) { q.c9 = 1; W.rec(s, '자체 판단', k.pz ? '판처파우스트를 쏠 자리가 없어 C4로 붙어서 공격' : 'C4로 붙어서 공격'); } return use('c4', { act: 'c4', b: -1, T: { x: a.x, z: a.z, a } }); }
  if (k.pz || k.dr || k.c4) return hold(2);
  s.step = null; s.hold = 1; W.post(s, c.x, c.z, 10); refuse(W, s, a, 1); return true;
};
const br0 = S.brain; S.brain = function (s) {
  if (!s.side && INF.test(s.id) && !off(this) && !this.over && !s.wait9) {
    const t = this.t, k = s.step; if (k?.v32o && !lives(k.v32o) && !(k.ph === 3) && !(k.act === 'pzf' && k.sh)) { for (const m of s.men) if (m.task?.k === 'pz') m.task = m.anim = null; s.step = s.path = null; }
    else if (k?.v32o && k.act === 'pzf' && !k.sh) { k.x = k.v32o.x; k.z = k.v32o.z; }
    if (!s.step && s.steps[0]?.act === 'vh32o' && !(s.wait > t) && this.ok(s).length) { const q = s.step = s.steps.shift(); s.gar = null; if (hunt(this, s, q) && !s.step) return br0.call(this, s); }
    else if (s.step?.act === 'vh32o') { const q = s.step; s.step = null; hunt(this, s, q); }
  }
  return br0.call(this, s);
};
const ad0 = S.armorDead; S.armorDead = function (a, by, how) { const ok = a.state === 'ok', r = ad0.call(this, a, by, how); if (ok && a.state !== 'ok') a.by32o = by?.s || null; return r; };
// 노획한 발사관과 판처를 함께 가졌을 때: RPG라고 말하면 RPG부터, 아니면 판처부터
const am0 = S.aimed; S.aimed = function (s, q, l, c) { if (!s.side && q.act === 'pzf' && l.some(m => m.rp29 && m.pz > 0)) { const k = s.rp32o ? 1 : -1; l = l.slice().sort((a, b) => k * ((b.rp29 ? 1 : 0) - (a.rp29 ? 1 : 0))); } return am0.call(this, s, q, l, c); };
const tb0 = S.tube; S.tube = function (m) {
  const A = G.AT29, n0 = this.rockets.length, k = m.task, rp = m.side && !m.pz; let r; if (!m.side && m.rp29 && A) { const o = { near: A.near, far: A.far, rg: A.rg, er: A.er }; Object.assign(A, N.rpg); try { r = tb0.call(this, m); } finally { Object.assign(A, o); } } else r = tb0.call(this, m);
  // 적 RPG 사수는 쏘고 나면 자리를 옮겨 다시 잰다
  if (rp && !off(this) && this.rockets.length > n0 && m.state === 'ok' && m.rpg > 0 && !m.up && this.inb(m) < 0 && !M.trenchG[M.ci(m.x, m.z)] && m.s.n0 > 1) { const x0 = m.x, z0 = m.z, x = k.x, z = k.z; this.later(rnd(.8, 1.8), () => { if (m.state !== 'ok' || m.panic || m.goal || m.task || this.over) return; let b = null, bs = -9; for (let i = 0; i < 40; i++) { const a = rnd(0, 6.283), d = rnd(7, 16), p = M.nearWalk(x0 + Math.sin(a) * d, z0 + Math.cos(a) * d), v = M.coverAt(p[0], p[1], x, z) * 3 + d * .03 - Math.max(0, hyp(x0 - x, z0 - z) - hyp(p[0] - x, p[1] - z)) * .1; if (v > bs) { bs = v; b = p; } } if (b) { m.hold = 0; this.go(m, b[0], b[1], 2, '자리를 옮겨 다시 장전'); } }); }
  return r;
};
// ---------- 2. 전면 돌리기 ----------
const cars = (W, s) => s.id === 'ap' ? (s.hw && s.hw.st !== 'dead' ? [s.hw] : []) : W.tkOk();
const cent = L => ({ x: L.reduce((a, b) => a + b.x, 0) / L.length, z: L.reduce((a, b) => a + b.z, 0) / L.length });
const face = (W, s, st, app, fc) => {
  const q = st.find(q => q.act === 'face'); if (!q) { if (!app && st.some(q => !G.SOFT.has(q.act))) s.fc32o = null; return as0.call(W, s, st, app, fc); }
  if (s.wait9 || !cars(W, s).length) return; const L = cars(W, s), i = st.indexOf(q), R = st.filter(k => k.act !== 'face'), p = q.place, a = p && arOf(W, p), c = cent(L), e = p?.n32o && W.view.enemies.find(k => k.n === p.n32o), f = { x: p?.x, z: p?.y, name: p?.name || '적 쪽', a: a || null, e: e && !e.ar ? e : null, d: p?.d32o ? Math.atan2(p.x - c.x, p.y - c.z) : null, au: !p, aft: i > 0 || !!app, t: W.t, c: s.hw?.bk30j || null };
  if (R.length) as0.call(W, s, R, app, fc); else if (!app) { s.steps = []; s.step = null; s.path = null; for (const k of L) { k.to = k.path = null; } const w = cent(L); s.ax = w.x; s.az = w.z; if (s.roe === 'hold') { /* 사격 중지는 그대로 */ } }
  s.fc32o = f; W.rec(s, '적용', p ? `차체 전면을 ${p.name}${p.d32o ? '으로' : ' 방향으로'} 돌림` : '차체 전면을 가장 위험한 적 쪽으로 돌림');
};
// 위협의 크기: 전차, 대전차 사수, 장갑차, 기관총 순서. 가깝고 방금 본 적일수록 크다
const threat = (W, s, v) => {
  const t = W.t, kt = s.id === 'kt', L = [], put = (o, w, lt) => { const d = near(o, v); if (d > N.see || d < 3) return; L.push({ o, w: w / (1 + d / 120) * (1 - clamp((t - lt) / (N.mem * 1.6), 0, .7)) }); };
  for (const a of W.armor) if (lives(a) && !a.dummy && a.known && !a.bk) { const e = W.view.enemies.find(e => e.ar === a), lt = a.seen ? t : Math.max(a.spotT ?? -99, e?.lt ?? -99); if (t - lt < N.mem * 2) put(a, a.tank ? 10 : kt ? 3 : 7, lt); }
  for (const m of W.men) { if (!m.side || m.state !== 'ok' || !m.known) continue; const lt = m.seen ? t : m.spotT ?? -99; if (t - lt > N.mem) continue; const at = SP?.isAtgm?.(m); put(m, at ? 9 : m.rpg > 0 ? 6 : m.mg ? kt ? .8 : 3 : .4, lt); }
  const h = v.lh || v.hb32o; if (h && t - h.t < 12) put({ x: h.x, z: h.z }, 8, h.t); return L.sort((a, b) => b.w - a.w)[0] || null;
};
const room = (W, v, d, L, w) => { for (const [f, r] of [[L, w], [L, -w], [-L, w], [-L, -w]]) { const x = v.x + Math.sin(d) * f + Math.cos(d) * r, z = v.z + Math.cos(d) * f - Math.sin(d) * r; if (x < 1 || z < 1 || x > M.MW - 1 || z > M.MD - 1 || M.bld[M.ci(x, z)] >= 0) return false; } return true; };
S.face32o = function (dt) {
  if (off(this) || this.over) return; const t = this.t; for (const id of ['ap', 'kt']) { const s = this.byId[id]; if (!s || s.wait9 || s.coming || s.bd) continue; const A = cars(this, s), f = s.fc32o; if (!A.length) continue; let all = true;
    for (const v of A) { v.rt32o = 0; if (v.to || (v.v || 0) > .25 || v.bk30j || s.step?.act === 'medevac' && !s.step.t1 || s.step?.act === 'resup') { v.au32o = null; all = false; continue; }
      let d = null; if (f && !(f.aft && (s.step || s.steps.length)) && !f.au) { if (f.d !== null) d = f.d; else { const o = f.a && f.a.state === 'ok' ? f.a : f.e && !f.e.gone ? { x: f.e.x, z: f.e.y } : f; d = Math.atan2(o.x - v.x, o.z - v.z); } }
      else if (!(f && f.aft && !f.au)) { if (t > (v.ft32o || 0)) { v.ft32o = t + .5; const b = threat(this, s, v), q = v.au32o; if (!b) { if (q && t - q.lt > 6) v.au32o = null; } else if (!q) v.au32o = { o: b.o, w: b.w, lt: t, n: 0 }; else { const same = b.o === q.o || Math.abs(wrap(Math.atan2(b.o.x - v.x, b.o.z - v.z) - Math.atan2(q.o.x - v.x, q.o.z - v.z))) < .3; if (same || q.o.state && q.o.state !== 'ok') v.au32o = { o: b.o, w: b.w, lt: t, n: 0 }; else if (b.w > q.w * N.keep) { q.n ||= t; if (t - q.n > N.sw) v.au32o = { o: b.o, w: b.w, lt: t, n: 0 }; } else q.n = 0; } } const q = v.au32o; if (q) d = Math.atan2(q.o.x - v.x, q.o.z - v.z); }
      if (d === null) { all = false; continue; } const g = wrap(d - v.dir), ab = Math.abs(g); if (ab < N.done) v.go32o = 0; else if (ab > N.dead || f) v.go32o = 1; if (!v.go32o) continue; all = false; const st = clamp(g, -N.turn[id] * dt, N.turn[id] * dt), n = wrap(v.dir + st), [L, w] = id === 'ap' ? [3.4, 1.35] : [3.7, 1.75];
      if (!room(this, v, n, L, w) && room(this, v, v.dir, L, w)) { if (f && !f.bl) { f.bl = 1; this.info(s, '옆 건물에 걸려 차체를 더 돌릴 수 없습니다.'); } v.go32o = 0; continue; } v.dir = n; v.rt32o = st / dt; v.roll = (v.roll || 0) + Math.abs(st) * 1.2; for (const m of s.men) if (m.state === 'ride') m.dir = v.dir; }
    if (f && all && !f.ok) { f.ok = 1; this.rec(s, '완료', `차체 전면이 ${f.name}${f.d !== null ? '으로' : ' 쪽으로'} 향함`); this.say(s, ['fc32ok'], 1); } }
};
for (const k of ['apHit', 'apGun']) { const f0 = S[k]; if (f0) S[k] = function (s, a, b, ...r) { const by = k === 'apHit' ? b : a; if (s?.hw && by?.x !== undefined) s.hw.hb32o = { x: by.x, z: by.z, t: this.t }; return f0.call(this, s, a, b, ...r); }; }
const LN = { fc32ok: '전면 돌렸습니다.', no32na: '장갑차를 부술 무기가 없습니다.', no32nt: '전차를 부술 무기가 없습니다.', no32la: '장갑차를 부술 무기가 남지 않았습니다.', no32lt: '전차를 부술 무기가 남지 않았습니다.' }, ln0 = G.line, hl0 = G.hasLine; G.hasLine = k => !!LN[k] || hl0(k); G.line = (key, k, a) => LN[key] || ln0(key, k, a); G.LN32O = LN;
// ---------- 3. 약점: 글과 실제 피해를 맞춘다 ----------
if (TX.veh30j) Object.assign(TX.veh30j, { weak: '약점', wk: { ap: ['측면, 후면, 상부', '후면, 상부'], kt: '후면, 상부' } });
if (V?.kt?.atgm && V.kt.atgm.side > V.kt.atgm.top) V.kt.atgm.side = Math.min(V.kt.atgm.side, .6); // 옆이 위보다 약하면 글과 어긋난다
const kh0 = S.k2Hit; if (kh0) S.k2Hit = function (...a) { const r0 = this.rec; this.rec = function (s, k, x, ...b) { return r0.call(this, s, k, typeof x === 'string' ? x.replace(/^(\d호차) (앞|옆|뒤|위)에 /, (_, n, f) => `${n} ${{ 앞: '정면', 옆: '측면', 뒤: '후면', 위: '상부' }[f]}에 `) : x, ...b); }; try { return kh0.apply(this, a); } finally { delete this.rec; } };
// ---------- 4. 정예 부대의 RPG ----------
const arm = W => { const n = N.rk[W.diff === 'hard' ? 'hard' : 'easy'], cap = N.rkN[W.diff === 'hard' ? 'hard' : 'easy'], el = m => m.kit === 2 || m.elite; for (const m of W.men) if (m.side && !m.rk32o && m.rpg > 0) { m.rk32o = 1; if (el(m)) m.rpg = Math.max(m.rpg, n); }
  // 정예 분대에 사수가 없으면 소총수 한 명이 발사관을 멘다. 사람 수는 그대로이고, 한꺼번에 나와 있는 사수 수에는 한도가 있다
  let k = W.men.filter(m => m.side && m.state === 'ok' && m.rpg > 0 && el(m)).length; for (const s of W.squads) { if (!s.side || s.rk32o) continue; s.rk32o = 1; const L = s.men.filter(m => m.state === 'ok'); if (L.length < 4 || L.some(m => m.rpg > 0 || m.cm9 || m.civ) || !L.every(el) || s.snp || s.sneak || s.dis || s.sn9 || k >= cap) continue; const m = L.slice().reverse().find(m => !m.mg && !m.lead && !m.dop9 && !m.fc && m !== L[0] && m.w?.g === 'rifle' && !/장$|지휘|저격|기관총|유탄|드론|관측|통신|발사|사수$|의무|위생/.test((m.role || '').replace('지정사수', ''))); if (!m) continue; m.rpg = n; m.rk32o = 1; m.rpT = 0; m.role = '발사관 사수'; k++; } };
// ---------- 5. 되풀이되는 건의 ----------
const sn0 = S.supNo; if (sn0) S.supNo = function (...a) { if (this.sup9) this.sq32o = this.t + N.quiet; return sn0.apply(this, a); };
for (const k of ['offer', 'join27']) { const f0 = S[k]; if (f0) S[k] = function (...a) { if (!off(this) && this.t < (this.sq32o || 0)) return; return f0.apply(this, a); }; }
// 배에 오르거나 물러나라는 명령을 받은 부대는 후퇴를 다시 건의하지 않는다. 다른 부대의 건의에 답하는 동안에는 기다린다
const lo0 = S.losses; S.losses = function (s, l, c, hot) {
  if (s.side || off(this) || l.length > 1 && l.length < s.n0 && l.every(m => m.panic)) return lo0.call(this, s, l, c, hot); if (s.bd) return;
  const P = this.prop; if (P && P.s !== s && this.t - P.t < 25 || this.t - (this.ls32o ?? -99) < N.gap && this.lsS32o !== s) return; const r = lo0.call(this, s, l, c, hot); if (this.prop && this.prop !== P && this.prop.s === s) { this.ls32o = this.t; this.lsS32o = s; } return r;
};
// "피할 길이 없습니다. 후퇴를 건의합니다"도 같은 규칙으로 묻는다
const pp0 = S.propose; S.propose = function (s, x, alts, ...r) { if (s && !s.side && !off(this) && /^피할 길이 없습니다/.test(x)) { if (s.bd || ['retreat'].includes(s.step?.act) && !s.step.sub || this.t - (this.ls32o ?? -99) < N.gap && this.lsS32o !== s) { this.rec(s, '자체 판단', '피할 길이 없어 엄폐하고 방어 사격'); return; } this.ls32o = this.t; this.lsS32o = s; } return pp0.call(this, s, x, alts, ...r); };
const st0 = S.step; S.step = function (dt) { st0.call(this, dt); this.face32o(this.over ? dt * .5 : dt); if (!((this.k32o = (this.k32o || 0) - dt) > 0)) { this.k32o = 1; if (!off(this)) arm(this); } };
// ---------- 6. 포구와 섬광: 그려진 포 끝에서 불꽃과 예광탄이 나온다 ----------
const Gear = G.Gear, K2 = new WeakMap(), vec = (g, x, y, z) => g.position.clone().set(x, y, z);
const tip = (g, mdl) => { const P = Gear?.pt?.(mdl, 'muzzle'), M9 = Gear?.m?.[mdl]; if (!P || !M9 || !g) return null; const v = M9.p.gun[3]; return g.localToWorld(vec(g, P[0] - v[0], P[1] - v[1], P[2] - v[2])); };
const pose = (o, v, pit) => { if (o.tur) o.tur.rotation.y = v.tur - v.dir; const g = o.g.v?.p?.gun; if (g) g.rotation.x = -clamp(pit || 0, -.2, 1.1); return g; };
const view = v => { const W = G.DP, S9 = G.sim || window.sim; if (!W || !S9) return null; if (v === S9.byId?.ap?.hw) return W.ap?.g?.v && !W.ap.dead ? [W.ap, 'k808'] : null; const i = S9.armor ? S9.armor.indexOf(v) : -1, o = i >= 0 ? W.armor[i] : null; return o?.g?.v?.p?.gun && !o.dead ? [o, v.mdl || 'm2010'] : null; };
// K2는 다른 파일이 그린다. 그 묶음을 자리로 찾아 둔다
const k2v = k => { let o = K2.get(k); if (o?.parent) return o; const sc = G.S3?.fx?.scene; if (!sc) return null; o = sc.children.find(o => o.userData?.gun && o.userData?.turret && hyp(o.position.x - k.x, o.position.z - k.z) < 1.5); if (o) K2.set(k, o); return o || null; };
G.muz32o = v => { const q = view(v); if (!q) return null; const g = pose(q[0], v, v.pit); if (!g) return null; q[0].g.updateMatrixWorld(true); return tip(g, q[1]); };
const ev0 = G.FX?.prototype?.event; if (ev0) G.FX.prototype.event = function (e, cam) {
  try {
    if (e.k === 'shot' && e.m && !e.m.bk && e.m.tur !== undefined && e.m.dir !== undefined) { const p = e.m.k12 && e.m.muz || G.muz32o(e.m); /* 새 전차의 기관총은 aps12.js가 잡은 총구에서 나간다 */ if (p) { e.m.muz = p; e.y0 = p.y; } }
    else if ((e.k === 'k2gun' || e.k === 'k2mg') && e.o) { const k = e.o; let p = null; const o = k2v(k); if (o) { const u = o.userData; u.turret.rotation.y = k.tur - k.dir; u.gun.rotation.x = -(k.pit || 0); o.updateMatrixWorld(true); const P = Gear?.pt?.('k2t', 'muzzle'), v = Gear?.m?.k2t?.p.gun[3]; if (P) p = u.gun.localToWorld(vec(o, 0, 0, P[2] - v[2])); } else p = G.muz32o(k); if (p && e.k === 'k2gun') e = { ...e, x: p.x, y: p.y, z: p.z }; }
  } catch (x) { G.err32v = x; }
  return ev0.call(this, e, cam);
};
// 포의 높낮이를 매 화면 그린다
const fu0 = G.FX?.prototype?.update; if (fu0) G.FX.prototype.update = function (...a) { try { const S9 = G.sim || window.sim, W = G.DP; if (S9 && W) { for (const v of S9.armor || []) if (!v.bk && v.state === 'ok') { const q = view(v); if (q) { const g = q[0].g.v.p.gun, w = -clamp(v.pit || 0, -.2, 1.1); g.rotation.x += (w - g.rotation.x) * .2; } } const h = S9.byId?.ap?.hw, q = h && view(h); if (q) { const g = q[0].g.v.p.gun, w = -clamp(h.pit || 0, -.2, 1.1); g.rotation.x += (w - g.rotation.x) * .2; } for (const k of S9.tks || []) { const o = K2.get(k); if (o && k.st === 'ok') o.userData.gun.rotation.x = -(k.pit || 0); } } } catch (x) { G.err32v = x; } return fu0.apply(this, a); };
// 쏘는 곳을 향해 로미오와 K2의 포를 올리고 내린다
const hs0 = S.hvShot; if (hs0) S.hvShot = function (s, g, m, Q, T, ey) { if (g.k === 'ap') g.pit = Math.atan2(M.h(Q.x, Q.z) + 1 - ey, hyp(Q.x - g.x, Q.z - g.z) || 1); return hs0.call(this, s, g, m, Q, T, ey); };
const tt0 = S.tkTick; if (tt0) S.tkTick = function (dt) { tt0.call(this, dt); for (const k of this.tks) if (k.st === 'ok') { const q = k.a?.state === 'ok' ? k.a : k.e?.state === 'ok' ? k.e : null, w = q ? clamp(Math.atan2(M.h(q.x, q.z) + 1 - M.h(k.x, k.z) - 2, near(q, k) || 1), -.17, .35) : 0; k.pit = (k.pit || 0) + (w - (k.pit || 0)) * Math.min(1, dt * 2.5); } };
})(window);
