// 가까이서 보는 인물에게 생기를 넣는다: 불규칙한 깜빡임, 먼저 움직이는 눈과 뒤따르는 고개, 호흡, 잔흔들림, 한국어 입 모양, 말뜻에 맞는 표정
// 이야기 장면이 G.Life.on(m)으로 켠 사람만 계산한다. 전투 중의 병사는 값 하나(m.lf)만 보고 지나간다
(function (G) {
if (G.Life || !G.Men3 || !G.men3x) return;
const T = THREE, P = (() => { let p = G.Men3.prototype; while (!Object.hasOwn(p, 'begin')) p = Object.getPrototypeOf(p); return p; })() /* 복장을 더한 파일들이 이어받은 맨 처음 것 */, MAX = 12, U = { value: Array.from({ length: MAX * 3 }, () => new T.Vector4()) }, ON = [];
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = x => { x = cl(x); return x * x * (3 - 2 * x); }, lag = (a, b, dt, tau) => a + (b - a) * (1 - Math.exp(-dt / tau)), ga = (x, s) => Math.exp(-x * x / (s * s));
// ---------- 얼굴 모양: 눈동자를 돌리고, 눈썹과 입술과 아래 눈꺼풀을 움직인다 ----------
const VS = `uniform vec4 uL[${MAX * 3}]; varying vec4 vF; varying vec3 vE;
bool isEye(){ return uv.y<.128&&position.y>1.58; }
mat3 eyeR(vec4 a){ float s=sin(a.x),c=cos(a.x),u=sin(a.y),w=cos(a.y); return mat3(c,0.,-s, 0.,1.,0., s,0.,c)*mat3(1.,0.,0., 0.,w,u, 0.,-u,w); }
int slot(){ return int(texelFetch(bT,ivec2(106,int(aR+.5)),0).z+.5); }
vec3 lifeN(vec3 n){ int k=slot(); return k>0&&isEye()?eyeR(uL[(k-1)*3])*n:n; }
vec3 life(vec3 p){ vF=vec4(0.); vE=position; int k=slot(); if(k<1) return p; vec4 A=uL[k*3-3],B=uL[k*3-2],C=uL[k*3-1]; vF=vec4(B.x,B.y,B.z,1.);
 if(isEye()){ vec3 c=vec3(sign(position.x)*.0308,1.6058,.0895),q=eyeR(A)*(position-c)-(position-c); vE=position+q; return p+q-vec3(0.,0.,.0042*A.w); } /* 눈을 감을 때는 눈알을 조금 물려 눈꺼풀을 뚫지 않게 한다 */
 vec3 o=position; float h=o.y-1.606,ax=abs(o.x),sg=sign(o.x),fr=smoothstep(.02,.07,o.z);
 float bw=exp(-pow((h-.024)/.013,2.))*fr, inn=exp(-pow((ax-.014)/.013,2.)), mid=exp(-pow((ax-.032)/.014,2.));
 p.y+=bw*(.0052*B.y*inn+.0050*B.z*(mid+.35*inn)-.0042*B.x*(inn+.35*mid)); p.x-=sg*bw*.0030*B.x*inn; p.z+=bw*.0014*B.x*inn;
 float fh=exp(-pow((h-.045)/.014,2.))*fr; p.y+=fh*.0022*(B.y+B.z)*exp(-pow(ax/.035,2.));
 p.y+=.0030*A.z*exp(-pow((h+.0115)/.0055,2.))*exp(-pow((ax-.031)/.016,2.))*fr;
 float my=h+.068, lip=exp(-pow(my/.0145,2.))*fr, lx=exp(-pow(ax/.030,2.)), co=exp(-pow((ax-.024)/.010,2.));
 p.x*=1.+lip*lx*(-.30*C.x+.13*C.y); p.z+=lip*exp(-pow(ax/.020,2.))*(.0060*C.x-.0016*C.y-.0012*C.z);
 float up=smoothstep(-.001,.004,my), dn=1.-up; p.y+=lip*exp(-pow(ax/.017,2.))*(C.x*(up*-.0010+dn*.0010)+C.w*up*.0022-C.w*dn*.0010-C.z*up*.0009+C.z*dn*.0011);
 p.y+=lip*co*(.0020*C.y-.0030*B.w); p.y+=.0016*C.y*exp(-pow((h+.036)/.014,2.))*exp(-pow((ax-.038)/.014,2.))*fr;
 return p; }
`;
const patch = m => { const f0 = m.userData.f21 ??= m.onBeforeCompile, k0 = m.userData.k21 ??= m.customProgramCacheKey(); m.onBeforeCompile = (s, r) => { f0(s, r); s.uniforms.uL = U; const a = 'vec3 transformed=(sm*vec4(', i = s.vertexShader.indexOf(a), e = s.vertexShader.indexOf(',1.)).xyz;', i); if (i < 0 || e < 0) { console.warn('life21: 얼굴 재질이 바뀜'); return; }
  let v = s.vertexShader; v = v.slice(0, i) + a + 'life(' + v.slice(i + a.length, e) + ')' + v.slice(e); v = v.replace('normalize(normal+hdD(1))', 'lifeN(normalize(normal+hdD(1)))').replace('varying vec3 vR;\n', 'varying vec3 vR;\n' + VS); s.vertexShader = v;
  s.fragmentShader = 'varying vec4 vF; varying vec3 vE;\n' + s.fragmentShader.replace('#include <roughnessmap_fragment>', `if(vF.w>.5){ float x=abs(vR.x),y=vR.y-1.606; if(sk<.5&&vR.y>1.58){ float lx=(x-.031)/.0165, top=.0085*(1.-lx*lx); diffuseColor.rgb*=mix(.55,1.,smoothstep(.0,.0062,top-(vE.y-1.606)+.0012)); diffuseColor.rgb*=1.12; }
   else if(sk>.5&&vR.z>.05){ float g=vF.x*exp(-pow((x-.0065-.1*max(0.,y-.02))/.0016,2.))*exp(-pow((y-.021)/.010,2.)), w=(vF.y+vF.z)*.5*(exp(-pow((y-.043-.12*x)/.0016,2.))+.8*exp(-pow((y-.053-.10*x)/.0016,2.)))*(1.-smoothstep(.018,.036,x)); diffuseColor.rgb*=1.-.34*clamp(g,0.,1.)-.20*clamp(w,0.,1.); } }
  #include <roughnessmap_fragment>`).replace('#include <normal_fragment_maps>', `if(vF.w>.5&&sk<.5&&vR.y>1.58) roughnessFactor=.10;\n#include <normal_fragment_maps>`); }; m.customProgramCacheKey = () => k0 + 'L' + (G.L21V || ''); m.needsUpdate = true; };
const ready = o => { for (const k in o.K) { const K = o.K[k]; if (K && K.L21 !== L) { K.L21 = L; for (const n of G.men3x.FN) if (K.mats[n]) patch(K.mats[n]); } } };
// ---------- 작은 계산 도구 ----------
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const grad = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; }, perlin = x => { const i = Math.floor(x), f = x - i, u = f * f * f * (f * (f * 6 - 15) + 10); return (grad(i) * f * (1 - u) + grad(i + 1) * (f - 1) * u) * 2; }, wob = (x, s) => perlin(x + s) + .45 * perlin(x * 2.3 + s * 1.7);
// ---------- 한국어 입 모양: 글자의 모음과 입술소리를 목소리의 빈틈에 맞춰 늘어놓는다 ----------
const OPEN = [1, .7, 1, .7, .7, .55, .7, .55, .5, .85, .6, .5, .5, .3, .6, .5, .32, .3, .26, .28, .28], ROUND = { 4: .12, 8: .85, 9: .45, 10: .45, 11: .55, 12: .85, 13: 1, 14: .6, 15: .55, 16: .7, 17: 1 }, WIDE = { 0: .1, 1: .5, 2: .15, 3: .5, 5: .5, 7: .5, 18: .4, 19: .6, 20: .75 };
const align = (text, env, dur) => {
  const ph = text.split(/(?<=[.,!?])\s*/).filter(Boolean).map(s => ({ s, y: [...s].map(c => c.charCodeAt(0) - 0xAC00).filter(c => c >= 0 && c < 11172) })).filter(p => p.y.length), N = 100, n = Math.max(1, dur * N | 0), E = Array.from({ length: n }, (_, i) => env(i / N)), on = E.map(v => v > .10);
  const a = Math.max(0, on.indexOf(true)), b = Math.max(a + 1, on.lastIndexOf(true)), gap = []; for (let i = a; i < b; i++) if (!on[i]) { let j = i; while (!on[j]) j++; if (j - i > 5) gap.push([i, j]); i = j; }
  const tot = ph.reduce((q, p) => q + p.y.length + .6, 0); let c = 0, lo = a; const Y = []; ph.forEach((p, k) => { c += p.y.length + .6; let hi = b, nx = b; if (k < ph.length - 1) { const ex = a + (b - a) * c / tot, g = gap.filter(g => g[0] > lo + p.y.length * 5).sort((x, y) => (y[1] - y[0] - Math.abs((y[0] + y[1]) / 2 - ex) * .35) - (x[1] - x[0] - Math.abs((x[0] + x[1]) / 2 - ex) * .35))[0]; if (g) { hi = g[0]; nx = g[1]; } else hi = nx = Math.min(b, Math.round(ex)); } p.a = lo / N; p.b = hi / N;
    const w = p.y.map((_, i) => i === p.y.length - 1 ? 1.45 : 1), W = w.reduce((x, y) => x + y, 0), V = []; for (let i = lo; i < hi; i++) if (on[i]) V.push(i); if (!V.length) V.push(lo, hi); let u = 0; const st = w.map(q => { const v = V[Math.min(V.length - 1, u / W * V.length | 0)]; u += q; return v; }).map((v, i) => { if (!i) return v; let m = v; for (let j = v - 4; j <= v + 4; j++) if ((E[j] ?? 9) < (E[m] ?? 9)) m = j; return m; });
    p.y.forEach((q, i) => { const s = st[i], e = st[i + 1] ?? hi, ch = q / 588 | 0, j = (q % 588) / 28 | 0, f = q % 28; let pk = 0; for (let z = s; z < e; z++) pk = Math.max(pk, E[z] || 0); Y.push({ s: s / N, d: Math.max(.05, (e - s) / N), o: OPEN[j], r: ROUND[j] || 0, w: WIDE[j] || 0, m0: [6, 7, 8, 17].includes(ch), m1: [16, 17, 18, 26].includes(f), pk, p: k }); }); lo = nx; });
  for (const [k, p] of ph.entries()) { const L = Y.filter(y => y.p === k), t = L.slice(0, Math.max(1, L.length - 1)).sort((x, y) => y.pk - x.pk)[0]; p.hit = t.s; } return { Y, ph };
};
const mouth = (S, t, rms) => { t += .035; let o = 0, r = 0, w = 0, W = 1e-4, shut = 0; for (const y of S.Y) { if (y.s > t + .3 || y.s + y.d < t - .3) continue; const k = ga(t - y.s - y.d * .55, Math.max(.055, y.d * .62)); o += y.o * k; r += y.r * k; w += y.w * k; W += k; if (y.m0) shut = Math.max(shut, ga(t - y.s, .042)); if (y.m1) shut = Math.max(shut, ga(t - y.s - y.d * .92, .042)); } const live = cl(W * 1.6); return { o: o / W * (.22 + .78 * rms) * (1 - shut) * live, r: r / W * live, w: w / W * live * (1 - shut * .5), shut: shut * live }; };
// 말뜻에 맞는 표정. f 미간, i 안쪽 눈썹(걱정), u 눈썹 올림, q 눈에 힘, d 입꼬리 내림
const MOOD = [[/명심|반드시|절대|잊지/, { f: .75, q: .5, d: .05, hold: 1 }], [/죽|쓰러|전사|잃|후송/, { f: .45, i: .55, q: .2, d: .16 }], [/고생|수고|잘했|다행/, { i: .35, u: .15, smile: .3 }], [/\?$/, { u: .6 }], [/출발|공격|개시|전진/, { f: .4, q: .35 }]], CALM = { f: .16, i: 0, u: 0, q: .1, d: 0 }, mood = s => MOOD.find(m => m[0].test(s))?.[1] || CALM;
// ---------- 한 사람의 상태 ----------
const LID = { 대대장: [.90, .15], 중대장: [.72, 0] }; // 눈이 큰 얼굴: 다 감는 데 드는 값, 평소에 내려와 있는 값(놀란 눈처럼 보이지 않게)
const L = G.Life = { U,
  on(m, o = {}) { if (m.lf) return m.lf; if (G.lite || G.oldMen) return null; let n = 1; while (ON.some(q => q.lf?.n === n)) n++; if (n > MAX) return null; const R = rng((o.sd || m.sd || 7) * 7919 | 0); ON.push(m); return m.lf = { n, R, s: R() * 50, t: null, turn: o.turn ?? .8, a: o.sway ?? .2, D: new T.Matrix4(), lid: LID[m.name]?.[0] ?? .85, rest: LID[m.name]?.[1] ?? 0, gz: null, g: [0, 0], ga: [0, 0], h: [0, 0], hv: [0, 0], hd: [], e: [0, 0], jit: [0, 0], jt: 0, bk: 1 + R() * 2, b0: -9, br: R() * 6, x: { f: .1, i: 0, u: 0, q: .1, d: 0, smile: 0 }, sp: null, M: { o: 0, r: 0, w: 0, s: 0 }, beat: 0, bv: 0, y: 0 }; },
  // 말하지 않을 때의 표정(속으로 하는 말). 비우면 평소 얼굴
  face(m, f) { if (m.lf) m.lf.fc = f; },
  // 이야기 장면에서는 게임 시계가 멈춰 있어 병사들이 굳는다. 장면이 도는 동안만 그림에 흐르는 시계를 넘긴다. 돌려받은 함수를 부르면 원래대로
  run() { const S = G.men9, t0 = performance.now(); if (!S) return () => { }; const f = Object.getPrototypeOf(S).update, at = new Map(); let c0 = null;
    // 화면이 바뀌거나 사람이 자리를 옮긴 순간에는 자세와 발을 미리 다 자리 잡게 한 뒤 그린다. 안 그러면 첫머리에 여럿이 함께 발을 구른다
    S.update = function (dt, t, v) { t += (performance.now() - t0) / 1000; let cut = 0; const p = G.rig?.fix?.p; if (p) { if (!c0 || Math.hypot(p[0] - c0[0], p[2] - c0[2]) > 1) cut = 1; c0 = [p[0], p[1], p[2]]; }
      for (const m of this.sim.men) { if (m.state !== 'ok') { at.delete(m); continue; } const o = at.get(m); if (!o || !m.pose || Math.hypot(o[0] - m.x, o[1] - m.z) > .6) cut = 1; if (o) { o[0] = m.x; o[1] = m.z; } else at.set(m, [m.x, m.z]); }
      if (cut) { const a0 = this.all; this.all = 1; for (let i = 0; i < 9; i++) f.call(this, .3, t, v); this.all = a0; for (const m of this.sim.men) if (m.mv) m.f20 = null; }
      return f.call(this, dt, t, v); }; return () => { delete S.update; for (const m of [...ON]) L.off(m); }; },
  off(m) { const i = ON.indexOf(m); if (i >= 0) ON.splice(i, 1); m.lf = null; },
  // 볼 곳: 자리 [x, y, z]나 다른 병사
  look(m, at, turn) { const q = m.lf; if (!q) return; q.gz = at; if (turn !== undefined) q.turn = turn; },
  // 말하기: 문장, 지금 시각을 돌려주는 함수(음수면 아직 전), 길이, 소리 크기 함수
  say(m, text, now, dur, env) { if (m.lf) m.lf.sp = { ...align(text, env, dur), now, dur, env }; }, align, mood
};
const inv = new T.Matrix4(), v = new T.Vector3(), w = new T.Vector3(), q0 = new T.Quaternion(), q1 = new T.Quaternion(), e0 = new T.Euler(), XA = new T.Vector3(1, 0, 0);
const step = (q, m, RM, CM, HM, t) => {
  const dt = q.t === null ? 0 : cl(t - q.t, 0, .1), R = q.R; q.t = t;
  // 시선: 눈은 바로, 고개는 조금 늦게
  let y = 0, p = 0; if (q.gz) { const g = q.gz; Array.isArray(g) ? w.set(...g) : w.set(g.x, (g.vy ?? 0) + 1.66, g.z); inv.copy(RM).invert(); w.applyMatrix4(inv); v.setFromMatrixPosition(HM); w.x -= v.x; w.y -= v.y + .1; w.z -= v.z + .08; y = cl(Math.atan2(w.x, w.z), -1.2, 1.2); p = cl(-Math.atan2(w.y, Math.hypot(w.x, w.z)), -.6, .7); }
  const jump = Math.hypot(y - q.g[0], p - q.g[1]); if (jump > .14 && q.t0 !== undefined && R() < .55 && t - q.b0 > .5) q.b0 = t + .02; q.t0 = t; q.g = [y, p]; q.hd.push([t, y, p]); while (q.hd.length > 1 && q.hd[1][0] <= t - .11) q.hd.shift(); const [, hy, hp] = q.hd[0];
  if (t > q.jt) { q.jt = t + .7 + R() * 1.8; q.jit = [(R() - .5) * .024, (R() - .5) * .014]; }
  if (dt === 0) { q.h = [y * q.turn, p * Math.min(.6, q.turn)]; q.e = [y, p]; }
  const T0 = .16; [[hy * q.turn, 0], [hp * Math.min(.6, q.turn), 1]].forEach(([a, i]) => { const n = Math.max(1, Math.ceil(dt / .01)), d = dt / n; for (let j = 0; j < n; j++) { q.hv[i] += ((a - q.h[i]) / (T0 * T0) - 2 * q.hv[i] / T0) * d; q.h[i] += q.hv[i] * d; } });
  q.e[0] = lag(q.e[0], y + q.jit[0], dt, .022); q.e[1] = lag(q.e[1], p + q.jit[1], dt, .022);
  // 말: 입 모양, 강세마다 작은 끄덕임과 눈썹
  const S = q.sp, u = S ? S.now(t) : -9, talk = S && u > -.45 && u < S.dur + .1, rms = talk ? S.env(u) : 0; let o = { o: 0, r: 0, w: 0, shut: 0 }, E = { f: .12, i: .06, u: 0, q: .08, d: 0, ...q.fc }, beat = 0, hold = 0;
  if (talk) { if (u >= 0) o = mouth(S, u, rms); else o.o = .16 * sm((u + .42) / .25); const k = S.ph.findIndex(z => u < z.b + .12), z = S.ph[k < 0 ? S.ph.length - 1 : k]; E = { ...CALM, ...L.mood(z.s) }; hold = E.hold || 0; for (const z of S.ph) beat = Math.max(beat, ga(u - z.hit - .09, .13)); }
  q.beat = lag(q.beat, beat, dt, .05); const c = q.M; c.o = lag(c.o, o.o, dt, o.o > c.o ? .022 : .032); c.r = lag(c.r, o.r, dt, .04); c.w = lag(c.w, o.w, dt, .04); c.s = lag(c.s, o.shut || (talk ? 0 : .35), dt, .025); for (const k in q.x) q.x[k] = lag(q.x[k], E[k] || 0, dt, .20);
  // 깜빡임: 지수분포 간격, 적어도 1초. 감는 것은 빠르고 뜨는 것은 느리다
  if (t > q.b0 + .3 && t - q.b0 >= q.bk && !(hold && t - q.b0 < q.bk + 1.5)) { q.b0 = t; q.bk = 1 + Math.min(7, -Math.log(1 - R()) * 2.4); } const b = t - q.b0, bl = b < 0 ? 0 : b < .07 ? sm(b / .07) : b < .10 ? 1 : 1 - sm((b - .10) / .17);
  // 호흡 4초, 말하기 직전에는 짧게 들이쉰다
  q.br += dt * Math.PI / 2 * (1 + .12 * perlin(t * .3 + q.s)); const inh = S && u > -.5 && u < .25 ? Math.sin(cl((u + .5) / .75) * Math.PI) : 0, br = Math.sin(q.br) * (q.tk = lag(q.tk ?? 1, talk ? .55 : 1, dt, .4)) + inh * .5, s = q.s, A = q.a; /* A: 잔흔들림의 크기. 서 있는 군인은 작게(.2), 앉아 쉬는 사람은 크게(1) */ const D0 = q.D.copy(CM).invert();
  // 몸과 고개. 서로 다른 때에 흔들린다
  inv.copy(CM).invert(); v.setFromMatrixPosition(HM).applyMatrix4(inv); const lx = wob(t * .22, s) * .0065 * A, lz = wob(t * .19, s + 40) * .0040 * A; q0.setFromEuler(e0.set(-br * .0070 + wob(t * .31, s + 9) * .006 * A + q.beat * .003, q.h[0] * .10 + wob(t * .24, s + 17) * .012 * A, wob(t * .21, s + 23) * .009 * A)); CM.multiply(inv.makeRotationFromQuaternion(q0)); CM.elements[12] += lx; CM.elements[13] += br * .0032; CM.elements[14] += lz; v.applyMatrix4(CM); q.D.premultiply(CM); /* 가슴이 움직인 만큼. 손과 손에 든 것도 같이 옮긴다 */
  const yaw = q.h[0] + wob(t * .42, s + 31) * .020 * A, pit = q.h[1] + wob(t * .47, s + 47) * .014 * A + q.beat * .014 + br * .003 + q.x.q * .02, rol = wob(t * .33, s + 61) * .020 * A - q.h[0] * .05; HM.makeRotationFromEuler(e0.set(pit, yaw, rol)); HM.setPosition(v);
  const ey = cl(q.e[0] - yaw, -.42, .42), ep = cl(q.e[1] - pit, -.26, .30); q.y = cl(bl * q.lid + Math.max(-.05, ep * .42) * (1 - bl) + (q.rest + q.x.q * .06) * (1 - bl), -.05, .9); m.talk = c.o * .95;
  const x = q.x, a = U.value, k = (q.n - 1) * 3; a[k].set(ey, ep, x.q + bl * .5, bl); a[k + 1].set(x.f + q.beat * .10 * (x.f > .3 ? 1 : 0), x.i, x.u + q.beat * (x.f > .3 ? .12 : .38), x.d); a[k + 2].set(c.r, c.w + x.smile * .5, c.s, c.o * .4);
};
const begin0 = P.begin; P.begin = function (k, m, RM, PM, CM, HM, p, eye, t, all) { const q = m.lf; if (!q) return begin0.call(this, k, m, RM, PM, CM, HM, p, eye, t, all); this.kit(m.uni ?? k); ready(this); step(q, m, RM, CM, HM, performance.now() / 1000); const r = begin0.call(this, k, m, RM, PM, CM, HM, p, eye, t, all); if (r) { const i = r.g.id, R = r.R; R[i.lid].copy(R[i.head]).multiply(q1.setFromAxisAngle(XA, q.y)); } return r; };
const end0 = P.end; P.end = function (live) { const K = this.k, o = K.n * G.men3x.W * 4 + 420, q = this.m.lf; end0.call(this, live); K.buf[o + 6] = q ? q.n : 0; };
// 무전기를 쥔 오른손: 무전기의 자리와 방향을 먼저 정하고, 손바닥이 뒷면에, 손가락이 옆면을 감싸게 한다. 자판은 말하는 사람 쪽을 본다
const bas = (y, z) => { const Y = y.normalize(), X = new T.Vector3().crossVectors(Y, z).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, X.clone().cross(Y))); }, V3 = (x, y, z) => new T.Vector3(x, y, z);
const RG = G.RG21 = { up: bas(V3(-.20, .96, .10), V3(.40, .25, -.88)), dn: bas(V3(.05, -.12, 1), V3(1, .05, 0)), pu: V3(-.075, .115, -.03), pd: V3(.015, -.085, .03), a: V3(.080, -.028, -.046), f: V3(-1, .06, .05), n: V3(.05, 0, 1), eu: V3(-.75, -1, -.15), ed: V3(-.4, -.2, -1), c: [.42, 1.75, .50, 1.85], th: [.25, .55] };
const HM9 = new T.Matrix4(), hq = new T.Quaternion(), hp9 = V3(), hs = V3(1, 1, 1), iv = new T.Matrix4(), gr = [V3(), V3(), V3(), V3(), RG.c, RG.th, V3()]; const gf = () => gr;
const arm0 = P.arm; P.arm = function (s, to, pole, free, rl) { const m = this.m, q = m.lf, at = free && s < 0 && m.at ? m.at.find(x => x[1] === 'R' && x[0].visible !== false) : null;
  if (q && free && m.mv && m.amp > .02) { const w = -s * Math.sin(m.ph || 0) * m.amp; to.z += w * .13 + .03; to.y += Math.abs(w) * .025; } /* 총 없이 걸을 때 팔을 다리와 엇갈리게 흔든다 */
  if (at) { const k = sm((to.y - .85) / .28); hq.copy(RG.dn).slerp(RG.up, k); hp9.copy(RG.pd).lerp(RG.pu, k).add(to); if (q) hp9.y += q.beat * -.012; HM9.compose(hp9, hq, hs); if (q) HM9.premultiply(q.D); at[0].matrix.multiplyMatrices(this.RM, HM9); iv.copy(HM9).invert(); gr[6].copy(RG.a); gr[1].copy(RG.f); gr[2].copy(RG.n); gr[3].copy(RG.ed).lerp(RG.eu, k).transformDirection(iv); gr[4] = RG.c; gr[5] = RG.th; const h0 = this.held; this.held = HM9; const g0 = G.grip19; G.grip19 = gf; try { return arm0.call(this, s, to, pole, false, 0); } finally { G.grip19 = g0; this.held = h0; } }
  if (q && free) to.applyMatrix4(q.D); if (q?.hand && free && s < 0) { to.y += q.beat * -.030 + perlin(q.t * .6 + q.s) * .003; to.z += q.beat * .025; to.x += perlin(q.t * .5 + q.s + 5) * .003; } return arm0.call(this, s, to, pole, free, rl); };
})(window);
