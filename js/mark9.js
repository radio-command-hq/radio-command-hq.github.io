// 드러난 적의 붉은 외곽선. 화면에 그려진 바로 그 병사와 총을 한 번 더 그려 테두리만 딴다. 그래서 자세, 크기, 자리가 늘 같다
// 내가 다루지 않는 아군(고립된 분대, 조종사, 증원 부대)은 파란 외곽선으로 표시한다. mk9 값 .82가 파랑이다
// 열상과 조명지뢰, 대포병 레이더, K9에 드러난 적만 표시한다. 연기와 풀에 가려도 보인다
(function (G) {
const X = G.Mark = {
  any: false, L: [], G: [], n: 0, K: new Map(), B: [],
  on: m => !!m.mk9,
  hot: (sim, m) => m.state === 'ok' && !!m.side && (m.k9T ? sim.t - m.k9T < 12 : !!(m.ctr && sim.ctr && sim.t < sim.ctr.t + 14) || sim.t - (m.hotT ?? -99) < 14),
  start(sim) { X.any = false; X.L.length = 0; for (const m of sim.men) if ((m.mk9 = m.pl && !m.side ? m.state === 'ok' ? .82 : 0 : X.hot(sim, m) ? G.Ret?.is(m) ? .6 : 1 : 0)) { X.any = true; X.L.push(m); } X.n = 0; },
  init(T) {
    if (X.s) return; X.T = T; X.s = new T.Scene(); X.s.userData.w15 = 1; X.m = new T.ShaderMaterial({ side: T.DoubleSide, depthTest: false, depthWrite: false, vertexShader: '#include <batching_pars_vertex>\nvarying float vK; void main(){\n#include <batching_vertex>\nmat4 b=batchingMatrix; vK=1.-b[0][3]; b[0][3]=0.; gl_Position=projectionMatrix*viewMatrix*b*vec4(position,1.); }', fragmentShader: 'varying float vK; void main(){ gl_FragColor=vec4(vK,step(.7,vK)*step(vK,.9),0.,vK); }' });
    X.q = new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { m: { value: null }, r: { value: new T.Vector2() }, w: { value: 2 }, b: { value: new T.Vector4(1, 1, 0, 0) } }, vertexShader: 'uniform vec4 b; varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy*b.xy+b.zw,0.,1.); }', fragmentShader: 'uniform sampler2D m; uniform vec2 r; uniform float w; varying vec2 v; void main(){ float c=texture2D(m,v).r, e=0., b=0.; for(int i=0;i<12;i++){ float a=float(i)*.5235988; vec4 q=texture2D(m,v+vec2(cos(a),sin(a))*w/r); e=max(e,q.r); b=max(b,q.g); } e*=1.-min(1.,c/.6); e*=e; if(b>.4) e=min(1.,e*1.45); if(e<.02) discard; gl_FragColor=vec4(b>.4?vec3(.16,.52,1.):vec3(.91,.19,.11),e*.92); }' });
    const p = new T.Mesh(new T.PlaneGeometry(2, 2), X.q); p.frustumCulled = false; X.ps = new T.Scene(); X.ps.add(p); X.pc = new T.Camera();
  },
  // 부수거나 찾을 목표: 모형 그대로 테두리를 딴다. 조각이 많은 것은 mk17이 붙은 간단한 모양만 쓴다
  OB: [], obj(o, r, on) { X.OB.push({ o, r, on, n: -1, P: [] }); },
  obs() { let k = 0; for (const q of X.OB) { q.v = q.on(); if (!q.v) continue; k = 1; let n = 0, s = 0; q.o.traverse(m => { n++; if (m.mk17) s = 1; }); if (n !== q.n) { q.n = n; q.P = []; q.o.traverse(m => { if (m.isMesh && !m.sh9 && !m.isInstancedMesh && (m.mk17 || !s || q.o.S === undefined && m.material?.visible && !m.isInstancedMesh)) q.P.push(m); }); } } return k; },
  put1(T, o) { X.init(T); o.frustumCulled = false; o.matrixAutoUpdate = false; X.s.add(o); return o; },
  // 여러 모형을 한 번에 그리는 묶음. q.S는 모형 목록, L은 그릴 것 목록 [모형 열쇠, 행렬]
  pack(q, mat, n, L, src) {
    const T = X.T; let b = q.b; if (!n) { if (b) b.visible = false; return; } const S = q.S ||= new Map(); let nw = !b || n > b.maxInstanceCount; for (let i = 0; i < n; i++) if (!S.has(L[i].g)) { S.set(L[i].g, { s: src(L[i].g), id: 0 }); nw = true; }
    if (nw) { if (b) { X.s.remove(b); b.dispose(); } let v = 0, x = 0; for (const { s } of S.values()) { v += s.attributes.position.count; x += s.index.count; } b = q.b = X.put1(T, new T.BatchedMesh(Math.max(64, n * 2), v, x, mat)); b.perObjectFrustumCulled = b.sortObjects = false; for (const z of S.values()) z.id = b.addGeometry(z.s); const g0 = S.values().next().value.id; for (let i = 0; i < b.maxInstanceCount; i++) { b.addInstance(g0); b.setVisibleAt(i, false); } q.p = 0; }
    for (let i = 0; i < n; i++) { b.setGeometryIdAt(i, S.get(L[i].g).id); b.setMatrixAt(i, L[i].m); b.setVisibleAt(i, true); } for (let i = n; i < q.p; i++) b.setVisibleAt(i, false); q.p = n; b.visible = true;
  },
  // 새 병사 모형: 뼈대 값은 본 모형과 같은 자료를 읽는다. 늘 함께 그리는 조각끼리(aR이 같은 것) 이어 둔다
  men(T, g, tx, SK) { X.init(T); let k = X.K.get(tx); if (!k) X.K.set(tx, k = { R: new Map(), L: [], SK }); const r = g.attributes.aR; k.R.has(r) ? k.R.get(r).push(g) : k.R.set(r, [g]); },
  join(P) {
    const T = X.T, g = new T.BufferGeometry(), at = (p, k) => p.attributes[k], N = P.reduce((s, p) => s + at(p, 'position').count, 0);
    for (const k of ['position', 'sI', 'sW']) { const s = at(P[0], k), A = new s.array.constructor(N * s.itemSize); let o = 0; for (const p of P) { A.set(at(p, k).array, o); o += at(p, k).array.length; } g.setAttribute(k, new T.BufferAttribute(A, s.itemSize, s.normalized)); }
    const I = new Uint32Array(P.reduce((s, p) => s + p.index.count, 0)); let v = 0, i = 0; for (const p of P) { for (const x of p.index.array) I[i++] = x + v; v += at(p, 'position').count; } g.setIndex(new T.BufferAttribute(I, 1)); return g;
  },
  // 표시된 병사의 줄만 모은다. 행렬 첫 칸에 그 병사의 줄 번호를 넣어 보낸다
  rows() {
    for (const [tx, k] of X.K) {
      const B = tx.image.data, W = tx.image.width * 4; let n = 0; for (const [r, P] of k.R) for (let j = 0, c = P[0].instanceCount; j < c; j++) { const w = r.array[j]; if (B[w * W + 427] > .5) { const q = k.L[n++] ||= { g: null, m: new X.T.Matrix4() }; q.g = r; q.m.elements[0] = w; q.m.elements[1] = B[w * W + 427]; } }
      if (n) k.m ||= new X.T.ShaderMaterial({ side: X.T.DoubleSide, depthTest: false, depthWrite: false, uniforms: { bT: { value: tx } }, vertexShader: '#include <batching_pars_vertex>\n' + k.SK.replace('attribute float aR', 'float aR') + 'varying float vK; void main(){\n#include <batching_vertex>\naR=batchingMatrix[0][0]; vK=batchingMatrix[0][1]; mat4 m=skM(); gl_Position=projectionMatrix*viewMatrix*m*vec4(position,1.); }', fragmentShader: 'varying float vK; void main(){ gl_FragColor=vec4(vK,step(.7,vK)*step(vK,.9),0.,vK); }' }); X.pack(k, k.m, n, k.L, r => X.join(k.R.get(r)));
    }
  },
  // 낮은 화질의 몸
  body(T, g, tx, n, SKH) { const o = X.put1(T, new T.InstancedMesh(g, new T.ShaderMaterial({ side: T.DoubleSide, depthTest: false, depthWrite: false, uniforms: { bT: { value: tx } }, vertexShader: SKH + 'varying float vK; void main(){ vK=texelFetch(bT,ivec2(30,gl_InstanceID),0).y; if(vK<.5){ gl_Position=vec4(2.,2.,2.,1.); return; } gl_Position=projectionMatrix*viewMatrix*vec4(skP(),1.); }', fragmentShader: 'varying float vK; void main(){ gl_FragColor=vec4(vK,step(.7,vK)*step(vK,.9),0.,vK); }' }), n)); const id = new T.Matrix4(); for (let i = 0; i < n; i++) o.setMatrixAt(i, id); X.B.push([o, tx]); return o; },
  // 총과 장비: 종류가 달라도 한 번에 그린다
  gear(T, I, mt, k = 1) { X.init(T); const q = X.G[X.n] ||= { g: null, m: new T.Matrix4() }; X.n++; q.g = I.geometry; q.m.copy(mt); q.m.elements[3] = 1 - k; /* 흐린 정도 */ },
  bare(g) { const T = X.T, s = new T.BufferGeometry(), p = g.attributes.position, c = p.count, A = new Float32Array(c * 3), J = new Uint32Array(g.index ? g.index.count : c); for (let j = 0; j < c; j++) { A[j * 3] = p.getX(j); A[j * 3 + 1] = p.getY(j); A[j * 3 + 2] = p.getZ(j); } for (let j = 0; j < J.length; j++) J[j] = g.index ? g.index.getX(j) : j; s.setAttribute('position', new T.BufferAttribute(A, 3)); s.setIndex(new T.BufferAttribute(J, 1)); return s; },
  // 표시된 병사가 화면에서 차지하는 네모. 화면 안에 아무도 없으면 null
  box(cam) {
    const v = X.v ||= new X.T.Vector4(), P = cam.projectionMatrix.elements; let a = 1, b = 1, c = -1, d = -1;
    for (const m of X.L) { v.set(m.x, (m.vy ?? G.M.h(m.x, m.z)) + 1, m.z, 1).applyMatrix4(cam.matrixWorldInverse); const w = -v.z; if (w < -2.5) continue; if (w < 4) return [-1, -1, 1, 1]; const x = v.x * P[0] / w, y = v.y * P[5] / w, rx = 2.5 * P[0] / (w - 2.5), ry = 2.5 * P[5] / (w - 2.5); if (x + rx < -1 || x - rx > 1 || y + ry < -1 || y - ry > 1) continue; a = Math.min(a, x - rx); b = Math.min(b, y - ry); c = Math.max(c, x + rx); d = Math.max(d, y + ry); }
    for (const q of X.OB) if (q.v) { const p = q.o.position, r = q.r; v.set(p.x, p.y + 1, p.z, 1).applyMatrix4(cam.matrixWorldInverse); const w = -v.z; if (w < -r) continue; if (w < r + 1.5) return [-1, -1, 1, 1]; const x = v.x * P[0] / w, y = v.y * P[5] / w, rx = r * P[0] / (w - r), ry = r * P[5] / (w - r); if (x + rx < -1 || x - rx > 1 || y + ry < -1 || y - ry > 1) continue; a = Math.min(a, x - rx); b = Math.min(b, y - ry); c = Math.max(c, x + rx); d = Math.max(d, y + ry); }
    return c > a && d > b ? [Math.max(-1, a), Math.max(-1, b), Math.min(1, c), Math.min(1, d)] : null;
  },
  // 적이 있는 네모만 따로 그려서 테두리를 딴다. 화면 전체를 다시 그리지 않아 가볍다
  draw(ren, cam) {
    const ob = X.OB.length ? X.obs() : 0; if (!X.any && !ob || !X.s) return; if (!X.any) X.L.length = 0; const bx = X.box(cam); if (!bx) return; const T = X.T, U = X.q.uniforms, z = ren.getDrawingBufferSize(X.z ||= new T.Vector2()), up = (v, M) => Math.min(M, Math.ceil((v + 16) / 128) * 128), w = up((bx[2] - bx[0]) / 2 * z.x, z.x), h = up((bx[3] - bx[1]) / 2 * z.y, z.y), o = X.rt;
    if (!o || o.width < w || o.height < h || o.width > z.x || o.height > z.y || o.width * o.height > w * h * 2.5) { o?.dispose(); X.rt = new T.WebGLRenderTarget(w, h, { depthBuffer: false, samples: G.lite ? 0 : 4 }); }
    const { width: RW, height: RH } = X.rt, at = (a, b, R, Z) => Math.max(0, Math.min(Z - R, Math.round(((a + b) / 2 + 1) / 2 * Z - R / 2))), x0 = at(bx[0], bx[2], RW, z.x), y0 = at(bx[1], bx[3], RH, z.y), sx = z.x / RW, sy = z.y / RH, cx = (x0 + RW / 2) / z.x * 2 - 1, cy = (y0 + RH / 2) / z.y * 2 - 1;
    const n0 = X.n; for (const q of X.OB) if (q.v) for (const m of q.P) { const g = X.G[X.n] ||= { g: null, m: new T.Matrix4() }; X.n++; g.g = m.geometry; g.m.copy(m.matrixWorld); g.m.elements[3] = 0; } X.rows(); X.pack(X.Q ||= {}, X.m, X.n, X.G, X.bare); X.n = n0; for (const [o, tx] of X.B) if (o.visible) { const A = tx.image.data; o.visible = false; for (let i = 0; i < o.count; i++) if (A[i * 124 + 121] > .5) { o.visible = true; break; } }
    const v = X.cam ||= new T.Camera(); v.matrixAutoUpdate = v.matrixWorldAutoUpdate = false; v.matrixWorld.copy(cam.matrixWorld); v.matrixWorldInverse.copy(cam.matrixWorldInverse); v.projectionMatrix.set(sx, 0, 0, -cx * sx, 0, sy, 0, -cy * sy, 0, 0, 1, 0, 0, 0, 0, 1).multiply(cam.projectionMatrix); v.projectionMatrixInverse.copy(v.projectionMatrix).invert();
    { const W = X.W15 ||= new Set(); let n = 0; for (const s of [X.s, X.ps]) for (const o of s.children) if (!W.has(o.material)) n = 1; if (n) { ren.compile(X.s, v); ren.compile(X.ps, X.pc); let k = 1; for (const s of [X.s, X.ps]) for (const o of s.children) { const p = ren.properties.get(o.material).currentProgram; if (p && !p.isReady()) k = 0; else W.add(o.material); } if (!k) return; } } const c = ren.getClearColor(new T.Color()), al = ren.getClearAlpha(), au = ren.autoClear; ren.setClearColor(0, 0); ren.setRenderTarget(X.rt); ren.clear(); ren.render(X.s, v); ren.setRenderTarget(null); ren.setClearColor(c, al);
    U.m.value = X.rt.texture; U.r.value.set(RW, RH); U.b.value.set(1 / sx, 1 / sy, cx, cy); U.w.value = Math.max(1, 1.7 * ren.getPixelRatio()); ren.autoClear = false; ren.render(X.ps, X.pc); ren.autoClear = au;
  },
};
})(window);