// 장비 모형 묶음(model/gear/*.bin)을 풀어 three 도형으로 바꾼다. 한 재질로 모두 그린다
(function (G) {
const file = {}, Gear = G.Gear = { m: {}, url: G.gearUrl || 'model/gear/' };
const S2L = new Uint16Array(256); for (let i = 0; i < 256; i++) { const v = i / 255; S2L[i] = Math.round(65535 * (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); }
Gear.load = n => file[n] ||= (async () => {
  const r = await fetch(Gear.url + n + '.bin'); if (!r.ok) throw new Error('gear ' + n);
  const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), hl = new DataView(b).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, hl))), at = 4 + hl;
  for (const k in H.m) Gear.m[k] = { ...H.m[k], H, b, at, g: {} }; return H.m;
})();
// 모형 k 의 부분 p 를 도형으로. 처음 부를 때만 만든다
Gear.geo = (k, p = 'main') => {
  const M = Gear.m[k]; if (!M) return null; if (M.g[p]) return M.g[p]; const q = M.p[p]; if (!q) return null; const T = G.THREE, [o, n, c, pv, io, big] = q, A = M.at + o, D = (C, off, len) => new C(M.b.slice(off, off + len * C.BYTES_PER_ELEMENT));
  const P = new Float32Array(n * 3), N = new Int8Array(n * 4), K = new Uint16Array(n * 4), R = new Uint8Array(n * 4), xyz = D(Int16Array, A, n * 3), nn = D(Int8Array, A + n * 6, n * 3), cc = D(Uint8Array, A + n * 9, n * 4);
  for (let a = 0; a < 3; a++) { let v = 0; for (let i = 0; i < n; i++) { v = v + xyz[a * n + i] << 16 >> 16; P[i * 3 + a] = v * M.s; N[i * 4 + a] = nn[a * n + i]; K[i * 4 + a] = S2L[cc[a * n + i]]; } }
  for (let i = 0; i < n; i++) { const id = cc[3 * n + i], m = M.H.mat[id]; R[i * 4] = m[0] * 255; R[i * 4 + 1] = m[1] * 255; R[i * 4 + 2] = id; K[i * 4 + 3] = 65535; }
  const I = n > 65535 ? new Uint32Array(c) : new Uint16Array(c), d = D(big ? Int32Array : Uint16Array, M.at + io, c); let v = 0; for (let i = 0; i < c; i++) { v = big ? v + d[i] : v + d[i] & 65535; I[i] = v; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 4, true)); g.setAttribute('color', new T.BufferAttribute(K, 4, true)); g.setAttribute('aM', new T.BufferAttribute(R, 4, true)); g.setIndex(new T.BufferAttribute(I, 1)); g.pivot = pv; g.computeBoundingSphere(); return M.g[p] = g; };
