// 11.29 붉은 표적 표지판: 아군이 보고 있는 동안은 실제 적의 가운데를 따라 움직인다. 놓치면 마지막으로 본 자리에 미확인으로 남는다
(function (G) {
const M = G.M, S = G.Sim.prototype, hyp = Math.hypot, T9 = G.TR29B = { dt: .2, see: 2.5, link: 18, split: 34, keep: 3 };
const mid = L => [L.reduce((a, m) => a + m.x, 0) / L.length, L.reduce((a, m) => a + m.z, 0) / L.length];
// 가까이 모여 있는 적끼리 묶는다
const groups = L => { const R = []; L = L.slice(); while (L.length) { const g = [L.pop()]; for (let i = 0; i < g.length; i++) for (let j = L.length; j--;) if (hyp(L[j].x - g[i].x, L[j].z - g[i].z) < T9.link) g.push(L.splice(j, 1)[0]); R.push(g); } return R; };
const track = (sim, dt) => {
  const t = sim.t, V = sim.view.enemies, E = V.filter(e => !e.gone && !e.ar && e.fs); if (!E.length) return; const own = new Map();
  // 지금 보이는 적은 표지판 하나에만 딸린다: 가까운 쪽
  for (const e of E) for (const m of e.fs) { if (m.state !== 'ok' || !m.seen || t - m.spotT > T9.see) continue; const o = own.get(m); if (!o) own.set(m, e); else { const k = hyp(o.x - m.x, o.y - m.z) <= hyp(e.x - m.x, e.y - m.z); (k ? e : o).fs.delete(m); if (!k) own.set(m, e); } }
  const B = new Map(); for (const [m, e] of own) B.get(e)?.push(m) || B.set(e, [m]);
  for (const [e, L] of B) {
    const R = groups(L).sort((a, b) => b.length - a.length || hyp(mid(a)[0] - e.x, mid(a)[1] - e.y) - hyp(mid(b)[0] - e.x, mid(b)[1] - e.y)), [x, z] = mid(R[0]), d = hyp(x - e.x, z - e.y); e.lt = Math.max(e.lt, ...R[0].map(m => m.spotT));
    const k = d > 40 ? 1 : Math.min(1, dt * 5); e.x += (x - e.x) * k; e.y += (z - e.y) * k; e.on29b = t;
    // 두 무리로 갈라져 몇 초가 지나면 표적을 나눈다
    const o = R.find((g, i) => i && g.length > 1 && hyp(mid(g)[0] - x, mid(g)[1] - z) > T9.split); if (!o) { e.sp29b = 0; continue; } if (t - (e.sp29b ||= t) < T9.keep) continue; e.sp29b = 0;
    const [X, Z] = mid(o), q = V.find(v => v !== e && !v.gone && !v.ar && hyp(v.x - X, v.y - Z) < 26), cnt = Math.max(1, Math.round(o.length * (e.mf || 1))); for (const m of o) e.fs.delete(m); e.cnt = Math.max(1, e.cnt - o.length);
    if (q) { q.fs ||= new Set(); for (const m of o) q.fs.add(m); continue; }
    V.push({ n: sim.num9(X, Z), x: X, y: Z, cnt, t, lt: t, kl: 0, said: t, by: e.by, k: e.k, mg: o.some(m => m.mg), mf: e.mf, fs: new Set(o) }); e.mg = R[0].some(m => m.mg) || e.mg && !o.some(m => m.mg); sim.rec(null, '보고', `표적 ${e.n} 둘로 갈라짐. 떨어져 나간 무리는 표적 ${V[V.length - 1].n}`);
  }
};
// 표적 번호로 받은 공격과 저격은 표적이 옮기면 옮긴 자리로 간다. 처음 자리에서 60m 넘게는 쫓지 않는다
const ACT = new Set(['attack', 'snipe', 'cover', 'recon']);
const follow = sim => { for (const s of sim.squads) { if (s.side || s.id === 'mt') continue; for (const q of [s.step, ...s.steps]) {
  if (!q || !ACT.has(q.act) || q.x === undefined || q.sub || !/^표적 \d+$/.test(q.name || '')) continue; const n = +q.name.slice(3), e = sim.view.enemies.find(e => e.n === n && !e.gone && !e.ar); if (!e || sim.t - (e.on29b ?? -99) > 1) continue; q.o29b ||= [q.x, q.z];
  if (hyp(e.x - q.x, e.y - q.z) < 9 || hyp(e.x - q.o29b[0], e.y - q.o29b[1]) > 60) continue; if (q.act === 'snipe') { if (s.snipe && hyp(s.snipe.x - q.x, s.snipe.z - q.z) < 3) { s.snipe.x = e.x; s.snipe.z = e.y; } q.x = e.x; q.z = e.y; continue; } const w = M.nearWalk(e.x, e.y); q.x = w[0]; q.z = w[1]; if (q === s.step) s.path = null; } } };
const st0 = S.step; S.step = function (dt) { const r = st0.call(this, dt); if (this.over?.win || this.t < (this.tr29b || 0)) return r; const d = this.t - (this.tq29b ?? this.t); this.tq29b = this.t; this.tr29b = this.t + T9.dt; track(this, d); follow(this); return r; };
// 잘못 본 보고는 눈으로 확인한 적이 아니므로 처음부터 미확인으로 둔다
const ct0 = S.contacts; S.contacts = function (...a) { const V = this.view.enemies, n = V.length, r = ct0.apply(this, a); for (let i = n; i < V.length; i++) if (!V[i].fs && !V[i].ar) V[i].lt -= 9; return r; };
})(window);
