// 화성 미사일 차량과 수송선의 새 모형(model/veh12). 묶음을 푸는 일은 js/gear3d.js를 빌려 쓰고, 여기서는 위장색, 흙먼지, 녹, 물때를 입히고 가까울 때와 멀 때의 모형을 바꾼다
(function (G) {
const V = G.Veh12 = { m: null, dir: 'model/veh12/' };
// gear3d.js가 없는 버전에서도 쓸 수 있게 같은 풀기를 갖고 있다
const S2L = new Uint16Array(256); for (let i = 0; i < 256; i++) { const v = i / 255; S2L[i] = Math.round(65535 * (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); }
V.load = async n => { const r = await fetch(V.dir + n + '.bin'); if (!r.ok) throw new Error('veh12 ' + n); let b = await r.arrayBuffer(); const z = new Uint8Array(b, 0, 2); if (z[0] === 31 && z[1] === 139) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); const hl = new DataView(b).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, hl))); V.m ||= {}; for (const k in H.m) V.m[k] = { ...H.m[k], H, b, at: 4 + hl, g: {} }; return H.m; };
V.geo = (k, p = 'main') => {
  const M = V.m[k]; if (M.g[p]) return M.g[p]; const T = G.THREE, [o, n, c, pv, io, big] = M.p[p], A = M.at + o, D = (C, off, len) => new C(M.b.slice(off, off + len * C.BYTES_PER_ELEMENT)), P = new Float32Array(n * 3), N = new Int8Array(n * 4), K = new Uint16Array(n * 4), R = new Uint8Array(n * 4), xyz = D(Int16Array, A, n * 3), nn = D(Int8Array, A + n * 6, n * 3), cc = D(Uint8Array, A + n * 9, n * 4);
  for (let a = 0; a < 3; a++) { let v = 0; for (let i = 0; i < n; i++) { v = v + xyz[a * n + i] << 16 >> 16; P[i * 3 + a] = v * M.s; N[i * 4 + a] = nn[a * n + i]; K[i * 4 + a] = S2L[cc[a * n + i]]; } }
  for (let i = 0; i < n; i++) { const id = cc[3 * n + i], m = M.H.mat[id]; R[i * 4] = m[0] * 255; R[i * 4 + 1] = m[1] * 255; R[i * 4 + 2] = V.kind[M.H.mid[id]] || 0; K[i * 4 + 3] = 65535; }
  const I = n > 65535 ? new Uint32Array(c) : new Uint16Array(c), d = D(big ? Int32Array : Uint16Array, M.at + io, c); let v = 0; for (let i = 0; i < c; i++) { v = big ? v + d[i] : v + d[i] & 65535; I[i] = v; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 4, true)); g.setAttribute('color', new T.BufferAttribute(K, 4, true)); g.setAttribute('aM', new T.BufferAttribute(R, 4, true)); g.setIndex(new T.BufferAttribute(I, 1)); g.computeBoundingSphere(); return M.g[p] = g; };
