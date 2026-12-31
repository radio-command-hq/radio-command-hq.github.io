// 11.19 시에라의 숙련도 특성: 은폐 감시, 정밀 관측, 저격 후 위치 변경, 우선 저격. 명령받았을 때만 쏘는 규칙은 바꾸지 않는다
// 시에라 저격을 고친 up19.js가 있으면 그 뒤에 불러온다. 없어도 움직인다. 우선 저격의 조준 순서는 sim.js think도 s.t19를 읽는다
(function (G) {
const S = G.Sim.prototype, M = G.M, hyp = Math.hypot, near = (a, b) => hyp(a.x - b.x, a.z - b.z), Y = m => M.h(m.x, m.z) + (m.up || 0), B = G.TRRC19 = { still: .8, k: .95, n: 2, gap: 25, max: 3 }; // still 멈춰 있을 때 들키는 빠르기, k 보고의 정확도, n 몇 명을 쓰러뜨리면 옮기는가, gap 다시 옮기기까지의 초, max 명령 한 번에 옮기는 횟수
const mine = s => s.id === 'rc' && !s.side && !M.isC;
const co0 = S.contacts; S.contacts = function (s, foes, c, avg, kk) { return co0.call(this, s, foes, c, avg, mine(s) && s.t19 > 0 ? Math.max(kk || s.skill, B.k) : kk); };
// 우선 저격: 쏠 수 있는 적 가운데 지휘관과 기관총 사수를 먼저 고른다
const sn0 = S.snNow; if (sn0) S.snNow = function (s, q, g) {
  const b = sn0.call(this, s, q, g); if (!b || !(s.t19 > 2) || b.lead || b.mg || b.cm9 || b.dop9) return b; const t = this.t;
  return this.men.filter(e => e.side && e.state === 'ok' && e.known && (e.lead || e.mg) && t - (e.spotT ?? -99) < 12 && near(e, g) < g.w.rg - 4 && (q.any || hyp(e.x - q.x, e.z - q.z) < 42) && (L => L >= 0 && L < 1.6)(M.los(g.x, Y(g) + 1.05, g.z, e.x, Y(e) + [1.56, .97, .8][e.st], e.z))).sort((a, b) => near(a, g) - near(b, g))[0] || b;
};
// 저격 후 위치 변경: 두 명을 쓰러뜨릴 때마다 표적이 보이는 다른 자리로 조금 옮긴다
const spot = (sim, g, q) => { let b = null, bs = -1e9; for (let i = 0; i < 90; i++) { const a = Math.random() * 6.283, r = 10 + Math.random() * 14, p = M.nearWalk(M.clamp(g.x + Math.sin(a) * r, 5, M.MW - 5), M.clamp(g.z + Math.cos(a) * r, 5, M.MD - 5)), d = hyp(p[0] - q.x, p[1] - q.z), m = hyp(p[0] - g.x, p[1] - g.z); if (m < 8 || d < Math.min(60, near(g, q) - 6) || d > g.w.rg - 10) continue; const L = M.los(p[0], M.h(...p) + 1.05, p[1], q.x, M.h(q.x, q.z) + 1.3, q.z); if (L < 0 || L > 1.6) continue; const v = M.coverAt(p[0], p[1], q.x, q.z) * 30 - m * .5 - L * 8; if (v > bs) { bs = v; b = p; } } return b; };
const br0 = S.brain; S.brain = function (s) {
  if (!mine(s) || this.over) return br0.call(this, s); const t = this.t, q = s.step;
  for (const m of s.men) m.q19 = m.mv || m.goal ? 1 : B.still;
  if (s.mv19) { const g = this.ok(s).find(m => m.w.g === 'sr'); if (!g || q !== s.mv19.k || t - s.mv19.t > 14) s.mv19 = null; }
  if (s.t19 > 1 && q?.act === 'snipe' && q.ph === 2 && !q.car) { const g = this.ok(s).find(m => m.w.g === 'sr' && !m.panic); if (g) { q.b19 ??= g.kills; if (g.kills - q.b19 >= B.n && (q.m19 || 0) < B.max && t - (s.mvT19 ?? -99) > B.gap) { const p = spot(this, g, q); q.b19 = g.kills; if (p) { q.m19 = (q.m19 || 0) + 1; s.mvT19 = t; q.ph = undefined; q.sp9 = 0; s.steps.unshift(q); const k = s.step = { act: 'move', x: p[0], z: p[1], quiet: 1, tr19: 1, t0: t }; s.mv19 = { k, t }; s.path = null; for (const m of this.ok(s)) m.hold = 0; this.rec(s, '자체 판단', '저격 후 위치 변경. 추적을 피해 새 자리로 이동'); } } } }
  return br0.call(this, s);
};
})(window);
