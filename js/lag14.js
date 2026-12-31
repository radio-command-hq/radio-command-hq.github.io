// 11.14 렉 줄이기: 전투 중에 처음 쓰는 그림과 셰이더를 미리 준비하고, 파괴된 차량을 한 덩어리로 묶고, 움직이지 않은 물체의 자리 계산을 건너뛴다. main.js 바로 앞에 읽는다
(function (G) {
const T = G.THREE, L = G.Lag14 = { q: [], n: 0, on: false };
// 움직이지 않은 물체는 자리를 다시 계산하지 않는다
{ const P = T.Object3D.prototype, u0 = P.updateMatrix; P.updateMatrix = function () { const p = this.position, q = this.quaternion, s = this.scale, m = this.m14; if (m) { if (m[0] === p.x && m[1] === p.y && m[2] === p.z && m[3] === q._x && m[4] === q._y && m[5] === q._z && m[6] === q._w && m[7] === s.x && m[8] === s.y && m[9] === s.z && m[10] === this.matrix.elements[12] && m[11] === this.matrix.elements[0]) return; } u0.call(this); const e = this.matrix.elements, k = m || (this.m14 = new Array(12)); k[0] = p.x; k[1] = p.y; k[2] = p.z; k[3] = q._x; k[4] = q._y; k[5] = q._z; k[6] = q._w; k[7] = s.x; k[8] = s.y; k[9] = s.z; k[10] = e[12]; k[11] = e[0]; }; }
// 같은 재질의 조각들을 한 물체로 묶는다. 묶은 뒤에는 따로 움직이지 않는다
const nm = new T.Matrix3(), v = new T.Vector3(), inv = new T.Matrix4();
L.fuse = (g, ok) => {
  g.updateMatrixWorld(true); inv.copy(g.matrixWorld).invert(); const B = new Map(); g.traverse(o => { if (!o.isMesh || o.isInstancedMesh || !o.visible || o.children.length || !ok(o)) return; const a = o.geometry.attributes, k = o.material.uuid + Object.keys(a).sort().map(n => n + a[n].itemSize + a[n].array.constructor.name + a[n].normalized).join() + o.castShadow; (B.get(k) || B.set(k, []).get(k)).push(o); });
  for (const S of B.values()) { if (S.length < 2) continue; const A = S[0].geometry.attributes, N = S.reduce((n, o) => n + o.geometry.attributes.position.count, 0), out = {}, ix = []; for (const k in A) out[k] = new A[k].array.constructor(N * A[k].itemSize); let b = 0;
    for (const o of S) { const a = o.geometry.attributes, c = a.position.count, M = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld), fl = M.determinant() < 0; nm.getNormalMatrix(M); for (const k in A) { const z = A[k].itemSize; out[k].set(a[k].array.subarray(0, c * z), b * z); if (k === 'position') for (let i = b * z; i < (b + c) * z; i += z) { v.fromArray(out[k], i).applyMatrix4(M).toArray(out[k], i); } else if (k === 'normal') { const f = A[k].normalized ? out[k] instanceof Int8Array ? 127 : 32767 : 1; for (let i = b * z; i < (b + c) * z; i += z) { v.fromArray(out[k], i).applyMatrix3(nm).normalize().multiplyScalar(f); out[k][i] = v.x; out[k][i + 1] = v.y; out[k][i + 2] = v.z; } } }
      const I = o.geometry.index?.array, n = I ? I.length : c, dr = o.geometry.drawRange, e = Math.min(n, dr.start + dr.count); for (let i = dr.start; i < e; i += 3) { const x = (I ? I[i] : i) + b, y = (I ? I[i + 1] : i + 1) + b, w = (I ? I[i + 2] : i + 2) + b; fl ? ix.push(x, w, y) : ix.push(x, y, w); } b += c; }
    const q = new T.BufferGeometry(); for (const k in A) q.setAttribute(k, new T.BufferAttribute(out[k], A[k].itemSize, A[k].normalized)); q.setIndex(N > 65535 ? new T.Uint32BufferAttribute(ix, 1) : new T.Uint16BufferAttribute(ix, 1)); q.computeBoundingSphere(); const m = new T.Mesh(q, S[0].material); m.castShadow = S[0].castShadow; m.receiveShadow = S[0].receiveShadow; for (const o of S) o.removeFromParent(); g.add(m); }
};
if (G.W13) { const W = G.W13, d0 = W.dress; W.dress = g => { d0(g); try { const main = g.v.children[0]; L.fuse(g, o => o !== main && !o.material.transparent); } catch (e) { console.warn('fuse', e.message); } }; }
// 연기와 예광탄 화면의 셰이더를 불러오는 동안 함께 만든다
L.scenes = ({ ren, fx, cam, ps, pc }) => [fx.sS, fx.tS, ps].filter(Boolean).map(s => ren.compileAsync(s, s === ps ? pc : cam));
L.init = ({ ren, scene, sim }) => {
  L.ren = ren; const W = G.W13;
  // 이 전장의 차량이 부서졌을 때의 모형을 하나씩 미리 만든다
  const kinds = new Set(); if (W?.make) { for (const a of sim.armor || []) if (!a.dummy && !a.bk) kinds.add(a.mdl || 'm2010'); if (sim.trucks?.length) kinds.add('trk'); }
  for (const k of kinds) L.q.push(() => { const n = W.L.length, g = W.make(k, 1); if (!g) return; if (W.L.length > n) W.L.pop(); return ren.compileAsync(g, G.cam, scene).then(() => { const c = G.cam, d = c.getWorldDirection(new T.Vector3()); g.position.copy(c.position).addScaledVector(d, 30); g.scale.setScalar(1e-4); scene.add(g); return new Promise(r => setTimeout(() => { scene.remove(g); r(); }, 120)); }).catch(() => { }); });
  const S = new Set(); scene.traverse(o => { for (const m of [].concat(o.material || [])) for (const k in m) { const t = m[k]; if (t?.isTexture && !t.isRenderTargetTexture && t.image && !S.has(t)) { S.add(t); L.q.push(() => { if (ren.properties.get(t).__webglTexture && !t.userData.go) return; const i = t.image; if (i instanceof HTMLImageElement && (!i.complete || !i.naturalWidth)) return; const up = () => ren.initTexture(t); if (i instanceof HTMLImageElement && i.naturalWidth > 1023 && /^http.*\.webp$/.test(i.src) && G.bmp15 && t.flipY) return G.bmp15(i.src, true).then(b => { if (ren.properties.get(t).__webglTexture || t.image !== i) { b.close(); return; } G.tex15(t, i.src, b); up(); }).catch(up); return i.decode ? i.decode().then(up, up) : up(); }); } } });
  L.on = true;
};
// 한 번에 하나씩, 멈춰 있거나 이야기 장면일 때는 더 자주
L.tick = calm => { if (!L.on || L.busy || !L.q.length || ++L.n % (calm ? 3 : 9)) return; const f = L.q.shift(); try { const p = f(); if (p?.then) { L.busy = true; p.catch(() => { }).finally(() => { L.busy = false; }); } } catch (e) { console.warn('준비', e.message); } };
})(window);
