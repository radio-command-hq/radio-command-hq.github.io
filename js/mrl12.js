// 12.0: 적 방사포의 로켓이 날아와 떨어지는 모습. 카츄샤의 M-13 로켓(지름 132mm, 길이 1,415mm, 꼬리날개 네 장의 폭 300mm)을 본떴다
// mrl.js 뒤에 불러온다. 떨어지는 때와 자리, 피해는 mrl.js 그대로다
(function (G) {
const D = G.MRL, M = G.M; if (!D || !G.FX) return; const rnd = (a, b) => a + Math.random() * (b - a), hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
Object.assign(D, { lead: 2.3, vh: 74, vy: 54, gy: 9, size: 3.5, gap: 1.7 }); // 보이기 시작하는 때(떨어지기 전 초), 앞으로 가는 속도, 떨어지는 속도(m/s), 휘는 정도, 실물의 몇 배로 그리는지, 연기 간격(m)
const MX = 24, L = []; let I3 = null, sc = null;
// 뒤끝이 0, 앞이 +z
const shape = () => { const T = THREE, P = [], C = [], tri = (a, b, c, k) => { for (const q of [a, b, c]) { P.push(...q); C.push(...k); } }, od = [.17, .185, .1], dk = [.085, .092, .055], st = [.2, .19, .17], R = .066, n = 14,
  ring = [[0, .046, dk], [.05, .05, dk], [.10, R * .97, od], [.82, R * .97, od], [.825, R, dk], [.85, R, od], [1.13, R, od], [1.21, .0615, od], [1.29, .0505, od], [1.36, .034, od], [1.395, .024, st], [1.435, .019, st], [1.46, .006, st]];
  for (let i = 1; i < ring.length; i++) for (let k = 0; k < n; k++) { const [z0, r0, c] = ring[i - 1], [z1, r1, c1] = ring[i], a = k / n * 6.28318, b = (k + 1) / n * 6.28318, p = (z, r, u) => [Math.cos(u) * r, Math.sin(u) * r, z], q = i === ring.length - 1 || c1 === st ? st : c1; tri(p(z0, r0, a), p(z0, r0, b), p(z1, r1, b), q); tri(p(z0, r0, a), p(z1, r1, b), p(z1, r1, a), q); }
  for (let k = 0; k < n; k++) { const a = k / n * 6.28318, b = (k + 1) / n * 6.28318; tri([0, 0, .03], [Math.cos(b) * .046, Math.sin(b) * .046, 0], [Math.cos(a) * .046, Math.sin(a) * .046, 0], [.9, .3, .06]); }
  for (let k = 0; k < 4; k++) { const a = (k + .5) * 1.5708, c = Math.cos(a), s = Math.sin(a), w = .004, p = (r, z, q) => [c * r - s * w * q, s * r + c * w * q, z], F = [[.045, .015], [.15, .0], [.15, .17], [.064, .29]]; for (const q of [1, -1]) { const f = F.map(([r, z]) => p(r, z, q)); q > 0 ? (tri(f[0], f[2], f[1], dk), tri(f[0], f[3], f[2], dk)) : (tri(f[0], f[1], f[2], dk), tri(f[0], f[2], f[3], dk)); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.translate(0, 0, -.7); g.computeVertexNormals(); return g; };
const mesh = scene => { if (I3 && sc === scene) return I3; I3?.removeFromParent(); I3 = new THREE.InstancedMesh(shape(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55, metalness: .35 }), MX); I3.frustumCulled = false; I3.castShadow = true; I3.count = 0; I3.visible = false; sc = scene; scene.add(I3); return I3; };
// 떨어지기 q초 전의 자리
const at = (r, q, o) => { o.x = r.x + r.a * D.vh * q; o.z = r.z + r.b * D.vh * q; o.y = r.y + D.vy * q - D.gy * .5 * q * q; return o; };
const e0 = G.FX.prototype.event; G.FX.prototype.event = function (e, cam) {
  if (e.k !== 'mrin') return e0.call(this, e, cam); const d = hyp(e.from[0] - e.x, e.from[1] - e.z) || 1, t = rnd(-.05, .05), a = (e.from[0] - e.x) / d, b = (e.from[1] - e.z) / d; if (L.length < MX) L.push({ x: e.x, y: M.h(e.x, e.z), z: e.z, a: a + b * t, b: b - a * t, hit: e.hit, roll: rnd(0, 6), s: 0, q: null });
};
const o = {}, p = {}, u0 = G.FX.prototype.update; G.FX.prototype.update = function (dt, cam, sim) {
  if (L.length || I3?.visible) { const m = mesh(this.scene), T = THREE, X = this.X12 ||= { m: new T.Matrix4(), q: new T.Quaternion(), r: new T.Quaternion(), z: new T.Vector3(0, 0, 1), d: new T.Vector3(), p: new T.Vector3(), s: new T.Vector3() }; let n = 0;
    for (let i = L.length; i--;) { const r = L[i], q = r.hit - sim.t; if (q <= 0 || q > D.lead + 1) { L.splice(i, 1); continue; } at(r, q, o); at(r, q - .02, p); X.d.set(p.x - o.x, p.y - o.y, p.z - o.z).normalize(); X.q.setFromUnitVectors(X.z, X.d); X.r.setFromAxisAngle(X.z, r.roll + q * 2.2); X.q.multiply(X.r); X.p.set(o.x, o.y, o.z); X.s.setScalar(D.size); m.setMatrixAt(n++, X.m.compose(X.p, X.q, X.s));
      const tl = D.size * .72, x = o.x - X.d.x * tl, y = o.y - X.d.y * tl, z = o.z - X.d.z * tl; if (dt > 0) { /* 꼬리 불꽃 */ this.add({ x, y, z, s: 1.25, g: 0, l: .05, one: 1, vr: 0, c: [7, 3.4, .9], a: 1, k: 2 }); this.add({ x: x - X.d.x * 1.3, y: y - X.d.y * 1.3, z: z - X.d.z * 1.3, s: .85, g: 0, l: .05, one: 1, vr: 0, c: [6, 2, .4], a: .8, k: 2 });
        /* 연기 꼬리: 간 거리만큼 고르게 남긴다 */ const v = hyp(D.vh, D.vy); r.q ??= q; while (r.q > q) { at(r, r.q, p); this.add({ x: p.x - X.d.x * tl, y: p.y - X.d.y * tl, z: p.z - X.d.z * tl, vx: rnd(-.4, .4), vy: rnd(-.1, .5), vz: rnd(-.4, .4), dr: .5, s: rnd(.8, 1.15), g: rnd(.8, 1.3), l: rnd(1.3, 2.1), c: [.74, .72, .68], a: .55, k: 0, in: 30 }); r.q -= D.gap / v; } } }
    m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; }
  return u0.call(this, dt, cam, sim);
};
// 소리: 보일 때부터 커지며 다가오는 바람 소리, 떨어지기 직전의 원래 소리는 제때에
if (G.Sound) { const s0 = G.Sound.prototype.event; G.Sound.prototype.event = function (e, cam, right) {
  if (e.k !== 'mrin' || !this.c) return s0.call(this, e, cam, right); setTimeout(() => { if (this.c) s0.call(this, e, cam, right); }, Math.max(0, D.lead - 1.1) * 1000); const n = this.c.currentTime; if (n < (this.mr12 || 0) || !this.b) return; this.mr12 = n + .4;
  const dx = e.x - cam.position.x, dz = e.z - cam.position.z, d = hyp(dx, dz, cam.position.y), v = Math.min(.5, 22 / (d + 14)), c = this.c, b = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), w = c.createStereoPanner?.(); b.buffer = this.b; b.loop = true; f.type = 'bandpass'; f.Q.value = 1.1; f.frequency.setValueAtTime(480, n); f.frequency.exponentialRampToValueAtTime(1500, n + D.lead); g.gain.setValueAtTime(.0001, n); g.gain.exponentialRampToValueAtTime(Math.max(.001, v), n + D.lead - .05); g.gain.exponentialRampToValueAtTime(.0001, n + D.lead + .18); b.connect(f); f.connect(g); if (w) { w.pan.value = clamp((dx * right.x + dz * right.z) / d * 1.1, -.9, .9); g.connect(w); w.connect(this.gun || this.out); } else g.connect(this.gun || this.out); b.start(n, Math.random()); b.stop(n + D.lead + .25);
}; }
})(window);
