// 읍내, 샛말, 221고지의 역습에 더하는 인원. 쉬는 때와 역습의 순서는 play1117.js가 맡는다
(function (G) {
const M = G.M, OP = M.op, S = G.Sim.prototype, X = G.TX.x16; if (M.isC || G.SO9 || !['town', 'field', 'mount'].includes(OP)) return;
const hyp = Math.hypot, B = G.REST16 = { len: 25, in: .15, out: .3, add: OP === 'field' ? [0, 0, 1] : [1, 1, 2], aim: .5 }, HOLD = 60, D = s => ({ easy: 0, normal: 1, hard: 2 })[s.diff] ?? 1; // len 쉬는 초, in에서 쉬기 시작해 out에서 역습이 온다(점령 정도), add 역습에 더하는 인원, aim 물러난 적의 솜씨(사기가 꺾임)
// 역습 무전은 "이번에는 더 많다"로 바꾼다
const hq0 = S.hq; S.hq = function (L, w) { return hq0.call(this, this.fl17?.w && L === G.HQ.counter && !this.over ? X.hq.back : L, w); };
const rf0 = S.reinforce; S.reinforce = function () {
  const n0 = this.squads.length, r = rf0.call(this); if (!this.fl17 || this.won17) return r; const a = this.squads.slice(n0).find(s => s.rf); if (!a) return r; if (!B.add[D(this)]) return r; const c = this.mid(a), O = this.T.objective, s = this.add('rx' + n0, 1, .52 + this.eK, B.add[D(this)], c.x + 5, c.z + 3); s.rf = 1; s.sent = true; s.caT = this.t;
  for (const m of s.men) { const w = M.nearWalk(m.x, m.z); m.x = w[0]; m.z = w[1]; m.i = this.men.indexOf(m); } s.steps = [{ act: 'attack', x: O.x + 5, z: O.y - 5, fast: 1 }, { act: 'defend', x: O.x, z: O.y, r: 15 }]; return r;
};
})(window);