// 겉면의 갈래: 1 위장 도장, 2 미사일 도장, 3 유리, 4 고무, 5 배 옆면, 6 배 밑 도장, 7 배 흰 도장, 8 갑판, 9 쇠, 10 그냥 도장
V.kind = { hw: 1, hwd: 1, msl: 2, mtip: 9, win: 3, tire: 4, rub: 4, hull: 5, boot: 6, shw: 7, deck: 8, cloth: 12, dark: 9, bare: 9, sred: 10, lifeb: 11, white: 11 };
const NS = `float h3(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); } float n3(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }\n`;
const LAND = ` float k=vR.z; vec3 dst=vec3(.215,.165,.105); float big=n3(q*1.7), mid=n3(q*7.), fin=mix(.5,n3(q*42.),nr), gr=mix(.5,n3(q*vec3(150.,150.,60.)),nr);
 if(k>.5&&k<1.5){ vec3 c=q*vec3(.62,.8,.5)+vec3(5.3,2.1,8.7); c+=(vec3(n3(c*2.3),n3(c*2.3+9.),n3(c*2.3+17.))-.5)*.8; float a=n3(c*1.35),b=n3(c*1.5+31.),w=.018+dd*.0004; vec3 t=vec3(1.); t=mix(t,vec3(2.15,1.42,1.62),smoothstep(.565-w,.565+w,a)); t=mix(t,vec3(.62,.40,.52),smoothstep(.63-w,.63+w,b)); cl*=t; }
 cl*=1.+(big-.5)*.30+(mid-.5)*.20+(fin-.5)*.20+(gr-.5)*.10;
 if(k<2.5&&k>.5){ // 긁힌 자국과 빗물 자국
  float sc=n3(vec3(q.x*3.+q.y*2.,q.y*46.,q.z*5.)), sp=smoothstep(.83,.87,sc)*smoothstep(.52,.66,mid)*nr; cl=mix(cl,vec3(.17,.155,.14),sp*.65);
  float st=n3(vec3(q.x*17.,q.y*.9,q.z*17.)); cl*=1.-.24*smoothstep(.56,.8,st)*step(abs(wn.y),.6);
  float ch=smoothstep(.79,.83,n3(q*29.))*smoothstep(.5,.62,n3(q*4.+3.))*nr; cl=mix(cl,vec3(.115,.055,.028),ch*.8); }
 if(k>2.5&&k<3.5){ cl=mix(vec3(.020,.028,.032),vec3(.11,.14,.15),smoothstep(.30,.80,n3(q*vec3(1.1,2.,1.1)))*.85)*(.8+.4*fin); rg=.07+mid*.10; }
 if(k>11.5){ float wv=n3(q*vec3(3.,6.,2.2)); cl*=vec3(.92,.98,.86)*(.78+.5*wv); float stn=smoothstep(.55,.75,n3(q*1.9+4.)); cl=mix(cl,cl*vec3(.62,.60,.55),stn*.7); float fd=smoothstep(.4,.9,wn.y); cl=mix(cl,vec3(.235,.225,.165),fd*.40*(.6+mid)); vec2 th=abs(fract(q.zy*150.)-.5); cl*=1.-nr*.12*step(.32,max(th.x,th.y)); rg=.96; }
 // 흙먼지: 아래쪽과 바퀴 뒤, 윗면에 앉는다
 float lo=1.-smoothstep(.55,1.75,q.y+(mid-.5)*.8), up=smoothstep(.55,.95,wn.y); float du=MISSILE>.5?up*.16*mid:WHEEL>.5?.34+.42*smoothstep(.35,.7,n3(q*5.)):clamp(lo*(.42+.75*big)+up*(.16+.30*mid),0.,.86); if(k>2.5&&k<3.5) du*=.42; cl=mix(cl,dst*(.72+.5*fin),du*.82); rg=mix(rg+(mid-.5)*.2+(gr-.5)*.12,.97,du); me*=1.-du;`;
const SHIP = ` float k=vR.z; float big=n3(q*.7), mid=n3(q*4.3), fin=mix(.5,n3(q*31.),nr), side=1.-smoothstep(.35,.75,abs(wn.y));
 cl*=1.+(big-.5)*.20+(mid-.5)*.12+(fin-.5)*.12;
 // 철판 이음새와 살짝 우그러진 옆면
 if(k>4.5&&k<7.5){ float s=abs(fract(q.z/1.83)-.5)*1.83, h=abs(fract((q.y+.23)/1.17)-.5)*1.17, w=.007+dd*.0007, l=max(smoothstep(w*2.,0.,abs(.915-s)),smoothstep(w*2.,0.,abs(.585-h)))*side; cl*=1.-.28*l*exp(-dd*.03); }
 // 흘러내린 녹물: 위쪽 이음과 구멍에서 시작해 아래로 옅어진다
 if(k>4.5&&k<8.5){ float s=n3(vec3(q.x*9.,q.y*.34,q.z*9.)), s2=n3(vec3(q.x*31.,q.y*.8+4.,q.z*31.)), a=smoothstep(.60,.84,s)*(.35+.9*s2)*side; a*=smoothstep(.36,.66,n3(vec3(q.x*.8,q.y*1.3,q.z*.8)+7.)); cl=mix(cl,mix(vec3(.30,.115,.035),vec3(.14,.045,.018),s2),clamp(a*(k<6.5?1.05:.80),0.,.85)); rg=mix(rg,.92,a*.8);
  float p=smoothstep(.735,.775,n3(q*5.3+2.)*.62+n3(q*21.)*.38)*smoothstep(.50,.66,n3(q*.85+5.)); cl=mix(cl,vec3(.15,.052,.022)*(.6+.9*fin),p*(k>7.5?.55:.85)); rg=mix(rg,.95,p); }
 if(k>7.5&&k<8.5){ float t=smoothstep(.42,.7,big*.6+mid*.4); cl=mix(cl,vec3(.12,.125,.11),t*.45); rg=.9; float wet=smoothstep(.58,.66,n3(q*vec3(.9,1.,.6)+11.)); rg=mix(rg,.22,wet*.6); cl*=1.-.34*wet; }
 if(k>8.5&&k<10.5){ float p=smoothstep(.60,.72,mid*.55+n3(q*19.)*.45); cl=mix(cl,vec3(.21,.080,.030),p*.62); rg=mix(rg,.93,p*.6); }
 if(k>2.5&&k<3.5){ cl=mix(vec3(.020,.028,.032),vec3(.11,.14,.15),smoothstep(.30,.80,n3(q*vec3(1.1,2.,1.1)))*.85)*(.8+.4*fin); rg=.07+mid*.10; }
 // 물때: 물 바로 위는 젖어 어둡고, 그 위로 이끼와 소금 띠
 float wl=q.y-(mid-.5)*.16; if(k>4.5&&k<7.5){ float al=smoothstep(.40,.06,wl); cl=mix(cl,vec3(.045,.060,.030)*(.7+.8*fin),al*.80); float sa=smoothstep(.62,.30,q.y)*smoothstep(.12,.34,q.y)*mid; cl=mix(cl,vec3(.36,.37,.33),sa*.34*fin*1.5); float w=smoothstep(.20,.05,wl); rg=mix(rg,.16,w); cl*=1.-.35*w; }`;
