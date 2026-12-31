// 11.20 전투: 준비 없이 밀어붙이면 피해가 커진다. 승패가 나지 않는 판은 끝낸다. up19.js 뒤에 덧붙는다
(function (G) {
const M = G.M, S = G.Sim.prototype, hyp = Math.hypot, ATK = ['attack', 'clear', 'assault'], COV = ['cover', 'suppress'];
// 공격하는 분대가 받는 피해에 곱하는 값: 준비가 0, 1, 2, 3가지일 때
G.RASH20 = { veasy: [1.1, 1, 1, 1], easy: [1.2, 1.1, 1, 1], normal: [1.3, 1.15, 1, .9], hard: [2.2, 1.6, .95, .7], vhard: [2.6, 1.8, .95, .65] };
const level = s => window.LV9?.cur || s.diff || 'normal';
// 분대의 공격 준비를 센다: 정찰로 찾은 적, 다른 부대의 엄호, 연막이나 포격
S.prep20 = function (q) {
  const t = this.t, k = [q.step, ...q.steps].find(k => k && k.x !== undefined && ATK.includes(k.act)); if (!k) return null;
  const c = this.mid(q), near = (x, z, r) => hyp(x - k.x, z - k.z) < r || hyp(x - c.x, z - c.z) < r;
  if (q.a20?.k !== k.act + k.x + k.z) q.a20 = { k: k.act + k.x + k.z, t };
  // 공격을 시작하기 전에 찾아 둔 적이어야 정찰로 친다
  const sc = this.view.enemies.some(e => !e.gone && (e.f20 ?? t) < q.a20.t - 4 && t - e.t < 150 && near(e.x, e.y, 60));
  const cv = this.squads.some(o => o !== q && !o.side && this.ok(o).length > 1 && (o.step && COV.includes(o.step.act) || o.id !== 'mt' && o.id !== 'rc' && !(o.step && ATK.includes(o.step.act)) && t - (o.lf ?? -99) < 12));
  const sm = M.smokes.some(e => near(e.x, e.z, 70)) || (this.hot20 || []).some(h => t - h.t < 60 && near(h.x, h.z, 60));
  return { sc, cv, sm, n: sc + cv + sm };
};
// 아군의 포탄이 떨어진 곳을 기억한다
const blast0 = S.blast; S.blast = function (x, z, r, by, s, pz) { if (by && !by.side && s > 1) { const H = this.hot20 ||= []; H.push({ x, z, t: this.t }); if (H.length > 24) H.shift(); } return blast0.call(this, x, z, r, by, s, pz); };
const tc0 = S.tcHit; S.tcHit = function (m, T) {
  const k = tc0.call(this, m, T); if (!m.side || !T || T.side || M.isC || this.learn) return k; const q = T.s, t = this.t;
  if (!(t < q.pt20)) { q.pt20 = t + 1; const p = this.prep20(q), R = G.RASH20[level(this)] || G.RASH20.normal; q.rk20 = p ? R[p.n] : 1; if (p) { const L = this.rash20 ||= [0, 0, 0, 0, 0]; L[p.n]++; L[4] += p.sc ? 0 : 1; } }
  return k * (q.rk20 || 1);
};
// 싸울 수 있는 병사가 너무 적은데 결판이 나지 않으면 물러난 것으로 끝낸다. 5분 동안 양쪽 피해도 점령도 그대로일 때만 끝낸다
// 못 가는 칸에 선 병사를 옆의 걸을 수 있는 자리로 옮긴다. 처음 놓일 때 담장에 걸리거나, 멈춘 장갑차 자리에 끼면 갈 곳이 없는 병사는 그대로 서 있었다
// 건물 위 저격조와 중화기, 하던 일이 있는 병사는 그대로 둔다. 처음이거나 안 보이는 적은 바로 옮기고, 나머지는 걸어 나온다
S.free20 = function () {
  for (const m of this.men) { if (m.state !== 'ok' || M.walk[M.ci(m.x, m.z)] || m.up > .3 || m.goal || m.task || m.lock || m.anim || m.snp || m.s.sn9 || m.s.hv) continue; const w = M.nearWalk(m.x, m.z); if (!M.walk[M.ci(...w)]) continue;
    this.fix20 = (this.fix20 || 0) + 1; if (this.t < 2 || m.side && !m.seen) { m.x = w[0]; m.z = w[1]; m.path = null; } else this.go(m, w[0], w[1], 1, '이동'); } };
// 졌을 때 어디까지 갔는지를 그 판의 실제 값으로만 적는다. 크게 져도 같은 자리에 그대로 적는다.
const O20 = sim => sim.T.objective.name;
G.near20 = sim => {
  const T = G.TX.nr20, q = sim.ms, f = sim.fl17, d = sim.df, W = (w, all, on) => Math.max(0, Math.min(all, on ? w - 1 : w)); let x = '';
  if (sim.so) { const L = G.TX.so.st[sim.so.lg19 && G.SO9.k] || [], n = Math.min(sim.so.lg19?.i || 0, L.length); if (L.length) { x = T.step(L.length, n); } }
  else if (d) { const all = 2, n = d.ph === 'take' ? 0 : d.ph === 'cross' ? all : W(d.w, all, d.ph === 'wave'); x = d.ph === 'take' ? T.brNo : d.ph === 'cross' ? T.brX((sim.col || []).filter(c => c.st !== 'dead').length, (sim.col || []).length) : T.held(T.br, all, n); }
  else if (q?.pil) { const n = q.pil.filter(p => p.st === 'safe').length; x = T.pil(q.pil.length, n); }
  else if (q && M.op === 'pass') { const nd = M.N9.SP.convoy.need; x = T.conv(nd, q.out || 0); }
  else if (q && M.op === 'mine') { const n = q.tg.filter(g => g.st === 'dead').length; x = T.tg(q.tg.length, n); }
  else if (q && M.op === 'port') { x = T.ship(M.N9.SP.ships.length, q.sh); }
  else if (q && M.op === 'city') { const n = q.ph === 2 ? W(q.w || 0, 3, !(q.rest > sim.t)) : 0; x = q.ph === 2 ? T.held(T.hall, 3, n) : T.step(5, q.st || 0); }
  else if (f && f.ph !== 'cap') { const all = G.FL17.n, n = W(f.w, all, f.ph === 'ctr'); x = T.held(O20(sim), all, n); }
  else { const p = Math.min(1, (sim.top20 || 0) / G.HOLD); x = p ? T.cap(O20(sim), Math.floor(p * 100)) : T.capNo(O20(sim)); }
  const E = sim.men.filter(m => m.side && m.state !== 'off'), l = E.filter(m => m.state === 'ok').length, A = sim.armor.filter(a => a.side !== 0 && a.state === 'ok' && !a.dummy);
  return { x, left: T.left(l, E.length, A.filter(a => !a.bk && !a.tank).length, A.filter(a => a.tank).length, A.filter(a => a.bk).length) };
};
const cmd0 = S.command; S.command = function () {
  this.top20 = Math.max(this.top20 || 0, this.holdT || 0); cmd0.call(this); this.top20 = Math.max(this.top20, this.holdT || 0); if (!M.isC) this.free20(); for (const e of this.view.enemies) e.f20 ??= this.t; for (const q of this.squads) if (!q.side && !M.isC) this.prep20(q); if (this.over || M.isC || this.learn || this.won17 || this.limit) return; const t = this.t, F = this.men.filter(m => !m.side && m.state === 'ok' && m.s.id !== 'mt' && !m.s.hv), E = this.men.filter(m => m.side && m.state === 'ok').length, own = this.men.reduce((a, m) => a + !m.side, 0);
  if (F.length > Math.max(6, own * .28) || E < 1) { this.low20 = null; return; }
  const n = F.length + '|' + E + '|' + Math.floor(this.holdT || 0); if (!this.low20 || this.low20.n !== n) { this.low20 = { n, t }; return; }
  if (t - this.low20.t > 300) { this.why20 = 'few'; this.end(false, '남은 병력으로는 목표를 점령할 수 없어 철수했습니다.'); }
};
})(window);
