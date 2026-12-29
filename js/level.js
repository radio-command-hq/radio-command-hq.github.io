// 난이도 5단계. 쉬움, 보통, 어려움의 전투 값은 그대로 두고 양 끝만 새로 만든다 (company.js 다음에 불러온다)
(function (G) {
const Co = G.Co, K = ['veasy', 'easy', 'normal', 'hard', 'vhard']; Object.assign(Co.MUL, { veasy: .25, vhard: 3 }); Object.assign(Co.DN, { veasy: '매우 쉬움', vhard: '매우 어려움' });
const L = G.LV9 = { K, cur: 'normal', ok: d => K.includes(d) ? d : 'normal', base: d => ({ veasy: 'easy', vhard: 'hard' })[d] || d, name: d => Co.DN[d || L.cur] || '', at: () => K.indexOf(L.cur), row: d => K.map(k => `<button data-d="${k}" class="${k === d ? 'on' : ''}">${Co.DN[k]}<small>전공 ×${Co.MUL[k]}</small></button>`).join('') };
// 매우 쉬움은 쉬움에서, 매우 어려움은 어려움에서 적의 신형 장비 비율(md), 정예 비율(mix), 솜씨(k)만 바꾼다. 균형을 맞출 때 여기만 고친다
L.SET = { veasy: { k: .68, md: 0 }, vhard: { k: 1.16, md: .2, mix: [.35, .35] } };
// 전투 파일을 모두 불러온 뒤 한 번 부른다
L.arm = () => { const s = L.SET[L.cur], V = G.DF8, op = G.M.op; if (!s || !V || G.SO9) return; const b = L.base(L.cur), o = V[b]?.[op] || { md: .2, k: 1 }; (V[b] ||= {})[op] = { ...o, k: o.k * s.k, md: s.md ? Math.min(1, o.md + s.md) : 0, mix: s.mix || [1, 0] }; };
// 기록과 전공은 고른 난이도로 셈한다
const b0 = Co.begin; Co.begin = (op, d) => b0(op, L.base(L.cur) === d ? L.cur : d);
const s0 = Co.settle; Co.settle = (sim, ...a) => { const d = sim.diff; if (L.base(L.cur) === d) sim.diff = L.cur; try { return s0(sim, ...a); } finally { sim.diff = d; } };
})(window);
