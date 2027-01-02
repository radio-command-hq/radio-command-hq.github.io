// 공적: 한 번씩만 받는 전공. 전투가 끝날 때 셈하고 달성하면 바로 준다 (side-co.js 다음에 불러온다)
(function (G) {
const Co = G.Co, T = G.TX.so.mr, DR = d => G.LV9.ok(d) === 'hard';
// [전공, 목표 수]. 목표가 1이면 조건을 채운 전투 한 번으로 끝난다. 차례가 화면의 차례다
const D = { first: [20, 1], ready: [40, 8], hours: [40, 3], all: [100, 8], ops: [50, 8], alive: [30, 3], clean: [50, 1], fast: [40, 1], brief: [40, 1], voice: [50, 3], snipe: [40, 25], mortar: [40, 20], drone: [30, 10], tank: [40, 3], ace: [30, 25], few: [60, 1], hard: [50, 1], top: [100, 8], nok9: [30, 3], aid: [40, 40] };
const st = () => { const S = Co.S, q = S.mr && typeof S.mr === 'object' ? S.mr : S.mr = {}; for (const k of ['v', 'd']) if (!q[k] || typeof q[k] !== 'object') q[k] = {}; return q; };
const all = () => Object.values(Co.S.men).flat().concat(Co.S.rs30j || [], Co.S.dead || []).filter(Boolean);
// 저장에 이미 있는 기록에서 바로 읽는 것
const LIVE = { first: () => G.SO.st().n, ready: () => G.SO.st().n, hours: () => Object.keys(G.SO.st().tm).length, all: () => Object.keys(G.SO.st().by).length, ops: () => Co.S.won.length, top: () => (Co.S.hw || []).length, snipe: () => Co.S.snp || 0, ace: () => Math.max(0, ...all().map(m => +m.k || 0)) };
const val = k => Math.min(D[k][1], Math.round(st().d[k] ? D[k][1] : LIVE[k] ? LIVE[k]() : st().v[k] || 0));
G.MR9 = {
  D, keys: Object.keys(D), val, done: k => !!st().d[k], sum: () => Object.keys(st().d).reduce((a, k) => a + (D[k]?.[0] || 0), 0),
  settle(sim, R, so) {
    const q = st(), v = q.v, F = sim.men.filter(m => m.co), o = sim.over, add = (k, n) => { v[k] = (v[k] || 0) + (+n || 0); }, one = (k, ok) => { if (ok) v[k] = 1; }, sum = f => F.reduce((a, m) => a + (f(m) || 0), 0), lv = DR(G.LV9.cur), w = !!o.win, H = sim.hist.filter(h => h.kind !== 'ans' && h.via !== '메뉴');
    add('mortar', sum(m => m.how?.['박격포탄'])); add('drone', sum(m => m.drk)); add('aid', sum(m => m.saved)); add('tank', sum(m => m.role === '대전차 사수' ? m.tank : 0));
    add('alive', w && !R.lost.length); one('clean', w && !R.lost.length && F.every(m => m.state === 'ok' && !m.hurt && !m.back9)); one('fast', w && o.t <= 240); one('brief', w && H.length > 0 && H.length <= 6); add('voice', w && H.length > 0 && H.every(h => (h.via9 || h.via) === '음성'));
    one('few', w && so && so.units.length === 2 && lv); one('hard', w && lv); add('nok9', w && !so && sim.arty1 && !sim.noK9);
    R.mr = G.MR9.claim(); Co.save(); return R.mr;
  },
  // 조건을 채운 공적의 전공을 준다. 예전 저장에서 이미 채운 것은 공적 화면을 열 때 준다
  claim() { const q = st(), L = []; for (const k in D) if (!q.d[k] && val(k) >= D[k][1]) { q.d[k] = Date.now(); Co.S.pt += D[k][0]; Co.S.tot += D[k][0]; L.push(k); } return L; },
  html: R => R.mr?.length ? `<h3>${T.new}</h3>${R.mr.map(k => `<p class="cor bn9"><b>${T.L[k][0]} +${D[k][0]}</b><span>${T.L[k][1]}.</span></p>`).join('')}` : ''
};
})(window);
