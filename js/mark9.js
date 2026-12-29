// 드러난 적의 붉은 외곽선. 화면에 그려진 바로 그 병사와 총을 한 번 더 그려 테두리만 딴다. 그래서 자세, 크기, 자리가 늘 같다
// 열상과 조명지뢰, 대포병 레이더, K9에 드러난 적만 표시한다. 연기와 풀에 가려도 보인다
(function (G) {
const X = G.Mark = {
  any: false,
  on: m => !!m.mk9,
  hot: (sim, m) => m.state === 'ok' && !!m.side && (m.k9T ? sim.t - m.k9T < 12 : !!(m.ctr && sim.ctr && sim.t < sim.ctr.t + 14) || sim.t - (m.hotT ?? -99) < 14),
  start(sim) { X.any = false; for (const m of sim.men) if ((m.mk9 = X.hot(sim, m))) X.any = true; for (const q of X.g || []) q.n = 0; },
  init(T) {
    if (X.s) return; X.T = T; X.s = new T.Scene(); X.g = []; X.w = new WeakMap(); X.m = new T.ShaderMaterial({ side: T.DoubleSide, depthTest: false, depthWrite: false, vertexShader: 'void main(){ gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }' });
    X.q = new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { m: { value: null }, r: { value: new T.Vector2() }, w: { value: 2 } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'uniform sampler2D m; uniform vec2 r; uniform float w; varying vec2 v; void main(){ float c=texture2D(m,v).r, e=0.; for(int i=0;i<12;i++){ float a=float(i)*.5235988; e=max(e,texture2D(m,v+vec2(cos(a),sin(a))*w/r).r); } e*=1.-c; if(e<.02) discard; gl_FragColor=vec4(.91,.19,.11,e*.92); }' });
    const p = new T.Mesh(new T.PlaneGeometry(2, 2), X.q); p.frustumCulled = false; X.ps = new T.Scene(); X.ps.add(p); X.pc = new T.Camera();
  },
  put1(T, o) { X.init(T); o.frustumCulled = false; o.matrixAutoUpdate = false; X.s.add(o); return o; },
  // 새 병사 모형: 뼈대 값은 본 모형과 같은 자료를 읽는다
  men(T, g, tx, SK) { X.put1(T, new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, depthTest: false, depthWrite: false, uniforms: { bT: { value: tx } }, vertexShader: SK + 'void main(){ mat4 m=skM(); if(texelFetch(bT,ivec2(106,int(aR+.5)),0).w<.5){ gl_Position=vec4(2.,2.,2.,1.); return; } gl_Position=projectionMatrix*viewMatrix*m*vec4(position,1.); }', fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }' }))); },
  // 낮은 화질의 몸
  body(T, g, tx, n, SKH) { const o = X.put1(T, new T.InstancedMesh(g, new T.ShaderMaterial({ side: T.DoubleSide, depthTest: false, depthWrite: false, uniforms: { bT: { value: tx } }, vertexShader: SKH + 'void main(){ if(texelFetch(bT,ivec2(30,gl_InstanceID),0).y<.5){ gl_Position=vec4(2.,2.,2.,1.); return; } gl_Position=projectionMatrix*viewMatrix*vec4(skP(),1.); }', fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }' }), n)); const id = new T.Matrix4(); for (let i = 0; i < n; i++) o.setMatrixAt(i, id); return o; },
  // 총과 장비
  gear(T, I, mt) { X.init(T); let o = X.w.get(I); if (!o) { o = X.put1(T, new T.InstancedMesh(I.geometry, X.m, I.instanceMatrix.count)); o.instanceMatrix.setUsage(T.DynamicDrawUsage); o.n = 0; X.w.set(I, o); X.g.push(o); } if (o.n < o.instanceMatrix.count) o.setMatrixAt(o.n++, mt); },
  draw(ren, cam) {
    if (!X.any || !X.s) return; const T = X.T, z = ren.getDrawingBufferSize(X.q.uniforms.r.value); if (!X.rt || X.rt.width !== z.x || X.rt.height !== z.y) { X.rt?.dispose(); X.rt = new T.WebGLRenderTarget(z.x, z.y, { depthBuffer: false, samples: G.lite ? 0 : 4 }); }
    for (const o of X.g) { o.count = o.n; o.visible = o.n > 0; o.instanceMatrix.needsUpdate = true; }
    const c = ren.getClearColor(new T.Color()), al = ren.getClearAlpha(), au = ren.autoClear; ren.setClearColor(0, 0); ren.setRenderTarget(X.rt); ren.clear(); ren.render(X.s, cam); ren.setRenderTarget(null); ren.setClearColor(c, al);
    X.q.uniforms.m.value = X.rt.texture; X.q.uniforms.w.value = Math.max(1, 1.7 * ren.getPixelRatio()); ren.autoClear = false; ren.render(X.ps, X.pc); ren.autoClear = au;
  },
};
})(window);