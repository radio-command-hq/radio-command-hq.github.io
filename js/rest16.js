// 11.16 교전 뒤의 휴식: 읍내, 샛말, 221고지에서 목표에 들어서면 남은 적이 물러나고, 25초 뒤에 더 많은 적이 온다 (다른 작전은 이미 물결 사이에 쉬는 때가 있다)
(function (G) {
const M = G.M, OP = M.op, S = G.Sim.prototype, X = G.TX.x16; if (M.isC || G.SO9 || !['town', 'field', 'mount'].includes(OP)) return;
const hyp = Math.hypot, B = G.REST16 = { len: 25, in: .15, out: .3, add: OP === 'field' ? [0, 0, 1] : [1, 1, 2], aim: .5 }, HOLD = 60, D = s => ({ easy: 0, normal: 1, hard: 2 })[s.diff] ?? 1; // len 쉬는 초, in에서 쉬기 시작해 out에서 역습이 온다(점령 정도), add 역습에 더하는 인원, aim 물러난 적의 솜씨(사기가 꺾임)
const cmd0 = S.command; S.command = function () {
  const q = this.rst16, t = this.t; cmd0.call(this); if (this.over) return;
  if (!q) { if (this.ca !== undefined || this.holdT < HOLD * B.in) return; const O = this.T.objective; this.rst16 = { t }; this.hq(X.hq.rest); this.rec(null, '상황', '남은 적이 물러남');
    for (const s of this.squads) { if (!s.side || s.x16 || s.rf || !this.ok(s).length) continue; const c = this.mid(s), d = hyp(c.x - O.x, c.z - O.y); if (d < 34 || d > 110) continue; const k = 75 / (d || 1), w = M.nearWalk(M.clamp(c.x + (c.x - O.x) * k, 8, M.MW - 8), M.clamp(c.z + (c.z - O.y) * k, 8, M.MD - 8)); s.loop = false; s.gar = null; s.steps = [{ act: 'move', x: w[0], z: w[1], fast: 1 }, { act: 'defend', x: w[0], z: w[1], r: 10 }]; s.step = null; s.path = null; for (const m of s.men) { m.hold = 0; m.lock = null; m.aim *= B.aim; } } return; }
  if (!q.end) { const u = Math.min(1, (t - q.t) / B.len); this.holdT = Math.min(this.holdT, HOLD * (B.in + (B.out - B.in) * u) - (u < 1 ? .01 : 0)); if (u >= 1) q.end = t; }
};
// 역습 무전은 "이번에는 더 많다"로 바꾼다
const hq0 = S.hq; S.hq = function (L, w) { return hq0.call(this, this.rst16?.end && L === G.HQ.counter && !this.over ? X.hq.back : L, w); };
const rf0 = S.reinforce; S.reinforce = function () {
  const n0 = this.squads.length, r = rf0.call(this); if (!this.rst16) return r; const a = this.squads.slice(n0).find(s => s.rf); if (!a) return r; if (!B.add[D(this)]) return r; const c = this.mid(a), O = this.T.objective, s = this.add('rx' + n0, 1, .52 + this.eK, B.add[D(this)], c.x + 5, c.z + 3); s.rf = 1; s.sent = true; s.caT = this.t;
  for (const m of s.men) { const w = M.nearWalk(m.x, m.z); m.x = w[0]; m.z = w[1]; m.i = this.men.indexOf(m); } s.steps = [{ act: 'attack', x: O.x + 5, z: O.y - 5, fast: 1 }, { act: 'defend', x: O.x, z: O.y, r: 15 }]; return r;
};
})(window);
