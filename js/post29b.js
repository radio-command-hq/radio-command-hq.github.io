// 11.29 지붕 있는 초소의 옆벽: 그림에만 있던 옆벽을 0.85m까지 실제로 막아 준다. 그 위의 총안으로는 안팎에서 보고 쏠 수 있다 (그림은 depot.js)
(function (G) {
const M = G.M; if (!M.nests) return;
for (const n of M.nests) { if (!n.roof || n.side29b) continue; n.side29b = 1; const c = Math.cos(n.a), s = Math.sin(n.a);
  for (const v of [-2.05, 2.05]) for (let u = -1.6; u <= 1.5; u += .45) { const x = n.x + c * u - s * v, z = n.z + s * u + c * v, k = M.ci(x, z); if (M.bld[k] >= 0 || M.trenchG[k] || M.wet[k]) continue; M.block[k] = Math.max(M.block[k], .85); M.cov[k] = Math.max(M.cov[k], .85); M.walk[k] = 0; } }
})(window);
