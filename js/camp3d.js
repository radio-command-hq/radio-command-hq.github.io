// 훈련장 건축물: 막사, 연병장, 관측탑, 사격장, 모의 마을. 훈련장(camp)에서만 쓴다
// 자리와 크기, 막힘과 엄폐는 map.js 그대로이고 여기서는 겉모습만 그린다
(function (G) {
const M = G.M, { clamp, mix, sm } = M, PI = Math.PI, X2 = PI / 2;
const TEX = { plas: 1.6, conc: 2.4, slab: 3, brick: 1.35, sheet: 1.15, slate: 2.2, pave: 1.6, grav: 1.5, rubb: 1.6, soil: 2, wood: 1.4, blk: 1.6 }; // 무늬 한 장이 덮는 길이(m)
const cur = { y: 0, t: 1e3, w: 0 }; // 지금 그리는 벽의 바닥 높이, 윗변 높이, 낡은 정도
const ho = (a, b) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };
class FA15 { constructor(A, n = 4096) { this.a = new A(n); this.length = 0; } need(n) { if (this.length + n > this.a.length) { const b = new this.a.constructor(Math.max(this.a.length * 2, this.length + n)); b.set(this.a); this.a = b; } return this.a; } push(...v) { const a = this.need(v.length); for (let i = 0; i < v.length; i++) a[this.length++] = v[i]; return this.length; } }
class CB extends (G.LOD?.Build || G.Build) { // 땅에서 잰 높이와 처마에서 잰 거리를 함께 담아 빗물 자국과 흙 튄 자국을 그 자리에 낸다
  constructor() { super(); for (const k of ['p', 'n', 'u', 'c', 'g']) this[k] = new FA15(Float32Array); this.i = new FA15(Uint32Array); }
  fill() { let k = this.g.length; const e = this.p.length, p = this.p.a, g = this.g.need(e - k); for (; k < e; k += 3) { const y = p[k + 1]; g[k] = 1 + Math.max(0, y - cur.y); g[k + 1] = Math.max(0, cur.t - y); g[k + 2] = cur.w; } this.g.length = e; }
  quad(...a) { super.quad(...a); this.fill(); } tri(...a) { super.tri(...a); this.fill(); } geo(...a) { super.geo(...a); this.fill(); }
  done() { const g = super.done(); g.setAttribute('aG', new THREE.BufferAttribute(this.g.a.slice(0, this.g.length), 3)); return g; }
}
const C = G.CAMP = { cur, CB, TEX, ho };
// ---------- 재질 ----------
C.mats = function (mats, T, N) {
  const L = new T.TextureLoader(), t = (k, c) => { const x = G.LOD ? G.LOD.img(k, c) : L.load(`img/camp/${k}.webp`); x.wrapS = x.wrapT = T.RepeatWrapping; x.anisotropy = 8; if (c) x.colorSpace = T.SRGBColorSpace; return x; };
  const weather = kind => s => {
    s.uniforms.tNz = { value: N };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aG; varying vec3 vG,vNo,vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=aG; vNo=normal; vWp=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tNz; varying vec3 vG,vNo,vWp;').replace('#include <color_fragment>', `#include <color_fragment>
      { float up=smoothstep(.55,.85,abs(vNo.y)), wl=1.-up; vec2 cu=mix(vec2(vWp.x*-vNo.z+vWp.z*vNo.x,vWp.y),vWp.xz,step(.7,abs(vNo.y)));
        vec4 k1=texture2D(tNz,cu*.045);
        #ifdef LOW
        vec4 k2=k1.gbar, k3=k1.barg; // 가장 낮은 화질: 얼룩 무늬를 한 번만 읽는다
        #else
        vec4 k2=texture2D(tNz,cu*vec2(.9,.045)+.37), k3=texture2D(tNz,cu*.31+.11);
        #endif
        float wr=vG.z, on=step(.5,vG.x), h=vG.x-1.;
        diffuseColor.rgb*=.8+.4*mix(k1.g,k3.b,.4);
        #ifdef CAMO
        float ca=texture2D(tNz,cu*.05+.13).b*.6+texture2D(tNz,cu*.11+.4).b*.4, cb=texture2D(tNz,cu*.06+.71).b*.6+texture2D(tNz,cu*.13+.2).b*.4; diffuseColor.rgb*=mix(mix(vec3(1.),vec3(.5,.62,.5),smoothstep(.5,.515,ca)),vec3(.62,.47,.36),smoothstep(.56,.575,cb));
        #endif
        #ifdef PAINT
        float pn=k3.b*.42+k1.a*.36+k2.b*.22+(k3.a-.5)*.3, pt=.76-wr*.135+.06*smoothstep(.2,1.5,h)-.05*exp(-vG.y*1.6), pl=smoothstep(.0,.03,pn-pt), pe=smoothstep(-.04,.0,pn-pt)*(1.-pl);
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.45+vec3(.13,.12,.105)*(.6+.8*k3.a),pl*on); diffuseColor.rgb*=1.-.4*pe*on;
        #endif
        #ifdef RUST
        float rs=smoothstep(.6,.82,k3.b*.34+k2.a*.42+k1.g*.3+wr*.1); diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.085,.04,.022),vec3(.17,.085,.045),k3.a),rs*.7);
        #endif
        float st=smoothstep(.5,.78,k2.a*.7+k2.b*.3)*exp(-vG.y*.75)*wl*on; diffuseColor.rgb*=1.-(.32+.3*wr)*st;
        float sp=smoothstep(.62,.0,h+(k3.a-.5)*.55+(k2.b-.5)*.3)*wl*on; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.55,.45,.33)+vec3(.045,.03,.016),sp*.72);
        float ms=smoothstep(.2,.0,h+(k3.b-.5)*.4)*wl*on*smoothstep(.45,.6,k1.b); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.06,.022),ms*.55);
        diffuseColor.rgb*=1.-up*.26*smoothstep(.45,.75,k1.b*.6+k3.g*.4); }`);
  };
  const add = (k, id, o = {}, def, kind = 'w') => { const m = mats[k] = new T.MeshStandardMaterial({ roughness: .92, vertexColors: true, ...(id ? { map: t(id + '_d', 1), normalMap: t(id + '_n') } : {}), ...o }); if (def) m.defines = { ...m.defines, ...def }; m.userData.pre = weather(kind); m.customProgramCacheKey = () => 'campw' + kind; return m; }; // 셈이 같은 재질은 그래픽 프로그램을 함께 쓴다(칠, 녹 같은 차이는 defines가 가른다)
  add('cPlas', 'plas', { roughness: .88 }, { PAINT: 1 }); add('cConc', 'conc', {}); add('cSlab', 'slab', { roughness: .95 }); add('cBrick', 'brick', {}); add('cSheet', 'sheet', { roughness: .62, metalness: .12 }, { RUST: 1 }); add('cSlate', 'slate', { roughness: .97 });
  add('cPave', 'pave', {}); add('cGrav', 'grav', {}); add('cRubb', 'rubb', {}); add('cSoil', 'soil', {}); add('cWood', 'wood', { color: new T.Color(2.3, 2.15, 1.95) }); add('cCamo', 'plas', { roughness: .9 }, { PAINT: 1, CAMO: 1 }); add('cPlain', '', { roughness: .72 }); add('cMetal', '', { roughness: .5, metalness: .35 }, { RUST: 1 });
  add('cBlk', 'conc', { normalMap: null, map: G.ctex(G.cvs(512, 512, g => { const r = M.rng(15); g.fillStyle = '#8f8b82'; g.fillRect(0, 0, 512, 512); for (let y = 0, k = 0; y < 512; y += 64, k++) for (let x = -64; x < 512; x += 128) { const v = 158 + r() * 34; g.fillStyle = `rgb(${v},${v * .98},${v * .93})`; g.fillRect(x + (k % 2) * 64 + 2, y + 2, 124, 60); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${r() < .5 ? '60,56,50' : '215,210,200'},${r() * .22})`; g.fillRect(x + (k % 2) * 64 + r() * 122, y + r() * 58, 2 + r() * 3, 2 + r() * 3); } } })) });
  add('cCanv', '', { side: T.DoubleSide, roughness: .96, map: G.ctex(G.cvs(256, 256, g => { const r = M.rng(5); g.fillStyle = '#d8d8d0'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 9000; i++) { const v = 150 + r() * 100; g.fillStyle = `rgba(${v},${v},${v * .95},.35)`; g.fillRect(r() * 256, r() * 256, r() < .5 ? 5 : 1.4, r() < .5 ? 1.4 : 5); } g.fillStyle = 'rgba(40,40,30,.35)'; g.fillRect(0, 0, 256, 3); g.fillRect(0, 0, 3, 256); })) });
  for (const [k, w, h, f] of [['cMesh', 64, 64, g => { g.lineWidth = 4; for (const s of [-1, 1]) for (let i = -1; i < 3; i++) { g.beginPath(); g.moveTo(i * 64, s < 0 ? 0 : 64); g.lineTo(i * 64 + 64, s < 0 ? 64 : 0); g.stroke(); } }], ['cCoil', 256, 256, g => { g.lineWidth = 5; for (let i = -1; i < 4; i++) { g.beginPath(); g.ellipse(i * 85 + 42, 128, 78, 120, 0, 0, 7); g.stroke(); } }]]) { const c = G.ctex(G.cvs(w, h, g => { g.strokeStyle = '#aeb2b0'; f(g); })); mats[k] = new T.MeshStandardMaterial({ map: c, alphaTest: .28, side: T.DoubleSide, vertexColors: true, roughness: .6, metalness: .2 }); mats[k].customProgramCacheKey = () => 'camp' + k; }  mats.cDeco = new T.MeshStandardMaterial({ map: C.deco(T), vertexColors: true, roughness: .9, alphaTest: .4, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); mats.cDeco.customProgramCacheKey = () => 'campdeco';
  C.more?.(mats, T, add);
  // 훈련장 밖에서는 예전 손그림 무늬도 사진 무늬로 바꾼다: 구조물, 탑, 다리, 컨테이너가 함께 좋아진다
  if (!M.isC) { const c = (r, g, b) => new T.Color(r, g, b); add('brick', 'brick', { color: c(1.5, 1.32, 1.2) }); add('block', 'conc', {}); add('plaster', 'plas', {}, { PAINT: 1 }); add('wood', 'wood', { color: c(4.2, 3.7, 3.1) }); const rk = mats.rock9 = G.NAT.rock(new T.MeshStandardMaterial({ roughness: .95, vertexColors: true })); rk.userData.pre = rk.onBeforeCompile; rk.customProgramCacheKey = () => 'camprock9'; add('tile', '', { map: mats.cTile.map, roughness: .55 }); for (const k of ['roof', 'roof9']) add(k, 'sheet', { roughness: .62, metalness: .12 }, { RUST: 1 }); add('plain', '', { roughness: .74 }); if (mats.apt) add('apt', '', { map: mats.apt.map, roughness: .6 }); }
  const gl = mats.cGlass = new T.MeshStandardMaterial({ color: 0x0b1013, roughness: .12, metalness: .1, vertexColors: true }); gl.customProgramCacheKey = () => 'campgl'; gl.userData.pre = s => { // 유리: 하늘과 산 그림자가 비친 것처럼 보인다
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vNo,vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvNo=normal; vWp=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vNo,vWp;').replace('#include <opaque_fragment>', `{ vec3 v=normalize(vWp-cameraPosition), n=normalize(vNo+vec3(sin(vWp.x*3.1+vWp.y*2.),sin(vWp.z*2.7),cos(vWp.x*2.3+vWp.z*3.))*.012), r=reflect(v,n); float f=.1+.75*pow(1.-abs(dot(v,n)),3.); vec3 sky=mix(vec3(.5,.55,.56),vec3(.16,.27,.42),clamp(r.y*1.8,0.,1.)); sky=mix(${M.isC || M.dark ? 'vec3(.045,.055,.035)' : 'mix(vec3(.05,.058,.045),vec3(.15,.16,.15),smoothstep(-.05,-.5,r.y)*.9+.1)'},sky,smoothstep(.02,.09,r.y+sin(r.x*9.+r.z*7.)*.03)); outgoingLight=outgoingLight*.7+sky*f; }\n#include <opaque_fragment>`); }; if (!M.isC) mats.glass = gl;
};
// ---------- 원래 그림은 버리고 셈만 남기기 ----------
// 원래 코드를 그대로 돌리되 그림은 버린다. 난수 순서와 막힘 값이 바뀌지 않아 다른 자리의 소품과 병사 길이 그대로다
const MUTE = new (class extends G.Build { quad() { } tri() { } box() { } geo() { } })(); // 쓰지 않을 옛 건물은 모으지 않고 버린다
let mq = 0; C.later = []; C.muted = () => mq > 0;
C.mute = BD => { const o = { ...BD }; mq++; for (const k in BD) if (BD[k] instanceof G.Build) BD[k] = MUTE; return L => { for (const k in o) BD[k] = o[k]; for (const q of L || []) q.gx = []; if (!--mq) for (const f of C.later.splice(0)) f(); }; };
C.bd = BD => { for (const k in BD) if (/^c[A-Z]/.test(k) || !M.isC && /^(brick|block|plaster|wood|roof|roof9|plain|apt)$/.test(k)) BD[k] = new CB(); };
// ---------- 도구 ----------
C.kit = function ({ BD, K, mat4, V, T, gy, scene }) {
  const u = {}, one = new T.Matrix4(), tr = (x, y, z) => new T.Matrix4().makeTranslation(x, y, z);
  Object.assign(u, { BD, K, mat4, V, T, gy, scene, tr });
  const S = k => 1 / (TEX[({ cPlas: 'plas', cCamo: 'plas', cConc: 'conc', cSlab: 'slab', cBrick: 'brick', cSheet: 'sheet', cSlate: 'slate', cPave: 'pave', cGrav: 'grav', cRubb: 'rubb', cSoil: 'soil', cWood: 'wood', cBlk: 'blk', cTile: 'tile', cGiwa: 'giwa' })[k]] || 1);
  u.box = (k, m, w, h, d, c, uo = 0, vo = 0) => BD[k].box(m, w, h, d, c, S(k), uo * S(k), vo * S(k));
  // 모서리가 깨진 덩어리
  u.chunk = (k, m, w, h, d, c, q) => { const J = i => .72 + ho(q, i + 30) * .5, v = [0, 1, 2, 3, 4, 5, 6, 7].map(i => V((i & 1 ? .5 : -.5) * w * J(i), (i & 2 ? .5 : -.5) * h * J(i + 8), (i & 4 ? .5 : -.5) * d * J(i + 16)).applyMatrix4(m)), s = S(k), o = ho(q, 9) * 5; for (const [a, b, e, f, x, y] of [[4, 5, 7, 6, w, h], [1, 0, 2, 3, w, h], [5, 1, 3, 7, d, h], [0, 4, 6, 2, d, h], [6, 7, 3, 2, w, d], [0, 1, 5, 4, w, d]]) BD[k].quad(v[a], v[b], v[e], v[f], c, [o, o, o + x * s, o, o + x * s, o + y * s, o, o + y * s]); };
  const CY = new Map(); u.cyl = (k, m, a, b, h, n, c) => { const q = a + ',' + b + ',' + h + ',' + n; let g = CY.get(q); g || CY.set(q, g = new T.CylinderGeometry(a, b, h, n)); BD[k].geo(g, m, c); };
  u.tube = (k, a, b, r, c, n = 6) => { const d = V().subVectors(b, a), l = d.length(); BD[k].geo(new T.CylinderGeometry(r, r, l, n, 1, !!G.LOD && r < .035), new T.Matrix4().compose(V().addVectors(a, b).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1)), c); };
  u.bar = (k, a, b, w, c, t = w) => { const d = V().subVectors(b, a), l = d.length(); u.box(k, new T.Matrix4().compose(V().addVectors(a, b).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1)), w, l, t, c); };
  // 평면 조각: 무늬 크기를 미터로 맞춘다
  u.quad = (k, a, b, c, d, col, w, h, uo = 0, vo = 0) => { const s = S(k), x = uo * s, y = vo * s; BD[k].quad(a, b, c, d, col, [x, y, x + w * s, y, x + w * s, y + h * s, x, y + h * s]); };
  // 글씨판과 벽 글씨
  u.paint = (t, m, w, h, o = {}) => { const W = Math.min(1024, Math.round(256 * Math.max(1, w / h))), H = Math.round(W * h / w), k18 = window.old18 ? Math.random() : JSON.stringify([t, w, h, o.bg, o.fg, o.edge, o.wt, o.sz]), tx = (u.pt18 ||= {})[k18] ||= G.ctex(G.cvs(W, H, (g) => { const r = M.rng(t.length * 7 + (w * 10 | 0)); if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, W, H); if (o.edge) { g.strokeStyle = o.edge; g.lineWidth = H * .045; g.strokeRect(H * .06, H * .06, W - H * .12, H - H * .12); } } g.fillStyle = o.fg || '#1c2a22'; g.textAlign = 'center'; g.textBaseline = 'middle'; const ls = t.split('\n'); ls.forEach((s, i) => { g.font = `${o.wt || 800} ${H * (o.sz || .62) / ls.length}px "Malgun Gothic","Noto Sans KR",sans-serif`; g.fillText(s, W / 2, H * (i + .5) / ls.length + H * .03, W * .9); }); g.globalCompositeOperation = o.bg ? 'source-over' : 'destination-out'; for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(52,42,30,${r() * (o.bg ? .13 : .5)})`; const x = r() * W, y = r() * H; r() < .5 ? g.fillRect(x, y, 1 + r() * 3, 4 + r() * H * .3) : g.fillRect(x, y, 1 + r() * 7, 1 + r() * 5); } }), false); const q = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tx, roughness: .8, transparent: !o.bg, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); q.applyMatrix4(m); q.userData.own = u.own; q.receiveShadow = true; scene.add(q); (u.signs ||= []).push(q); return q; };
  u.board = (t, m, w, h, o = {}) => { u.box('cMetal', m.clone().multiply(tr(0, 0, -.025)), w + .05, h + .05, .04, o.rim || K(.42, .43, .42)); return u.paint(t, m, w, h, o); };
  // 땅에 붙는 얇은 무늬
  const DM = {}; u.decal = (key, map, pts, o = {}) => { const m = DM[key] ||= new T.MeshStandardMaterial({ map, transparent: true, vertexColors: true, depthWrite: false, roughness: .97, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(pts.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(pts.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(pts.c, 4)); g.setIndex(pts.i); const q = new T.Mesh(g, m); q.receiveShadow = true; q.renderOrder = o.order || 1; scene.add(q); return q; };
  u.patch = (P, cx, cz, w, d, rot, step, col, A, uv) => { const c = Math.cos(rot), s = Math.sin(rot), nx = Math.max(1, Math.round(w / step)), nz = Math.max(1, Math.round(d / step)), k0 = P.p.length / 3; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const a = (i / nx - .5) * w, b = (j / nz - .5) * d, x = cx + a * c + b * s, z = cz - a * s + b * c, e = .4, y = gy(x, z); P.p.push(x, y + .025, z); const dx = gy(x + e, z) - gy(x - e, z), dz = gy(x, z + e) - gy(x, z - e), l = Math.hypot(dx, 2 * e, dz); P.n.push(-dx / l, 2 * e / l, -dz / l); P.u.push(...(uv ? uv(a, b, x, z, i / nx, j / nz) : [x, z])); P.c.push(col.r, col.g, col.b, clamp(A(a, b, x, z), 0, 1)); } for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = k0 + j * (nx + 1) + i, b = a + 1, e = a + nx + 1, f = e + 1; if (!(P.c[a * 4 + 3] + P.c[b * 4 + 3] + P.c[e * 4 + 3] + P.c[f * 4 + 3])) continue; P.i.push(a, e, b, b, e, f); } };
  u.pts = () => ({ p: [], n: [], u: [], c: [], i: [] });
  return u;
};
// ---------- 받아 온 소품 ----------
const B64 = (s, A) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new A(u.buffer); }, props = fetch('model/camp.json').then(r => r.json()).catch(() => null);
C.place = (id, scene, L, col = [1.25, 1.22, 1.15]) => L.length && props?.then(J => { const o = J?.[id]; if (!o) return; const T = THREE, p = B64(o.p, Int16Array), v = B64(o.v, Int8Array), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(Float32Array.from(p, x => x / 32767 * o.s), 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(v, x => x / 127), 3)); g.setAttribute('uv', new T.BufferAttribute(B64(o.u, Float32Array), 2)); g.setIndex(new T.BufferAttribute(B64(o.i, Uint16Array), 1)); const t = (k, c) => { const x = G.LOD ? G.LOD.img(id + "_" + k, c) : new T.TextureLoader().load(`img/camp/${id}_${k}.webp`); x.flipY = false; x.wrapS = x.wrapT = T.RepeatWrapping; x.anisotropy = 4; if (c) x.colorSpace = T.SRGBColorSpace; return x; }, mt = new T.MeshStandardMaterial({ color: new T.Color(...col), map: t('d', 1), normalMap: t('n'), roughness: .75, metalness: .1 }); for (const Q of G.LOD ? G.LOD.split(L) : [L]) { const m = new T.InstancedMesh(g, mt, Q.length); Q.forEach((q, i) => m.setMatrixAt(i, q)); m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); scene.add(m); if (G.LOD) { const c = m.boundingSphere; G.LOD.add(m, /barrier/.test(id) ? 1 : 2, c.center.x, c.center.y, c.center.z, c.radius); } if (/aircon|exting|lamp|bench|box/.test(id)) hung.push({ m, L: Q }); } });
const hung = []; C.drop = cols => { const z = new THREE.Matrix4().makeScale(0, 0, 0); for (const { m, L } of hung) L.forEach((q, i) => { const e = q.elements, x = e[12], w = e[14]; if (cols.some(c => { if (!c.w || !c.d) return Math.hypot(c.x - x, c.z - w) < 1.1; const a = Math.cos(c.rot), b = Math.sin(c.rot), u = x - c.x, v = w - c.z; return Math.abs(u * a - v * b) < c.w / 2 + 1.2 && Math.abs(u * b + v * a) < c.d / 2 + 1.2; })) { m.setMatrixAt(i, z); m.instanceMatrix.needsUpdate = true; } }); };
})(window);