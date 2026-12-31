// 11.20 장갑차 바퀴가 간 거리만큼 구른다. wreck13.js 뒤, main.js 앞에 읽는다
(function (G) {
const F = G.GearFit; if (!F) return;
const spin = (g, r) => { const v = g.v, W = v?.w; if (!W?.length || g.spin20) return; g.spin20 = 1; let x, z, a = 0; const e = v.matrixWorld.elements, h = W[0].children[0];
  // 화면에 보일 때만 불린다. 순간 이동(한 번에 3m 넘게)은 구르지 않는다
  h.onBeforeRender = () => { const X = e[12], Z = e[14]; if (x === undefined) { x = X; z = Z; return; } const d = (X - x) * e[8] + (Z - z) * e[10]; if (Math.abs(d) < 1e-4) return; x = X; z = Z; if (Math.abs(d) > 3) return; a = (a + d / r) % 6.283185; for (const o of W) { o.rotation.x = a; o.updateMatrix(); } }; };
const k0 = F.k808, a0 = F.armor;
F.k808 = (...a) => { const o = k0(...a); if (o) spin(o.g, .56); return o; };
F.armor = (...a) => { const o = a0(...a); if (o) spin(o.g, .57); return o; };
})(window);