const BURN = ` cl=mix(vec3(.030,.027,.025),vec3(.125,.062,.035),smoothstep(.42,.7,mid*.6+big*.4))*(.6+.8*fin); rg=.97; me=0.;`;
const mats = {};
V.mat = (o = {}) => { const key = JSON.stringify(o); if (mats[key]) return mats[key]; const T = G.THREE, m = mats[key] = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: .75, side: o.ship ? T.DoubleSide : T.FrontSide });
  m.onBeforeCompile = s => { s.vertexShader = 'attribute vec4 aM; varying vec3 vG,vR,vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=position; vO=normal; vR=vec3(aM.xy,aM.z*255.);'); s.fragmentShader = 'varying vec3 vG,vR,vO; float rG=.8,mG=0.;\n' + NS + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
 { vec3 cl=diffuseColor.rgb, q=vG, wn=normalize(vO); float dd=length(vViewPosition), nr=exp(-dd*.05), rg=vR.x, me=vR.y;
${(o.ship ? SHIP : LAND).replace(/WHEEL/g, o.wheel ? '1.' : '0.').replace(/MISSILE/g, o.msl ? '1.' : '0.')}${o.burn ? BURN : ''}
 diffuseColor.rgb=max(cl,vec3(0.)); rG=clamp(rg,.05,1.); mG=me; }`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=rG;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mG;'); }; m.customProgramCacheKey = () => 'veh12' + key; m.envMap = G.Gear?.mat?.().envMap || null; return m; };
// 가까운 모형과 먼 모형을 함께 갖는 한 덩어리
V.mesh = (k, o) => { const T = G.THREE, g = new T.Group(), mk = n => { const m = new T.Mesh(V.geo(n), V.mat(o)); m.castShadow = m.receiveShadow = true; g.add(m); return m; }; g.hi = G.lite || G.lowGpu ? null : mk(k); g.lo = mk(k + '@1'); g.lod = d => { const n = g.hi && d < (g.near ? 46 : 40); g.near = n; if (g.hi) g.hi.visible = !!n; g.lo.visible = !n; }; g.lod(99); return g; };
// 11.11의 트럭 모형에 길 먼지와 흙탕물을 입힌 재질
const DM = {}; V.dusty = wheel => DM[+!!wheel] ||= (() => { const m = G.Gear.newMat({ envMapIntensity: .75 }), f = m.onBeforeCompile, k0 = m.customProgramCacheKey(); m.envMap = G.Gear.mat().envMap; m.onBeforeCompile = (s, r) => { f.call(m, s, r); s.vertexShader = s.vertexShader.replace('varying vec3 vR;', 'varying vec3 vR; varying vec3 vO;').replace('vG=position;', 'vG=position; vO=normal;'); s.fragmentShader = 'varying vec3 vO; float dU=0.;\n' + NS + s.fragmentShader.replace('#include <alphamap_fragment>', `{ vec3 q=vG,wn=normalize(vO); float big=n3(q*1.5+3.), mid=n3(q*6.), fin=n3(q*37.), nr=exp(-length(vViewPosition)*.05); float lo=1.-smoothstep(.45,1.55,q.y+(mid-.5)*.8), up=smoothstep(.5,.95,wn.y); dU=${wheel ? '.30+.42*smoothstep(.35,.7,n3(q*6.))' : 'clamp(lo*(.38+.7*big)+up*(.18+.34*mid)+.07,0.,.82)'}; if(vR.x<.12) dU*=.45; float st=smoothstep(.58,.8,n3(vec3(q.x*19.,q.y*1.1,q.z*19.)))*(1.-up); diffuseColor.rgb*=1.-.22*st; float ch=smoothstep(.78,.82,n3(q*27.))*smoothstep(.5,.62,n3(q*3.7+3.))*nr*step(.5,vR.x); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.052,.03),ch*.7); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.235,.185,.12)*(.7+.5*fin),dU*.8); }`).replace('float roughnessFactor=', 'float roughnessFactor=dU*.5+(1.-dU)*'); }; m.customProgramCacheKey = () => k0 + 'dust' + +!!wheel; return m; })();
V.pt = (k, n) => V.m[k].pt[n];
})(window);
