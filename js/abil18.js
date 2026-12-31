// 11.18 병사 화면의 능력 표시. 전투와 같은 셈(js/arms18.js)을 쓰므로 여기에 따로 적은 전투 수치는 없다
(function (G) {
const Co = G.Co, D = { rifle: [30, 60], gl: [30, 60], mg: [50, 100], sr: [70, 140] }, avg = L => L.reduce((a, b) => a + b, 0) / Math.max(1, L.length);
// 병사 m이 분대 u의 i번 자리에서 낮에 침착하게 싸울 때의 값
Co.stat18 = (m, u, i) => {
  const S = Co.S, T = X(), k = G.gun18(u, S.kit[u], i, !!S.gup?.[u]), w = G.ARMS18.W[k === 'k14' && S.gun === 'am' ? 'am' : k], aim = Co.abil(m)[0], sk = avg(S.men[u].filter(Boolean).map(o => Co.SK[(o.id === m.id ? m : o).r])), d = D[w.g] || D.rifle;
  return { w, d, hit: [2, 1, 0].map(st => d.map(x => G.burst18(w, G.aim18(w, st, x, aim, u === 'rc' && w.g !== 'sr') * G.ARMS18.MOOD.calm.aim * G.FOE18))), rel: G.rel18(w, aim, sk, m.t === 'clumsy') * G.ARMS18.MOOD.calm.rel };
};
const X = () => G.TX.x18s, pc = v => Math.round(v * 100) + '%', sec = v => v.toFixed(1);
Co.abil18 = (m, u, i, tip) => {
  const T = X(), A = Co.stat18(m, u, i), top = m.r >= Co.RK.length - 1, n = !top && { ...m, r: m.r + 1 }, B = n && Co.stat18(n, u, i), a = Co.full(m, u), row = (h, p, q) => `<tr><th>${h}</th><td>${p}</td><td>${q}</td></tr>`;
  let h = `<div class="s18"><h4 tabindex="0" ${tip(T.hit, T.hitD)}>${T.hit}<small>${A.w.n}</small></h4><table><tr><th></th>${A.d.map(d => `<th>${d}m</th>`).join('')}</tr>${T.st.map((s, k) => row(s, ...A.hit[k].map(pc))).join('')}</table><p tabindex="0" ${tip(T.rel, T.relD)}><span>${T.rel}</span><b>${T.sec(sec(A.rel))}</b></p>`;
  if (n) {
    const P = Co.abil(m), Q = Co.abil(n), L = G.TX.co.ab.map((s, k) => [s, a[k].v, Math.round(Math.min(.99, a[k].v / 100 + Q[k] - P[k]) * 100)]).filter(q => q[2] > q[1]); L.push([T.far(A.d[1]), pc(A.hit[0][1]), pc(B.hit[0][1])], [T.rel, sec(A.rel), T.sec(sec(B.rel))]);
    h += `<h4>${T.next(Co.RK[n.r])}</h4><ul>${L.filter(q => String(q[1]) !== String(q[2]).replace(/[^\d.%]/g, '')).map(q => `<li><span>${q[0]}</span><b>${q[1]}<i>→</i>${q[2]}</b></li>`).join('')}${Co.pk(n) > Co.pk(m) ? `<li><span>${T.trait}</span><b>${T.one}</b></li>` : ''}</ul>`;
  }
  return h + '</div>';
};
})(window);