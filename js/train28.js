// 11.28 훈련: 알파와 브라보로 이동, 공격, 엄호만 익힌다. 나머지는 처음 쓰게 되는 작전에서 first28.js가 알려 준다. train27.js 뒤에 온다
(function (G) {
const M = G.M; if (!M.isC || !G.STG20 || !G.SEAT27) return; const T0 = G.Tutor, $ = i => document.getElementById(i), hyp = Math.hypot, KEEP = 5; // 마을에 남는 대항군
Object.assign(G.SER, { s2: '이제 알파부터 움직여 보시죠. 마을이 보이는 참호로 이동시켜 주십시오.', s9: '이제 공격입니다. 마을에 대항군이 몇 명 남아 있습니다. 알파에게 마을 공격을 명령해 주십시오.' });
for (const k in G.STG20) delete G.STG20[k]; Object.assign(G.STG20, { '-1': '무전기', 1: '이동', 2: '공격', 3: '엄호', 4: '점령' });
for (const k in G.SEAT27) delete G.SEAT27[k]; const AT = { a: [172, 92], d: [194, 126], b: [212, 124] }; Object.assign(G.SEAT27, { 0: [['p1', ...AT.a], ['p2', ...AT.b]], 1: [['p1', ...AT.a], ['p2', ...AT.b]], 2: [['p1', ...AT.d], ['p2', ...AT.b]], 5: [['p1', ...AT.d], ['p2', ...AT.b]] });
G.Tutor = class extends T0 {
  constructor(u) {
    super(u); const s = u.sim, O = s.T.objective, den = this.den27, F = k => this.L.find(q => q.say === k), cap = this.L.find(q => q.k === 'cap'), mid = id => s.mid(s.byId[id]);
    const N = { s2: 1, s2p: 1, s2w: 1, s9: 2, s8c: 3 }; this.L = [this.L.find(q => q.k === 'rt20'), ...Object.keys(N).map(k => Object.assign(F(k), { S: N[k] })), Object.assign(cap, { S: 4 })]; this.N20 = this.L.length; s.skM = this.L.length * .6 | 0;
    // 이동: 마을을 공격하러 나갈 참호까지. 다음 공격이 여기서 이어진다
    Object.assign(F('s2'), { cmd: '알파 참호로 이동', in: () => { const c = mid('p1'); G.look27([[c.x, c.z], [den.x, den.y]]); } });
    const there = () => hyp(mid('p1').x - den.x, mid('p1').z - den.y) < 20;
    // 공격: 적은 마을에만 있고, 알파가 다가가면 나타난다
    Object.assign(F('s9'), { h: '알파 공격', t: '알파를 마을로 보내십시오. 다음에는 브라보가 엄호합니다.', cmd: '알파 마을 공격', w: there, wt: () => '알파가 참호로 이동하고 있습니다.', in: () => { this.out = 0; this.foes(); this.trim28(); this.g13 = null; this.cv = 0; this.lull(); const c = mid('p1'); G.look27([[c.x, c.z], [O.x, O.y]]); } });
    // 훈련에서는 건의를 받지 않는다. 지원 건의는 첫 작전에서 처음 생길 때 알려 준다
    this.g8d = 1; const of0 = s.offer; s.offer = function (...a) { if (G.tutor && !G.tutor.end) return; return of0.apply(this, a); };
  }
  trim28() { const s = this.u.sim, O = s.T.objective, L = s.men.filter(m => m.side && m.state === 'ok').sort((a, b) => hyp(a.x - O.x, a.z - O.y) - hyp(b.x - O.x, b.z - O.y)); for (const m of L.slice(KEEP)) Object.assign(m, { state: 'off', seen: false, known: false, goal: null, path: null, tgt: null }); }
  // 마을을 차지하면 훈련이 끝난다. 배우지 않은 역습은 오지 않는다
  start() { const g = super.start(); g.a14 = 1e9; g.c = 1; this.u.sim.rfT ||= .001; return g; }
  ask27() { const g = this.start(); g.as = 1; this.u.sim.learn = false; }
  sup8() { }
  refill() { super.refill(); for (const q of this.u.sim.squads) if (!q.side) { q.c4 = q.dr = 0; for (const m of q.men) m.pz = 0; } }
  jump(k) { super.jump(Math.min(k, 2)); }
};
})(window);
