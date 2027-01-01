// 11.27 포격 지원 표시: 사격 지휘에서 쓰는 표적 부호 모양. 전장과 지도가 같은 선을 쓴다. mrl.js 뒤, main.js 앞에 읽는다
// 색은 그대로다(아군 포격은 노란색, 적 방사포는 붉은색). 맞는 범위(r)와 위험 범위(r2)의 크기도 그대로다
(function (G) {
const M = G.M, Z = G.Zone3?.prototype; if (!Z || !M) return;
const { clamp } = M, PI2 = Math.PI * 2, D = Math.PI / 180, FF = '"IBM Plex Sans KR","Malgun Gothic",sans-serif';
const arc = (r, a, b, n) => { n ||= Math.max(2, Math.ceil((b - a) * r / 2)); return Array.from({ length: n + 1 }, (_, i) => { const q = a + (b - a) * i / n; return [Math.sin(q) * r, Math.cos(q) * r]; }); }, pol = (q, r) => [Math.sin(q) * r, Math.cos(q) * r];
// 선 목록. +z가 포대 쪽이다. k 굵기, a 진하기, cd 남은 시간에 따라 꺼지는 차례(0~1), f 작은 지도에서는 뺀다.
// 표적 부호형(사용자가 고른 모양): 가는 맞는 범위, 남은 시간만큼 눈금이 꺼지는 위험 범위, 가운데 표적 십자
const target = (r, R) => {
  const L = [], s = r / 33, g = 7 * D;
    for (let i = 0; i < 4; i++) { const q = i * 90 * D; L.push({ p: arc(r, q + g, q + 90 * D - g), k: .8, a: 1 }); L.push({ p: [pol(q, r - 3.2 * s), pol(q, r + 3.2 * s)], k: .8, a: 1 }); L.push({ p: [pol(q, 4 * s), pol(q, 15 * s)], k: .7, a: 1 }); for (const m of [9, 14.6]) L.push({ p: [-1, 1].map(w => { const c = pol(q, m * s), e = pol(q + 90 * D, w * (m > 10 ? 1.7 : 1.1) * s); return [c[0] + e[0], c[1] + e[1]]; }), k: .5, a: .95, f: 1 }); }
    L.push({ p: arc(1.3 * s, 0, PI2, 12), k: .55, a: 1 });
    for (let i = 0; i < 72; i++) { const q = i * 5 * D, b = i % 18 === 0, h = i % 6 === 0; L.push({ p: [pol(q, R), pol(q, R + (b ? 5 : h ? 3.4 : 1.7) * s)], k: h ? .6 : .38, a: .95, cd: i / 72, f: h ? 0 : 1 }); }
    L.push({ p: arc(R, 0, PI2), k: .34, a: .6 }); return L;
};
const from = z => z.from || M.OP.hq, ang = z => { const f = from(z); return Math.atan2(f[0] - z.x, f[1] - z.z); };
// 포대 쪽에서 들어오는 사격 방향: 끊긴 선과 화살촉
const line0 = (z, s) => { const R = z.r2, L = [], a = R + 7 * s, k = s; for (let i = 0; i < 4; i++) L.push({ p: [[0, a + (i * 7 + 2) * k], [0, a + (i * 7 + 6.5) * k]], k: .6, a: .85 }); L.push({ p: [[-2.3 * k, a + 3.4 * k], [0, a], [2.3 * k, a + 3.4 * k]], k: .7, a: 1 }); return L; };
const segs = z => { const s = z.r / 33, o = target(z.r, z.r2), L = z.from ? [...o, ...line0(z, Math.min(1.3, s))] : o, q = ang(z), c = Math.cos(q), n = Math.sin(q); return L.map(e => ({ ...e, p: e.p.map(([x, y]) => [x * c + y * n, -x * n + y * c]) })); };
Z.build = function (z) {
  const P = [], N = [], Q = [], I = [], at = (x, y) => { const X = z.x + x, W = z.z + y; return [X, M.h(clamp(X, 0, M.MW), clamp(W, 0, M.MD)) + .35, W]; };
  for (const e of segs(z)) { // 긴 직선은 잘게 나눠 땅을 따라가게 한다
    const p = []; e.p.forEach((b, i) => { if (i) { const a = e.p[i - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / 2.5)); for (let j = 1; j < n; j++) p.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); } p.push(b); });
    const n0 = P.length / 3; p.forEach((v, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; for (const s of [-1, 1]) { P.push(...at(v[0], v[1])); N.push(nx * s * e.k, s, nz * s * e.k); Q.push(-1, 1e9, e.cd ?? -1, e.a); } if (i) { const j = n0 + i * 2; I.push(j - 2, j - 1, j, j, j - 1, j + 1); } });
  }
  { const n = P.length / 3, A = 48, B = 7; for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const a = i / A * PI2, r = z.r * j / B; P.push(...at(Math.sin(a) * r, Math.cos(a) * r)); N.push(0, 0, 0); Q.push(-1, 1e9, -1, .045); if (j && i) { const k = n + j * (A + 1) + i; I.push(k - A - 2, k - 1, k, k - A - 2, k, k - A - 1); } } }
  const T = G.THREE || THREE, g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('d', new T.Float32BufferAttribute(N, 3)); g.setAttribute('q', new T.Float32BufferAttribute(Q, 4)); g.setIndex(I); return g;
};
// 선은 앞 버전보다 가늘게. 멀리서 보면 화면에서 같은 굵기로 보이도록 거리에 맞춘다
const up0 = Z.update; Z.update = function (sim, d) { const r = up0.call(this, sim, d); this.u.w.value = clamp(d * .0031, .16, 1.5); return r; };
// 지도: 같은 선을 그대로 옮긴다. 작은 지도에서는 잔 눈금을 뺀다
const draw = (g, P, k, z, t, u, col, rgb, txt) => {
  const [x, y] = P(z.x, z.z), L = z.P || z.hit ? z.hit - t : 0, on = !!z.hit, bl = L > 0 && L < 2.4 && Math.sin(t * 24) < 0 ? .3 : 1, pr = on ? clamp(L / (z.hit - z.t0), 0, 1) : 1, sm = z.r * k < 46, S = segs(z).filter(e => !sm || !e.f), w0 = clamp(z.r * k / 24, 2.2, 4.2); g.save(); g.setLineDash([]); g.lineCap = 'butt'; g.lineJoin = 'round';
  g.fillStyle = `rgba(${rgb},.12)`; g.beginPath(); g.arc(x, y, z.r * k, 0, PI2); g.fill();
  for (const [c, w, d] of [['rgba(20,12,4,.8)', w0 * .9, 2.2], [col, w0, 0]]) { g.strokeStyle = c; for (const e of S) { g.globalAlpha = bl * (on && L <= 0 ? .65 : 1) * (e.cd === undefined || e.cd < pr ? Math.min(1, e.a) : .25); g.lineWidth = Math.max(1.1, w * e.k) + d; g.beginPath(); e.p.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...P(z.x + p[0], z.z + p[1]))); g.stroke(); } }
  if (txt) { g.globalAlpha = 1; g.font = `800 ${16 * u}px ${FF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeStyle = 'rgba(20,12,4,.9)'; const ty = Math.max(12 * u, y - z.r2 * k - 14 * u), m = g.getTransform(), hw = g.measureText(txt).width / 2 + 4, l = -m.e / m.a, r = (g.canvas.width - m.e) / m.a, tx = m.b || x < l || x > r ? x : clamp(x, l + hw, r - hw); /* 지도 끝에서 글이 잘리지 않게 */ g.strokeText(txt, tx, ty); g.fillStyle = col; g.fillText(txt, tx, ty); } g.restore();
};
G.zone2 = (g, P, k, z, t, u) => { const L = z.P ? z.hit - t : 0; draw(g, P, k, z, t, u, '#ffde1a', '255,222,26', L > 0 ? t < z.fire ? '킬로 포격 준비' : `킬로 포격 ${Math.ceil(L)}초` : ''); };
if (G.zoneR) { const X = G.MRT; G.zoneR = (g, P, k, z, t, u) => { const L = z.hit - t; draw(g, P, k, z, t, u, '#ff3b2a', '255,50,35', L > 0 ? X.map(Math.ceil(L)) : X.map1); }; }
})(window);
