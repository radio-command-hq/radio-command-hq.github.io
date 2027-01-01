// 11.16 졌을 때: 이번 진행과 최고 기록을 막대로 보여 주고, 다시 도전하면 중대 정비부터 연다 (main.js 앞에서 불러온다)
(function (G) {
const M = G.M, Co = G.Co, S = G.Sim.prototype, OP = M.op; if (M.isC || G.SO9) return;
const T = { run: '이번 진행', best: '최고 기록', nb: '최고 기록을 새로 세웠습니다.', again: '정비하고 다시 도전', now: '같은 편성으로 다시 도전', fill: '공석 보충하고 바로 다시 도전' }, c1 = v => Math.max(0, Math.min(1, v || 0)), WAIT = 60;
// ---------- 얼마나 나아갔나: 0에서 1. 작전마다 이기는 조건에 맞춰 센다 ----------
const WAY = {
  // 점령 작전: 적을 줄이는 데 절반, 목표를 차지하고 버티는 데 절반. 솔재는 역습을 막은 횟수만큼 나눈다
  hold: s => { const E = s.men.filter(m => m.side), n = s.n16 ||= E.length || 1, k = E.filter(m => m.state !== 'ok').length, R = OP === 'junc' ? s.diff === 'easy' ? 2 : 3 : 1; if (s.nin?.[0] > 2) s.in16 = 1; return .4 * c1(k / (n * .7)) + (s.in16 ? .1 : 0) + .5 * ((s.rf2 || 0) + c1((s.holdT || 0) / WAIT)) / R; },
  dike: s => { const d = s.df, W = G.BRV.cars.length; if (d.ph === 'take') return .3 * (d.dk ? .5 + .5 * d.bm.filter(b => b.cut || !b.p).length / d.bm.length : .4 * c1(d.ds.men.filter(m => m.state !== 'ok').length / d.ds.men.length)); if (d.ph === 'cross') { const L = s.col || []; return .75 + .25 * L.reduce((a, k) => a + c1((k.s - k.sw) / 90), 0) / (L.length || 1); } const kd = d.ph === 'wave' ? c1(1 - s.men.filter(m => m.side && m.state === 'ok').length / (d.n0 || 1)) : 0; return .3 + .45 * (d.w - (d.ph === 'wave' ? 1 : 0) + kd) / W; },
  valley: (s, q) => q.pil.reduce((a, p) => a + ({ seen: .2, with: .5, safe: 1 }[p.st] || 0), 0) / q.pil.length,
  pass: (s, q) => { const L = s.conv || []; return (q.out + L.filter(k => k.st !== 'dead' && k.st !== 'burn' && k.st !== 'out').reduce((a, k) => a + c1((k.s - k.s0) / 260) * .8, 0)) / (L.length || 1); },
  mine: (s, q) => .75 * q.tg.filter(g => g.st === 'dead').length / q.tg.length + .25 * c1((q.in || 0) / (q.nd || 1e9)),
  port: (s, q) => c1(q.clk / M.N9.SP.ships[2].out),
  city: (s, q) => q.ph !== 2 ? .1 * q.st + .1 * c1((s.holdT || 0) / WAIT) : .5 + .5 * c1((Math.max(0, q.w - 1) + (q.w ? c1(1 - (q.left || 0) / (q.n0 || 1)) : 0)) / 3),
};
G.prog16 = s => { try { const q = s.ms; return Math.min(.99, c1(OP === 'dike' ? WAY.dike(s) : WAY[OP] && q ? WAY[OP](s, q) : WAY.hold(s))); } catch { return 0; } };
const cmd0 = S.command; S.command = function () { const o = this.over; cmd0.call(this); if (!o) this.pg16 = Math.max(this.pg16 || 0, G.prog16(this)); };
// ---------- 기록: 작전마다 가장 멀리 간 것만 남긴다. 예전 저장에는 없으므로 없으면 0으로 본다 ----------
const st0 = Co.settle; Co.settle = (sim, op, SR) => {
  if (sim.co9) return st0(sim, op, SR); const R = st0(sim, op, SR), B = Co.S.best && typeof Co.S.best === 'object' ? Co.S.best : Co.S.best = {}, p = R.win ? 100 : Math.round((sim.pg16 || 0) * 100), b = Math.max(0, Math.min(100, +B[op] || (Co.S.won.includes(op) ? 100 : 0)));
  R.pg16 = p; R.bs16 = b; if (p > b) B[op] = p; Co.save(); return R;
};
// ---------- 결과 화면 ----------
const css = document.createElement('style'); css.textContent = `#endn .pg16{flex:0 1 640px;display:grid;grid-template-columns:auto 1fr auto;gap:6px 14px;align-items:center;text-align:left;padding:14px 22px 16px}#endn .pg16 span{font-size:16px;color:var(--ink)}#endn .pg16 b{font-size:20px;min-width:3.2em;text-align:right}#endn .pg16 i{position:relative;display:block;height:14px;background:rgba(255,255,255,.13);border-radius:2px}#endn .pg16 i u{display:block;height:100%;background:var(--gold);border-radius:2px}#endn .pg16 i s{position:absolute;top:-5px;bottom:-5px;width:3px;margin-left:-1px;background:#f1ecdd}#endn .pg16 small{grid-column:1/-1;font-size:15px;color:#cfc7b0;font-variant-numeric:tabular-nums}#endn .pg16 small.nb{color:var(--gold);font-weight:700}`; document.head.append(css);
const tips0 = Co.tips; Co.tips = el => { tips0(el); const sim = window.sim, R = sim?.co9; if (el?.id !== 'end' || !R || R.win) return; const N = document.getElementById('endn'), nb = R.pg16 > R.bs16 && R.bs16 > 0, b = Math.max(R.bs16, R.pg16);
  N.innerHTML = `<div class="pg16"><span>${T.run}</span><i role="img" aria-label="${T.run} ${R.pg16}%, ${T.best} ${b}%"><u style="width:${R.pg16}%"></u>${b > R.pg16 ? `<s style="left:${b}%"></s>` : ''}</i><b>${R.pg16}%</b><small class="${nb ? 'nb' : ''}">${nb ? T.nb : `${T.best} ${b}%`}</small></div>`;
  const A = document.getElementById('again'), C = document.getElementById('tocom'); A.textContent = T.again; A.classList.add('pri'); C.classList.remove('pri');
  // 편성을 바꾸지 않을 사람은 정비 창을 거치지 않고 바로 다시 한다
  if (!G.SO9 && !document.getElementById('go25')) { const B = document.createElement('button'); B.id = 'go25'; B.textContent = G.Co.gaps() ? T.fill : T.now; B.onclick = () => { if (G.Co.gaps()) G.Co.recruit(); /* 준비 창의 보충과 같다 */ try { sessionStorage.setItem('go25', 1); sessionStorage.setItem('nextOp', G.M.op); G.Co.save?.(); } catch { } location.reload(); }; A.after(B); } };
// 다시 도전: 곧바로 시작하지 않고 같은 작전의 중대 정비를 연다 (index.html의 fix16)
document.getElementById('again').addEventListener('click', () => { const o = window.sim?.over; if (o && !o.win) try { sessionStorage.setItem('fix16', 1); } catch { } }, true);
})(window);
