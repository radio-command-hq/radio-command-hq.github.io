// 11.30 수류탄, 유탄, 섬광탄: 날아가는 탄의 실제 모형과 하얀 연기 선, 섬광탄의 완전 제압, 특전사가 한 사람씩 지닌 C4. main.js 앞에 온다
(function (G) {
const T = THREE, M = G.M, S = G.Sim.prototype, { min, max, sin, cos, hypot, PI } = Math, mix = M.mix, clamp = M.clamp;
// ---------- 모형: 길이는 미터, 실제 크기. 긴 쪽이 +y ----------
// 국산 세열수류탄은 야구공처럼 둥근 몸통에 긴 안전손잡이, 북한군 것은 나무 자루에 쇠통을 단 막대 수류탄, 유탄은 짧고 뭉툭한 40mm 탄
const join = L => { const P = [], N = [], C = []; for (const [g0, c, m] of L) { const g = g0.index ? g0.toNonIndexed() : g0; if (m) g.applyMatrix4(m); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) C.push(...c); } const g = new T.BufferGeometry(); for (const [k, a] of [['position', P], ['normal', N], ['color', C]]) g.setAttribute(k, new T.Float32BufferAttribute(a, 3)); return g; };
const at = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1));
const cyl = (a, b, h, n = 14) => new T.CylinderGeometry(a, b, h, n), lathe = (L, n = 16) => new T.LatheGeometry(L.map(p => new T.Vector2(p[0], p[1])), n), box = (x, y, z) => new T.BoxGeometry(x, y, z);
const OD = [.15, .18, .075], STEEL = [.34, .34, .32], DARK = [.06, .062, .06], WOOD = [.42, .25, .11], YEL = [.62, .42, .05], ALU = [.5, .48, .42];
const MK = {
  nd: () => join([[new T.SphereGeometry(.0305, 18, 14).scale(1, 1.06, 1), OD], [cyl(.0309, .0309, .0045, 18), YEL, at(0, .009, 0)], [cyl(.0125, .016, .014), STEEL, at(0, .036, 0)], [cyl(.011, .011, .016), ALU, at(0, .05, 0)], [box(.014, .005, .03), STEEL, at(0, .059, .008)], [box(.013, .048, .0035), STEEL, at(0, .037, .0275, -.3)], [box(.013, .034, .0035), STEEL, at(0, .001, .0375, .22)], [new T.TorusGeometry(.0125, .0016, 6, 16), STEEL, at(.019, .05, -.006, 0, 1.2)]]),
  stick: () => join([[cyl(.0125, .0145, .2, 12), WOOD, at(0, -.07, 0)], [cyl(.0165, .0165, .016, 12), DARK, at(0, -.172, 0)], [cyl(.0265, .0265, .098, 18), [.17, .195, .13], at(0, .079, 0)], [cyl(.0275, .0275, .006, 18), DARK, at(0, .033, 0)], [cyl(.0275, .0275, .006, 18), DARK, at(0, .124, 0)], [cyl(.016, .023, .012, 14), DARK, at(0, .026, 0)]]),
  gl: () => join([[lathe([[0, -.038], [.019, -.038], [.02, -.036], [.02, .008]]), OD], [cyl(.0206, .0206, .007, 16), ALU, at(0, -.024, 0)], [cyl(.0206, .0206, .004, 16), ALU, at(0, .007, 0)], [lathe([[.0198, .008], [.0188, .02], [.0155, .031], [.009, .0385], [0, .04]]), YEL]]),
  vog: () => join([[lathe([[0, -.042], [.018, -.042], [.02, -.038], [.02, .012]]), [.2, .21, .2]], [cyl(.0206, .0206, .01, 16), STEEL, at(0, -.027, 0)], [lathe([[.0198, .012], [.0165, .03], [.011, .042], [0, .045]]), DARK]]),
  stun: () => join([[cyl(.021, .021, .1, 6), DARK], [cyl(.025, .025, .009, 6), STEEL, at(0, .052, 0)], [cyl(.025, .025, .009, 6), STEEL, at(0, -.052, 0)], [cyl(.011, .011, .022), ALU, at(0, .067, 0)], [box(.013, .085, .0035), STEEL, at(0, .033, .029, -.06)], ...[-.03, 0, .03].flatMap(y => [0, 1, 2, 3, 4, 5].map(i => [cyl(.006, .006, .002, 8), [.3, .3, .29], at(sin((i + .5) * PI / 3) * .0187, y, cos((i + .5) * PI / 3) * .0187, PI / 2, 0, 0).multiply(at(0, 0, 0, 0, 0, -(i + .5) * PI / 3))]))]),
  smoke: () => join([[cyl(.03, .03, .125, 18), [.2, .22, .19]], [cyl(.0304, .0304, .012, 18), [.62, .62, .58], at(0, .03, 0)], [cyl(.031, .031, .004, 18), STEEL, at(0, .062, 0)], [cyl(.031, .031, .004, 18), STEEL, at(0, -.062, 0)], [cyl(.012, .012, .02), ALU, at(0, .074, 0)], [box(.013, .09, .0035), STEEL, at(0, .038, .035, -.04)]])
};
const geo = {}, GE = k => geo[k] ||= MK[k](); let mat = null; const MT = () => mat ||= new T.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: .12 });
G.ord30g = { geo: GE, mat: MT };
// 던지기 전에 손에 든 것. 모형 중심이 손에 오게 놓는다
G.hand30g = (self, m, k, pr) => { const q = k === 'frag' ? m.side ? 'stick' : 'nd' : k === 'stun' || k === 'smoke' ? k : null; return q && pr(self, 'h30' + q, () => { const o = new T.Group(), a = new T.Mesh(GE(q), MT()); if (q === 'stick') a.position.y = .09; a.castShadow = true; o.add(a); return o; }); };
// ---------- 날아가는 탄 ----------
// px: 화면 높이 1080에서 가장 작게 보일 길이, len: 모형의 긴 쪽, s: 가까이에서 키우는 배수, tr: 연기 선 [길이(m), 진하기, 굵기]
const K = { nd: { len: .09, s: 1.6, px: 21, tr: [1.7, .5, 1] }, stick: { len: .31, s: 1.4, px: 42, tr: [1.7, .5, 1] }, gl: { len: .08, s: 1.8, px: 23, tr: [9, .85, 1.25] }, vog: { len: .087, s: 1.8, px: 24, tr: [9, .85, 1.25] }, stun: { len: .13, s: 1.4, px: 24, tr: [1.2, .35, .9] }, smoke: { len: .14, s: 1.4, px: 25, tr: [1.7, .6, 1.2] } }; G.ord30g.K = K;
const arc = (n, q, c) => { const k = clamp(q, 0, 1), x = mix(n.x, n.tx, k), z = mix(n.z, n.tz, k);
  if (c) return [x, M.h(n.x, n.z) * (1 - k) + M.h(n.tx, n.tz) * k + .03 + 1.5 * (1 - k) + sin(k * PI) * 2.2, z];
  if (n.gl) { const D = hypot(n.tx - n.x, n.tz - n.z); return [x, mix(M.h(n.x, n.z) + 1.4, M.h(n.tx, n.tz) + .1, k) + 4 * k * (1 - k) * (3 + D * .2), z]; }
  return [x, M.h(x, z) + (n.hy ?? .03) * (n.hy ? k : 1) + 1.5 * (1 - k) + sin(k * PI) * (n.lo ?? 5), z]; };