// 여러 부분을 한 도형으로 (탄창을 따로 움직이지 않을 때)
Gear.all = (k, skip = []) => { const M = Gear.m[k]; if (!M) return null; const key = '*' + skip; if (M.g[key]) return M.g[key]; const L = Object.keys(M.p).filter(p => !skip.includes(p)).map(p => Gear.geo(k, p)); return M.g[key] = Gear.merge(L); };
Gear.merge = L => { if (L.length === 1) return L[0]; const T = G.THREE, g = new T.BufferGeometry(), nv = L.reduce((a, q) => a + q.attributes.position.count, 0), ni = L.reduce((a, q) => a + q.index.count, 0); for (const a of ['position', 'normal', 'color', 'aM']) { const s = L[0].attributes[a], d = new s.array.constructor(nv * s.itemSize); let o = 0; for (const q of L) { d.set(q.attributes[a].array, o); o += q.attributes[a].array.length; } g.setAttribute(a, new T.BufferAttribute(d, s.itemSize, s.normalized)); } const I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let o = 0, b = 0; for (const q of L) { for (let i = 0; i < q.index.count; i++) I[o++] = q.index.array[i] + b; b += q.attributes.position.count; } g.setIndex(new T.BufferAttribute(I, 1)); g.computeBoundingSphere(); return g; };
let mt; // 쇠, 플라스틱, 고무, 나무가 정점마다 다른 거칠기를 갖고, 가까이서는 고운 알갱이와 손때, 손잡이 격자무늬가 보인다
Gear.mat = () => mt ||= Gear.newMat();
Gear.newMat = (o = {}) => { const T = G.THREE, m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: 1, ...o });
  m.onBeforeCompile = s => { s.vertexShader = 'attribute vec4 aM; varying vec3 vG; varying vec3 vR;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=position; vR=vec3(aM.xy,aM.z*255.);'); s.fragmentShader = `varying vec3 vG; varying vec3 vR;
float g3(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); } float gn(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(g3(i),g3(i+vec3(1,0,0)),f.x),mix(g3(i+vec3(0,1,0)),g3(i+vec3(1,1,0)),f.x),f.y),mix(mix(g3(i+vec3(0,0,1)),g3(i+vec3(1,0,1)),f.x),mix(g3(i+vec3(0,1,1)),g3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float gA=.5,gB=.5;\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
 float gd=length(vViewPosition), gk=exp(-gd*.22); gA=gn(vG*34.)*.55+gn(vG*vec3(140.,140.,50.))*.45; gB=mix(.5,gn(vG*1100.),exp(-gd*1.6)); diffuseColor.rgb*=1.+gk*((gA-.5)*.42+(gB-.5)*.22);
 if(abs(vR.z-CHK)<.5){ vec2 c=vG.zy*mat2(.72,.69,-.69,.72)*520.; vec2 q=abs(fract(c)-.5); float e=smoothstep(.36,.5,max(q.x,q.y))*exp(-gd*1.1); diffuseColor.rgb*=1.-.5*e; }
 if(abs(vR.z-WD)<1.5){ float w=gn(vG*vec3(60.,260.,9.))*.6+gn(vG*vec3(200.,900.,14.))*.4; diffuseColor.rgb*=.62+.76*mix(.5,w,gk); }
 if(abs(vR.z-CMO)<.5){ vec3 q=vG*vec3(.75,.95,.62)+vec3(3.7,1.3,5.1); q+=(vec3(gn(q*2.1),gn(q*2.1+7.),gn(q*2.1+13.))-.5)*.9; float a=gn(q*1.25),b=gn(q*1.5+21.),c=gn(q*1.1+43.),w=min(.012+gd*.0005,.035); vec3 k=vec3(1.); k=mix(k,vec3(1.62,.80,.72),smoothstep(.56-w,.56+w,a)); k=mix(k,vec3(3.6,2.45,2.7),(1.-smoothstep(.022-w*.6,.022+w*.6,abs(c-.47)))*step(.42,b)); k=mix(k,vec3(.30,.26,.42),smoothstep(.71-w,.71+w,b)); diffuseColor.rgb*=k; }`.replace('CMO', Gear.id('camo') + '.').replace('CHK', Gear.id('chk') + '.').replace('WD', (Gear.id('wood') + .5).toFixed(1))).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vR.x+(gA-.5)*.26*gk+(gB-.5)*.12,.05,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vR.y;'); }; m.customProgramCacheKey = () => 'gear1'; return m; };
Gear.id = n => { let r = -9; for (const k in Gear.m) r = Math.max(r, Gear.m[k].H.mid.indexOf(n)); return r; };
// 차량: 차체, 도는 포탑(tur)과 포(gun), 바퀴를 묶음으로. 앞이 +z, 바닥이 y 0
Gear.veh = (k, lv = '', mat = Gear.mat()) => { const T = G.THREE, g = new T.Group(), M = Gear.m[k + lv] || Gear.m[k], n = Gear.m[k + lv] ? k + lv : k, mk = p => { const m = new T.Mesh(Gear.geo(n, p), mat); m.castShadow = m.receiveShadow = true; return m; }; g.w = []; g.p = {};
  for (const p in M.p) { const m = mk(p), v = M.p[p][3]; if (v[0] || v[1] || v[2]) { const o = new T.Group(); o.position.set(...v); m.position.set(-v[0], -v[1], -v[2]); o.add(m); g.p[p] = o; } else g.p[p] = m; }
  for (const p in g.p) { const q = g.p[p]; if (p === 'gun' && g.p.tur) { const v = M.p.tur[3]; q.position.x -= v[0]; q.position.y -= v[1]; q.position.z -= v[2]; g.p.tur.add(q); } else g.add(q); }
  for (const a in M.pt) if (/^w\d/.test(a)) { const [id, d] = a.slice(1).split('_'), wn = 'wh' + (d || ''), W = Gear.m[wn + lv] ? wn + lv : wn, o = new T.Group(), m = new T.Mesh(Gear.geo(W), mat); m.castShadow = true; if (M.pt[a][0] < 0) m.rotation.y = Math.PI; o.add(m); o.position.set(...M.pt[a]); o.id9 = +id; g.w.push(o); g.add(o); } return g; };
Gear.pt = (k, n) => Gear.m[k]?.pt[n];
})(window);
