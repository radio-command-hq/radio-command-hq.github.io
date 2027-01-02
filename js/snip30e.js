// 11.30 시에라 저격: 명령을 받으면 쏠 때까지 스스로 자리를 찾아 옮기고, 못 쏘면 까닭을 말한다 (stuck30c.js 다음, main.js 앞에서 불러온다)
// 11.29까지 못 쏘던 까닭: (1) 아는 벙커의 총안이 향한 쪽은 185m까지 모두 쏠 자리에서 뺐다 (2) 두 번 옮겨 안 보이면 그 자리에서 끝까지 기다렸다
// (3) 기다리는 동안에는 방금(12초 안) 보인 적에게만 움직여, 30초 전에 보고된 적이 50m 앞에 있어도 그대로 서 있었다
// 붙이는 값: 분대 h30e(찾기 상태), 명령 단계 p30e(정한 자리)
(function (G) {
const M = G.M, S = G.Sim.prototype, hyp = Math.hypot, near = (a, b) => hyp(a.x - b.x, a.z - b.z), Y = m => M.h(m.x, m.z) + (m.up || 0), H1 = [1.7, 1.05, .35], O9 = G.orders29a;
const N = G.SN30E = {
  age: 90,        // 이 안에 보고된 적은 쏠 상대로 본다(초)
  look: 7,        // 자리 잡고 이만큼 적이 안 보이면 다음 자리를 찾는다(초)
  near: 48,       // 적에게 이보다 가까운 자리는 고르지 않는다(m)
  bk: 95,         // 벙커 총안 앞 이 거리 안은 고르지 않는다(m). 더 멀면 점수만 깎는다
  r: [75, 130, 210], // 자리를 찾는 넓이. 가까운 곳부터(m)
  wait: 8,        // 아는 적이 없을 때 이만큼 살핀 뒤 적을 찾으러 옮긴다(초)
  stay: 22,       // 찾으러 간 자리에서 머무는 시간(초)
  tell: 50        // 명령 뒤 이만큼 못 쏘면 까닭을 말하고, 그 뒤로도 이 간격으로(초)
};
Object.assign(G.LN29a, {
  sf30e: '확인된 적이 없습니다. 적이 보이는 곳으로 옮겨 찾겠습니다.',
  sh30e: '적이 가려서 쏠 자리가 없습니다. 드론으로 위치를 잡아 주시면 바로 쏘겠습니다.',
  mv30e: '아직 쏠 자리를 못 잡았습니다. 자리 옮기는 중입니다.',
  sl30e: '아직 적을 못 찾았습니다. 계속 찾고 있습니다.'
});
const on = (W, s) => s.id === 'rc' && !s.side && !W.over && !W.learn && (!M.isC || M.war27), gun = l => l.find(m => m.w.g === 'sr'), sub = s => s.step?.sub && s.step.act === 'move' && s.steps[0]?.act === 'snipe', ord = s => s.step?.act === 'snipe' ? s.step : sub(s) ? s.steps[0] : null;
const st = (W, s) => s.h30e ||= { t0: W.t, seen: -99, old: [], nx: 0, tell: W.t, at: W.t };
const bunks = W => W.view.enemies.filter(e => !e.gone && e.ar?.bk && e.ar.known && e.ar.state === 'ok').map(e => e.ar);
// 쏠 상대: 보고된 지 얼마 안 된 적. 표적을 말했으면 그 둘레만
const foes = (W, q, g, age = N.age) => W.men.filter(e => e.side && e.state === 'ok' && e.known && W.t - (e.spotT ?? -99) < age && (!q || q.any || hyp(e.x - q.x, e.z - q.z) < 46)).sort((a, b) => near(a, g) - near(b, g)).slice(0, 7).map(e => [e.x, Y(e) + Math.max(.8, H1[e.st] * .92), e.z, e]);
const safe = (A, x, z) => { let v = 0; for (const a of A) { const d = hyp(x - a.x, z - a.z); if (d > 185 || !O9.slit(a, x, z)) continue; if (d < N.bk) return -1; v += (d < 135 ? 26 : 12) * (1 - M.coverAt(x, z, a.x, a.z) * .6); } return v; };
// 쏠 자리: 싸게 매긴 점수 순으로 보면서, 적이 정말 보이는 곳만 남긴다. T 볼 곳, lo 가장 가까운 거리
S.spot30e = function (s, g, c, T, o = {}) {
  const A = o.nb ? [] : bunks(this), RG = g.w.rg - 8, V = this.view.enemies.filter(e => !e.gone && !e.ar && this.t - e.lt < 150), Z = s.h30e?.old || [], lo = o.lo || N.near; let r0 = 0;
  for (const R of N.r) { const L = []; for (let z = -R; z <= R; z += 5) for (let x = -R; x <= R; x += 5) { const D = hyp(x, z); if (D > R || D < r0) continue; const X = c.x + x, W = c.z + z; if (X < 5 || W < 5 || X > M.MW - 5 || W > M.MD - 5) continue; const k = M.ci(X, W); if (!M.walk[k] || M.bld[k] >= 0 || M.wet[k] || Z.some(o => hyp(o[0] - X, o[1] - W) < 13)) continue;
      let d = 1e9; for (const p of T) d = Math.min(d, hyp(p[0] - X, p[2] - W)); if (d > RG || d < lo || V.some(e => hyp(e.x - X, e.y - W) < lo)) continue; L.push([X, W, M.coverAt(X, W, T[0][0], T[0][2]) * 18 + M.soft[k] * 6 - D * .35 - Math.abs(d - 95) * .12]); }
    r0 = R; L.sort((a, b) => b[2] - a[2]); let b = null, bs = -1e9, n = 0, hit = 0;
    for (const p of L) { if (p[2] + 24 < bs || hit > 9 || ++n > 420) break; let v = 0, e = null; for (const q of T) { if (hyp(q[0] - p[0], q[2] - p[1]) > g.w.rg - 5) continue; const k = this.pen27(g.w, p[0], M.h(p[0], p[1]) + 1.05, p[1], q[0], q[1], q[2]); if (k > 0) { v += k; e ||= q; } } if (!(v > 0)) continue; const x = safe(A, p[0], p[1]); if (x < 0) continue; hit++; const w = p[2] + Math.min(v, 2.2) * 11 - x; if (w > bs) { bs = w; b = [p[0], p[1], e]; } }
    if (b) return b; }
  return null;
};
// 쏠 자리가 없을 만큼 멀면 가려진 길로 적에게 다가간다. 적에게 75m보다 가까이는 가지 않는다
S.near30e = function (s, g, c, f) { const d0 = hyp(f[0] - c.x, f[2] - c.z); if (d0 < 120) return null; const A = bunks(this), V = this.view.enemies.filter(e => !e.gone && !e.ar && this.t - e.lt < 150); let b = null, bs = -1e9; for (let z = -90; z <= 90; z += 6) for (let x = -90; x <= 90; x += 6) { const D = hyp(x, z), X = c.x + x, Z = c.z + z; if (D > 90 || D < 25 || X < 5 || Z < 5 || X > M.MW - 5 || Z > M.MD - 5) continue; const k = M.ci(X, Z), d = hyp(f[0] - X, f[2] - Z); if (!M.walk[k] || M.bld[k] >= 0 || M.wet[k] || d < 80 || d > d0 - 20 || V.some(e => hyp(e.x - X, e.y - Z) < 75) || (s.h30e?.old || []).some(o => hyp(o[0] - X, o[1] - Z) < 13)) continue; const v = d0 - d - D * .25 + M.coverAt(X, Z, f[0], f[2]) * 15; if (v <= bs) continue; const w = safe(A, X, Z); if (w < 0 || v - w <= bs) continue; bs = v - w; b = [X, Z]; } if (b) b.ap = 1; return b; };
// 적을 찾으러 갈 때 살필 곳: 예전에 적이 있던 곳, 싸우는 아군 앞, 목표
const eyes = (W, s, g) => { const P = W.view.enemies.filter(e => !e.ar && !e.gone).sort((a, b) => b.lt - a.lt).slice(0, 5).map(e => [e.x, e.y]); for (const o of W.squads) if (!o.side && o !== s && o.thr && W.t - o.contactT < 25 && W.ok(o).length) P.push([o.thr.x, o.thr.z]); const O = W.T.objective; P.push([O.x, O.y]); const H = s.h30e.seenP ||= []; return P.filter(p => hyp(p[0] - g.x, p[1] - g.z) < 330 && !H.some(h => W.t - h[2] < 80 && hyp(h[0] - p[0], h[1] - p[1]) < 25)).map(p => [p[0], M.h(...p) + 1.2, p[1]]); };
// 까닭 말하기: 같은 말은 40초에 한 번
const say = (W, s, k, x) => { const h = st(W, s); if (W.t - (h['w' + k] ?? -99) > 40 && W.t - (h.sayT ?? -99) > 6) { h['w' + k] = h.sayT = h.tell = W.t; W.say(s, [k], 1); } if (x && h.why !== x) W.rec(s, '보고', x); h.why = x || h.why; };
const wait = (W, s) => { s.step = s.path = null; s.steps = s.steps.filter(k => !k.sub && k.act !== 'snipe'); s.snipe = null; s.hold = 1; s.wt19 = W.t + 1e5; if (!s.fo) W.scoutOrder(s, [{ act: 'snipe' }]); s.fo.all = 1; s.fo.t = W.t; };
const why = (W, s, g, c, T) => { if (!T.length) return say(W, s, 'sl30e', '아직 확인된 적이 없음. 계속 찾는 중'); if (bunks(W).length && W.spot30e(s, g, c, T, { nb: 1 })) return say(W, s, 'sb29a', '벙커 사격이 닿지 않는 저격 자리가 없음. 쏠 자리가 나는 대로 저격'); say(W, s, 'sh30e', '적이 건물이나 지형에 가려 쏠 자리가 없음. 보이는 대로 저격'); };
const as0 = S.assign; S.assign = function (s, L, app, ...a) { if (on(this, s) && !app && Array.isArray(L) && L.some(q => !G.SOFT.has(q.act))) s.h30e = null; const r = as0.call(this, s, L, app, ...a); if (on(this, s) && (ord(s) || s.steps.some(q => q.act === 'snipe') || s.wt19 > this.t)) st(this, s); return r; };
const ss0 = S.snSpot; S.snSpot = function (s, q, g, c) { return q.p30e || ss0.call(this, s, q, g, c); };
const sh0 = S.snShift; S.snShift = function (s, q, g, t) { return on(this, s) && !q.car && q.act === 'snipe' ? false : sh0.call(this, s, q, g, t); };
const am0 = S.aimed; S.aimed = function (s, q, l, c) {
  const g = q.act === 'snipe' && on(this, s) && !q.car && gun(l); if (!g || !q.c9 && this.armor.some(a => a.state === 'ok' && !a.bk && a.known && hyp(a.x - q.x, a.z - q.z) < 12)) return am0.call(this, s, q, l, c);
  const t = this.t, h = st(this, s), e = this.snNow(s, q, g); if (e || g.tgt) h.seen = t;
  // 아무 적이나 쏘라는 명령이면, 여기서 사선이 트인 적 쪽을 조준경으로 살핀다
  if (!e && q.any && q.ph === 2) { const f = foes(this, q, g).find(f => near(f[3], g) < g.w.rg - 5 && this.pen27(g.w, g.x, M.h(g.x, g.z) + (g.up || 0) + 1.05, g.z, f[0], f[1], f[2]) > 0); if (f) { q.x = f[0]; q.z = f[2]; } }
  if (!e && q.ph === 2 && t - Math.max(h.seen, h.at) > N.look && !g.goal && !s.steps.some(k => !k.sub)) { h.old.push([g.x, g.z]); if (h.old.length > 5) h.old.shift(); h.at = t; q.ph = undefined; q.mv9 = 0; }
  if (!e && q.ph === undefined) {
    let T = foes(this, q, g); const P = T.length ? T : q.any ? [] : [[q.x, M.h(q.x, q.z) + 1.3, q.z]], p = P.length ? this.spot30e(s, g, c, P) : null;
    if (!p && q.any && T.length && !s.steps.some(k => !k.sub) && this.near30e(s, g, c, T[0])) { h.nx = 0; return wait(this, s); }
    if (!p) { if (T.length || !q.any && h.old.length) why(this, s, g, c, T); h.old.length = Math.min(h.old.length, 1); h.nx = t + 4; if (s.steps.some(k => !k.sub)) { s.step = null; return; } return wait(this, s); }
    q.p30e = q.sp22 = p; q.mv9 = 0; h.at = t; if (p[2]?.[3] && q.any) { q.x = p[2][0]; q.z = p[2][2]; }
  }
  const r = am0.call(this, s, q, l, c); q.p30e = q.sp22 = null; if (q.ph === 2 && !h.on) { h.on = 1; h.at = t; } if (s.step !== q) h.on = 0; else if (q.ph === 2) s.snipe = { x: q.x, z: q.z, r: q.any ? 400 : 42 }; /* 말한 표적이 없으면 보이는 적은 모두 쏜다 */ return r;
};
const br0 = S.brain; S.brain = function (s) {
  if (on(this, s)) { const t = this.t, q = ord(s), w = s.wt19 > t && !s.step && !s.steps.length, go = s.step?.h30e; if (q || w || go) { const h = st(this, s), l = this.ok(s), g = gun(l.filter(m => !m.panic)); if (s.fo) s.fo.t = t; if (w) s.fw29a = t + 5; /* call29a.js의 먼 적 접근은 여기서 대신한다 */
      if ((s.lf ?? -99) > h.tell) h.tell = s.lf;
      if (l.length && !gun(l) && w && t > h.nx) { h.nx = t + 30; s.wt19 = 0; s.hold = 0; s.step = { act: 'snipe', x: s.fo?.x ?? this.T.objective.x, z: s.fo?.z ?? this.T.objective.y, name: '보이는 적', any: 1, i19: 1, n19: 0 }; } // 지정사수가 쓰러졌으면 총을 넘겨받거나 그렇게 말한다
      else if (g && (w || go)) { const c = this.mid(s), e = this.snNow(s, { any: 1 }, g);
        if (go && e) { s.step = s.path = null; s.steps = []; s.wt19 = t + 1e5; for (const m of l) if (!m.task && !m.panic) m.goal = m.path = null; }
        else if (!e && t > h.nx && this.avgSup(s) < .45) { h.nx = t + 2; const T = foes(this, null, g), p = T.length && (this.spot30e(s, g, c, T) || this.near30e(s, g, c, T[0]));
          if (p?.ap) { h.go = 1; s.hold = 0; s.wt19 = t + 1e5; s.steps = []; s.step = { act: 'move', x: p[0], z: p[1], quiet: 1, sub: 1, sn9: 1, h30e: 1, tr19: 1, name: '저격 거리 안' }; s.path = null; this.snPath(s, p, c); say(this, s, 'sn19mv'); this.rec(s, '자체 판단', `쏠 자리가 가까이에 없어 적 쪽으로 다가감. 적까지 ${Math.round(near(T[0][3], g))}m`); }
          else if (p) { const v = this.view.enemies.find(v => !v.gone && v.fs?.has(p[2][3])); s.wt19 = 0; s.hold = 0; s.path = null; s.steps = []; s.step = { act: 'snipe', x: p[2][0], z: p[2][2], name: v ? '표적 ' + v.n : '보고된 적', any: 1, i19: 1, n19: 0 }; h.at = t; }
          else if (!go) { if (T.length) { why(this, s, g, c, T); h.nx = t + 5; h.old.length = Math.max(0, h.old.length - 1); }
            if (t - Math.max(h.seen, h.at, s.lf ?? -99) > (h.go ? N.stay : N.wait)) { const E = eyes(this, s, g), p = E.length && this.spot30e(s, g, c, [E[0]], { lo: 70 }); if (E.length) (h.seenP ||= []).push([E[0][0], E[0][2], t]); h.at = t;
              if (p && hyp(p[0] - c.x, p[1] - c.z) > 9) { h.go = 1; s.hold = 0; s.wt19 = t + 1e5; s.steps = []; s.step = { act: 'move', x: p[0], z: p[1], quiet: 1, sub: 1, sn9: 1, h30e: 1, tr19: 1, name: '관측할 자리' }; s.path = null; this.snPath(s, p, c); if (!T.length) say(this, s, 'sf30e'); this.rec(s, '자체 판단', `적을 찾아 쏠 수 있는 자리로 이동. ${Math.round(hyp(p[0] - c.x, p[1] - c.z))}m`); } } } } }
      if (g && t - h.tell > N.tell) { h.tell = t; const c = this.mid(s), T0 = foes(this, q, g), T = T0.length ? T0 : foes(this, null, g); /* 말한 표적이 안 보여도 다른 적이 보고되어 있으면 "못 찾았다"고 하지 않는다 */ if (!this.snNow(s, { any: 1 }, g) && !g.tgt) s.step?.sub ? say(this, s, 'mv30e') : why(this, s, g, c, T); }
    } }
  return br0.call(this, s);
};
})(window);