const MAXN = 48, MAXV = 9000, SEG = 12, UP = new T.Vector3(0, 1, 0), A3 = new T.Vector3(), D3 = new T.Vector3(), P3 = new T.Vector3(), S3 = new T.Vector3(), Q3 = new T.Quaternion(), Q2 = new T.Quaternion(), M4 = new T.Matrix4();
G.fly29d = (fx, cam, sim) => {
  let o = fx.fly30g; if (!o) { const g = new T.BufferGeometry(); for (const [k, n] of [['position', 3], ['color', 4]]) { const a = new T.BufferAttribute(new Float32Array(MAXV * n), n); a.setUsage(T.DynamicDrawUsage); g.setAttribute(k, a); } const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, toneMapped: false })); m.frustumCulled = false; m.renderOrder = 6; fx.scene.add(m); o = fx.fly30g = { m, g, I: {} }; }
  const P = o.g.attributes.position.array, C = o.g.attributes.color.array, c = cam.position, F = 540 / Math.tan((cam.fov || 50) * PI / 360), dim = M.night ? .4 : .93, t = sim.t; let v = 0; for (const k in o.I) o.I[k].n30 = 0;
  const pt = (p, sx, sy, sz, w, a) => { P[v * 3] = p[0] + sx * w; P[v * 3 + 1] = p[1] + sy * w; P[v * 3 + 2] = p[2] + sz * w; C[v * 4] = C[v * 4 + 1] = C[v * 4 + 2] = dim; C[v * 4 + 3] = a; v++; };
  const one = (n, can) => {
    if (!(t > n.t0) || n.c4) return; const k = can ? n.sm ? 'smoke' : 'stun' : n.gl ? n.side ? 'vog' : 'gl' : n.side ? 'stick' : 'nd', q = (t - n.t0) / (n.land - n.t0), w = K[k], p = arc(n, q, can), L = max(1, hypot(n.tx - n.x, n.tz - n.z)), d = hypot(p[0] - c.x, p[1] - c.y, p[2] - c.z), s = max(w.s, w.px * d / F / w.len);
    let I = o.I[k]; if (!I) { I = o.I[k] = new T.InstancedMesh(GE(k), MT(), MAXN); I.frustumCulled = false; I.castShadow = false; I.receiveShadow = false; fx.scene.add(I); }
    if (I.n30 < MAXN && d > .3) { // 유탄은 앞을 보고 곧게, 던진 것은 빙글빙글 돌다가 땅에 눕는다
      const X = (n.tx - n.x) / L, Z = (n.tz - n.z) / L;
      if (n.gl) { const a = arc(n, q - .01, can), b = arc(n, q + .01, can); D3.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); Q3.setFromUnitVectors(UP, D3).multiply(Q2.setFromAxisAngle(UP, t * 30)); }
      else { const T0 = n.land - n.t0, R = k === 'stick' ? 3 : 2.5, a = q < 1 ? q * (R * 2 * PI + PI / 2) * (T0 > .1 ? 1 : 0) : PI / 2; A3.set(Z, 0, -X); Q3.setFromAxisAngle(A3, a).multiply(Q2.setFromAxisAngle(UP, k === 'stick' ? 0 : 1 + q * 3)); if (q >= 1) p[1] += ({ nd: .03, stick: .027, stun: .025, smoke: .031 }[k] || 0) * s - .02; }
      I.setMatrixAt(I.n30++, M4.compose(P3.set(p[0], p[1], p[2]), Q3, S3.setScalar(s))); }
    // 하얀 연기 선: 가운데가 진하고 가장자리로 풀린다. 탄에서 멀수록 넓고 옅다
    const px = d / F, W = max(.016, px * 1.15) * w.tr[2], st = min(.6, w.tr[0] * max(1, d / 60) / L) / SEG; let A = null, B0 = null;
    for (let i = 0; i <= SEG && v < MAXV - 20; i++) { const u = q - i * st; if (u < 0) break; const B = arc(n, u, can); if (A && hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]) > 1e-4) {
      const tx = A[0] - B[0], ty = A[1] - B[1], tz = A[2] - B[2], vx = c.x - A[0], vy = c.y - A[1], vz = c.z - A[2]; let sx = ty * vz - tz * vy, sy = tz * vx - tx * vz, sz = tx * vy - ty * vx; const l = hypot(sx, sy, sz) || 1; sx /= l; sy /= l; sz /= l;
      const u1 = (i - 1) / SEG, u2 = i / SEG, w1 = W * (1 + u1 * 1.3), w2 = W * (1 + u2 * 1.3), a1 = w.tr[1] * (1 - u1) ** 1.3, a2 = w.tr[1] * (1 - u2) ** 1.3;
      for (const e of [1, -1]) { pt(A, 0, 0, 0, 0, a1); pt(A, sx, sy, sz, w1 * e, 0); pt(B, 0, 0, 0, 0, a2); pt(B, 0, 0, 0, 0, a2); pt(A, sx, sy, sz, w1 * e, 0); pt(B, sx, sy, sz, w2 * e, 0); } } A = B; }
  };
  for (const n of sim.nades) one(n, 0); for (const n of sim.flashes || []) one(n, 1);
  for (const k in o.I) { const I = o.I[k]; I.count = I.n30; I.visible = I.n30 > 0; if (I.n30) { I.instanceMatrix.needsUpdate = true; } }
  o.g.setDrawRange(0, v); o.m.visible = v > 0; if (v) for (const k of ['position', 'color']) { const a = o.g.attributes[k]; a.clearUpdateRanges(); a.addUpdateRange(0, v * a.itemSize); a.needsUpdate = true; }
};
// ---------- 섬광탄: 다치지 않는다. 몇 초 동안 쏘기, 이동, 던지기, 백병전을 모두 못 하고 눈을 가린 채 웅크린다 ----------
const dz = (m, t) => m.blind > t && m.state === 'ok', hush = (W, m) => { if (m.task) { if (m.task.v && m.task.v !== m) m.task.v.drag = false; m.task = null; } m.anim = m.pzH = null; m.tgt = null; m.burst = 0; m.bay = false; };
const mn0 = S.man; S.man = function (m, dt) { if (dz(m, this.t)) { if (m.task || m.anim || m.tgt || m.burst) hush(this, m); m.sup = max(m.sup, m.side ? .85 : .6); m.act = '섬광에 완전 제압됨'; } return mn0.call(this, m, dt); };
const th0 = S.think; S.think = function (m) { if (dz(m, this.t)) { hush(this, m); m.st = 1; m.act = '섬광에 완전 제압됨'; return; } return th0.call(this, m); };
const mv0 = S.move; S.move = function (m, dt) { if (dz(m, this.t)) { m.mv = 0; m.spd = 0; return; } return mv0.call(this, m, dt); };
for (const k of ['melee', 'shoot', 'quick', 'perceive']) { const f0 = S[k]; S[k] = function (m, ...a) { if (dz(m, this.t)) { m.burst = 0; m.tgt = null; if (k === 'perceive') m.vis.clear(); return; } return f0.call(this, m, ...a); }; }
// 섬광탄을 쓰는 동안과 적이 눈이 먼 동안 특전사는 수류탄을 스스로 던지지 않는다. 함께 터지면 섬광탄이 사람을 죽이는 것처럼 보인다. 수류탄 명령은 그대로 따른다
S.fl30 = function (s) { return s?.id === 'sf' && (this.t < (s.fb30 || 0) || s.step?.act === 'flash'); };
const fa0 = S.flashAt; S.flashAt = function (m, ...a) { m.s.fb30 = this.t + 8; return fa0.call(this, m, ...a); };
const sf0 = S.sfTick; S.sfTick = function (s, l) { if (s.step?.act === 'flash' && this.nades.some(n => n.by?.s === s && !n.c4)) return true; /* 먼저 던진 수류탄이 터진 뒤에 섬광탄을 던진다 */ return sf0.call(this, s, l); };
const ta0 = S.throwAt; if (ta0) S.throwAt = function (m, e, ...a) { return e?.blind > this.t || this.fl30(m.s) ? false : ta0.call(this, m, e, ...a); };
// ---------- 수류탄 기본 한 발: 명단 없이 나온 아군(고립된 분대 등)도 같다 ----------
const ad0 = S.add; S.add = function (...a) { const s = ad0.apply(this, a); if (s && !s.side && !a[6]) for (const m of s.men) if (m.nade === 2 && !(m.n2 > 2)) m.nade = m.n2 = 1; return s; };
// ---------- 특전사의 C4: 한 사람이 하나씩. 쓰러진 대원의 것은 남은 대원이 챙긴다 ----------
G.c430g = (sim, s, by) => { if (s.id !== 'sf') return null; const L = sim.ok(s); for (const m of s.men) { m.c430 ??= 1; if (m.state !== 'ok') m.c430 = 0; } if (by?.c430 > 0) by.c430--; if (!L.length) return L; let n = L.reduce((a, m) => a + m.c430, 0) - (s.c4 || 0);
  const Z = L.slice().sort((a, b) => a.c430 - b.c430 || (b !== by) - (a !== by)); while (n < 0) { Z.sort((a, b) => a.c430 - b.c430 || (a === by) - (b === by))[0].c430++; n++; } while (n > 0) { Z.sort((a, b) => b.c430 - a.c430)[0].c430--; n--; } return L.filter(m => m.c430 > 0); };
})(window);
