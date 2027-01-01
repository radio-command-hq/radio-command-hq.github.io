// 11.6 전투 덧붙임: 역습의 구역 진입, 끝난 뒤의 후퇴, 부상자 구하기, 포격과 돌격 맞추기, 레이저 유도 표시
(function (G) {
const M = G.M, S = G.Sim.prototype, { clamp } = M, hyp = Math.hypot, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), near = (a, b) => hyp(a.x - b.x, a.z - b.z);
// ---------- 역습: 점령 구역 안까지 들어온다 ----------
S.pushIn = function (O) {
  const t = this.t; if (this.over || this.ca === undefined) return;
  for (const s of this.squads) {
    if (!s.side || !(s.caT || s.rf) || t < (s.piT || 0)) continue; s.piT = t + 2; const l = this.ok(s); if (!l.length) continue; const c = this.mid(s), d = hyp(c.x - O.x, c.z - O.y), D = m => hyp(m.x - O.x, m.z - O.y), slow = s.piD !== undefined && s.piD - d < 3; s.piD = d;
    const out = l.filter(m => D(m) > 26); if (!out.length) continue; if (d > 62 && !slow) continue;
    // 밖에서 쏘기만 하지 않는다. 절반은 쏘고 절반은 들어가며, 다음에는 서로 바꾼다
    s.piN = (s.piN || 0) + 1; if (s.tc) this.tacEnd(s, '', 14); s.tcN = Math.max(s.tcN || 0, t + 14); s.gar = null;
    out.forEach((m, i) => { if (m.task || m.panic || m.cl || m.lock || m.sup > .72 || out.length > 1 && (i + s.piN) % 2) return; const e = D(m), k = e > 60 ? Math.min(34, e - 20) / e : 1, a = rnd(6.28), r = k < 1 ? 5 : rnd(4, 20), w = M.nearWalk(clamp(m.x + (O.x - m.x) * k + Math.sin(a) * r, 5, (M.MW - 5)), clamp(m.z + (O.y - m.z) * k + Math.cos(a) * r, 5, (M.MD - 5))); m.hold = 0; m.goal = m.path = null; this.go(m, w[0], w[1], 2, '점령 구역으로 돌입'); });
  }
};
// ---------- 승리한 뒤: 멀리 있던 적은 물러난다 ----------
S.runOff = function (m) {
  const F = this.men.filter(f => !f.side && f.state === 'ok'), t = this.t; if (!F.length) return false; const f = F.reduce((a, b) => near(b, m) < near(a, m) ? b : a), d = near(f, m); if (d < 45 || d < 80 && (t - (m.fireT ?? -99) < 8 || m.sup > .35)) return false;
  const O = this.T.objective, a = Math.atan2(m.x - O.x, m.z - O.y), w = M.nearWalk(clamp(m.x + Math.sin(a) * 110, 4, (M.MW - 4)), clamp(m.z + Math.cos(a) * 110, 4, (M.MD - 4))); m.off9 = 1; m.act = '후퇴';
  this.later(rnd(.3, 1.6), () => { if (m.state !== 'ok') return; if (m.task) { if (m.task.v) m.task.v.drag = false; m.task = null; } m.panic = 0; m.sup = 0; m.hold = 0; m.lock = m.cl = m.anim = m.tgt = null; m.goal = m.path = null; m.st = 0; this.go(m, w[0], w[1], 2, '후퇴'); if (Math.random() < .25) this.shout(m, ['물러나라! 빨리!', '후퇴! 후퇴하라!'][Math.random() * 2 | 0], .8); });
  this.later(26, () => { if (m.state === 'ok') { m.state = 'off'; m.seen = m.known = false; m.goal = m.path = null; } }); return true;
};
// ---------- 부상자 ----------
// 분대가 지키는 건물 안은 안전한 곳이다. 적이 안에 있으면 쓰지 않는다
S.aidIn = function (m, v) { const s = m.s, g = s.gar; if (g == null || M.buildings[g].down || this.foesIn(g, s.side).length) return null; const p = this.inner(g, null, m); return p && hyp(p[0] - v.x, p[1] - v.z) < 40 ? p : null; };
S.aidStuck = function (s, v) {
  if (s.side || this.over || (s.aidS = (s.aidS || 0) + 1) !== 2 || M.isC) return; const mt = this.byId.mt, nm = v.name; this.rec(s, '보고', `${nm} 치료를 못 하고 있음. 적 사격이 거셈`);
  if (this.prop || !mt || !this.ok(mt).length || !(mt.sm > 0) || this.gun.st !== 'set' || hyp(v.x - this.gun.x, v.z - this.gun.z) > G.MTR) return this.info(s, `적 사격이 거세 ${nm}에게 가지 못하고 있습니다. 엄호해 주시면 바로 가겠습니다.`);
  this.propose(s, `적 사격이 거세 ${nm}에게 가지 못합니다. 연막을 치면 바로 데려오겠습니다.`, [{ n: '연막 사격', re: /연막|쳐|응|그래/, v: 0, f: () => { s.aidT = this.t + 100; v.skip = 0; this.mortar(mt, { act: 'smoke', place: { x: v.x, y: v.z, name: nm + ' 앞' } }); } }], 0, () => v.state === 'down' && !v.stable);
};
// ---------- 포격이 떨어지는 곳 ----------
S.fallAt = function (x, z) {
  const Z = this.zone, t = this.t; if (Z && t < Z.end && hyp(Z.x - x, Z.z - z) < 40) return { x: Z.x, z: Z.z, r: Z.rs || 58, end: Z.end };
  let n = 0, e = 0, X = 0, Q = 0; for (const b of this.shells) if (!b.sm && !b.big && hyp(b.x - x, b.z - z) < 24) { n++; X += b.x; Q += b.z; e = Math.max(e, b.t); } return n > 1 ? { x: X / n, z: Q / n, r: 26, end: e + .6 } : null;
};
// 같은 곳에 포격과 공격이 함께 걸리면, 떨어지는 동안 다가가 기다렸다가 끝난 직후 들어간다
S.fallWait = function (s) {
  const q = s.step, t = this.t; if (s.side || !/^p/.test(s.id) || s.hv || !q || q.sub || !['attack', 'clear', 'move'].includes(q.act) || q.x === undefined) return; const F = this.fallAt(q.x, q.z); if (!F) return; const c = this.mid(s), d = hyp(c.x - F.x, c.z - F.z); if (d > F.r + 12 || d < F.r - 8) return;
  if (s.tc) this.tacEnd(s, '', 0); s.steps.unshift(q); s.step = null; s.path = null; s.wait = F.end + .2; for (const m of this.ok(s)) if (!m.task && !m.panic) { m.goal = m.path = null; } this.post(s, c.x, c.z, 9); this.rec(s, '자체 판단', `포탄이 떨어지는 동안 ${Math.round(d)}m 앞에서 대기. 끝나면 바로 들어감`);
};
// K9: 떨어지기 전부터 끝날 때까지 가까운 아군을 물린다
S.k9Safe = function (q, L) {
  const R = [78, 52, 44][this.obsAt(q.x, q.y, 1)], ok = new Set(L.map(o => o.s.id)), said = new Set(); const run = () => {
    const Z = this.zone; if (!Z || this.over || this.t > Z.end) return; Z.rs = R;
    for (const s of this.squads) { if (s.side || s.id === 'mt' && this.gun.st === 'set') continue; const I = this.ok(s).filter(m => hyp(m.x - q.x, m.z - q.y) < R); if (!I.length) continue;
      if (!said.has(s.id)) { said.add(s.id); const m = this.leader(s); if (m) this.shout(m, '포탄 온다! 물러나!', 1); if (!ok.has(s.id)) this.info(s, `${G.josa(s.name, '이', '가')} 킬로 탄착 지역에 있어 물러납니다.`); this.rec(s, '자체 판단', '킬로 탄착 지역에서 벗어남'); }
      const hit = Z.hit - this.t; for (const m of I) { if (m.task || m.panic || m.lock || m.cl) continue; const d = hyp(m.x - q.x, m.z - q.y) || 1, cov = this.inb(m) >= 0 || M.trenchG[M.ci(m.x, m.z)]; if (cov && d > R * .6 || hit < 1 && d < R - 22) { m.st = 2; m.shock = this.t + 2; m.goal = m.path = null; continue; } const w = M.nearWalk(clamp(q.x + (m.x - q.x) / d * (R + 5), 4, (M.MW - 4)), clamp(q.y + (m.z - q.y) / d * (R + 5), 4, (M.MD - 4))); m.hold = 0; this.go(m, w[0], w[1], 2, '후퇴: 포탄 회피'); } }
    this.later(1.2, run); }; this.later(.2, run); this.later(11, () => this.duck(this.inDanger(q.x, q.y, R), 14));
};
// ---------- 레이저: 못 비추는 까닭 ----------
S.noLase = function (x, z) { const s = this.byId.rc; if (!s?.rg?.las) return ''; const l = this.ok(s); return !l.length ? '시에라가 전투 불능입니다' : l.every(m => m.mv || m.goal) ? '시에라가 이동하고 있습니다' : l.every(m => m.sup >= .7 || m.panic) ? '시에라가 적 사격에 눌려 있습니다' : l.every(m => hyp(m.x - x, m.z - z) >= 260) ? '시에라에게서 너무 멉니다' : '시에라 자리에서 그곳이 보이지 않습니다'; };
S.laseS = function () { const L = this.lase; return L?.on && !this.over && this.t < L.end ? L : null; };
const b0 = S.brain; S.brain = function (s) {
  if (!s.side && !this.over) { this.fallWait(s);
    // 치료하라고 했는데 아무도 나서지 못하면 까닭을 알린다
    if (this.t < (s.aidT || 0) && !M.isC && s.id !== 'mt') { const v = s.men.find(v => v.state === 'down' && !v.stable && !(v.help && v.help.task?.v === v)); if (v) { s.aidW = (s.aidW || 0) + .5; if (s.aidW === 8 || s.aidW === 9) this.aidStuck(s, v); } else s.aidW = 0; } }
  return b0.call(this, s);
};
// ---------- 붉은 유도 레이저 그림 ----------
let R = null; G.laseDraw = (sim, scene, cam) => {
  const L = sim.laseS?.(), T = THREE; if (!L) { if (R) R.g.visible = false; return; }
  if (!R) { /* 11.29: 선은 실제 굵기 1.4cm와 화면의 가는 한 줄 가운데 굵은 쪽으로 그린다. 멀어도 끊기지 않고 가까워도 두꺼워지지 않는다. 가운데 선은 밝은 땅에서도 보이게 더하지 않고 덮는다 */ const mk = (r, px, o, d, add) => { const m = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 6, 1, true), new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: d, side: T.DoubleSide, blending: add ? T.AdditiveBlending : T.NormalBlending, uniforms: { r: { value: r }, px: { value: px }, o: { value: o } }, vertexShader: 'uniform float r,px; void main(){ vec4 a=modelMatrix*vec4(0.,position.y,0.,1.); float d=distance(a.xyz,cameraPosition); a.xyz+=normalize(mat3(modelMatrix)*vec3(position.x,0.,position.z))*max(r,d*px/projectionMatrix[1][1]); gl_Position=projectionMatrix*viewMatrix*a; }', fragmentShader: 'uniform float o; void main(){ gl_FragColor=vec4(1.9,.03,.02,o); }' })); m.frustumCulled = false; m.renderOrder = 20; return m; }; R = { g: new T.Group(), a: mk(.007, .0017, 1, true), b: mk(.016, .0042, .2, true, 1), c: mk(.007, .0017, .3, false) }; const ring = o => { const m = new T.Mesh(new T.RingGeometry(.72, 1, 40), new T.MeshBasicMaterial({ color: 0xff2020, transparent: true, opacity: o, depthWrite: false, depthTest: false, fog: false, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; m.renderOrder = 21; return m; }; R.r = ring(.95); R.r2 = ring(.6); R.s = new T.Mesh(new T.SphereGeometry(.2, 14, 10), new T.MeshBasicMaterial({ color: 0xff3030, transparent: true, opacity: .95, depthTest: false, fog: false })); R.s.renderOrder = 22; R.g.add(R.a, R.b, R.c, R.r, R.r2, R.s); scene.add(R.g); }
  R.g.visible = true; const m = L.m, p = new T.Vector3(m.x, M.h(m.x, m.z) + (m.up || 0) + [1.45, 1, .4][m.st || 0], m.z), q = new T.Vector3(L.x, M.h(L.x, L.z) + 1, L.z), v = q.clone().sub(p), n = v.length(), w = clamp((cam ? cam.position.distanceTo(q) : 60) / 70, 1, 4), f = .8 + .2 * Math.sin(performance.now() / 45); v.normalize();
  for (const o of [R.a, R.b, R.c]) { o.position.copy(p).add(q).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v); o.scale.set(1, n, 1); } R.b.material.uniforms.o.value = .2 * f; R.s.position.copy(q); R.s.scale.setScalar(w * f); const k = performance.now() / 900 % 1; R.r.position.set(L.x, M.h(L.x, L.z) + .25, L.z); R.r.scale.setScalar(2.4 * Math.sqrt(w)); R.r2.position.copy(R.r.position); R.r2.scale.setScalar((2.4 + k * 3.5) * Math.sqrt(w)); R.r2.material.opacity = .7 * (1 - k);
};
})(window);

// ---------- 폭발에 날아가는 몸: 관절마다 따로 움직이고 땅, 벽, 지붕에 부딪힌다 ----------
// 0,1 엉덩이  2,3 어깨  4 머리  5,6 무릎  7,8 발목  9,10 팔꿈치  11,12 손 (앞이 +x 쪽)
(function (G) {
const M = G.M, S = G.Sim.prototype, { clamp } = M, hyp = Math.hypot, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const P0 = [[.1, .9, 0], [-.1, .9, 0], [.19, 1.337, 0], [-.19, 1.337, 0], [0, 1.6, .02], [.11, .5, .06], [-.11, .5, .06], [.12, .1, 0], [-.12, .1, 0], [.26, 1.09, -.03], [-.26, 1.09, -.03], [.24, .9, .14], [-.24, .9, .14]];
const RAD = [.12, .12, .1, .1, .12, .07, .07, .08, .08, .05, .05, .05, .05], dst = (a, b) => hyp(P0[a][0] - P0[b][0], P0[a][1] - P0[b][1], P0[a][2] - P0[b][2]);
const LK = [[0, 1], [2, 3], [0, 2], [1, 3], [0, 3], [1, 2], [4, 2], [4, 3]].map(([a, b]) => [a, b, dst(a, b)]).concat([[0, 5, .405], [1, 6, .405], [5, 7, .39], [6, 8, .39], [2, 9, .26], [3, 10, .26], [9, 11, .25], [10, 12, .25]]);
const MN = [[4, 0, .6], [4, 1, .6], [7, 0, .5], [8, 1, .5], [11, 2, .3], [12, 3, .3], [5, 2, .62], [6, 3, .62], [5, 6, .14], [7, 8, .16], [11, 0, .2], [12, 1, .2]];
const H = 1 / 60, top = i => { const b = M.buildings[i]; return b.down ? -1e9 : b.y + b.h; };
S.ragdoll = function (m, x, z, L) {
  const t = this.t, ib = this.inb(m), up = m.up || 0, a = Math.atan2(m.x - x, m.z - z) + rnd(-.35, .35), y0 = M.h(m.x, m.z) + up, k = [1, .68, .3][m.st || 0], sn = Math.sin(m.dir), cs = Math.cos(m.dir), vv = 1.9 + L * rnd(.3, .42), vh = L * .72 / (2 * vv / 9.8), dx = Math.sin(a), dz = Math.cos(a);
  const w = rnd(2, 5) * (Math.random() < .75 ? 1 : -1) * Math.min(1, .35 + L / 7), tw = rnd(-4, 4), r = { t, ib, fl: up, y0, P: [], ac: 0, ph: P0.map(() => rnd(6.28)), fk: rnd(10, 17), am: Math.min(1, .3 + L / 7) * rnd(14, 30), gx: m.x + dx * rnd(.4, 1.6), gz: m.z + dz * rnd(.4, 1.6), gr: rnd(6.28), on: 1 };
  const cy = .95 * k + .1; P0.forEach(([px, py, pz], i) => { let ly = py * k + (k < 1 ? .1 : 0), lz = pz; if (m.st === 2) { lz = py - .9; ly = .16; } const X = m.x + px * cs + lz * sn, Z = m.z - px * sn + lz * cs, Y = y0 + ly, ry = ly - cy, fx = X - m.x, fz = Z - m.z, j = i > 4 ? rnd(.7, 1.45) : 1;
    // 터진 쪽에서 바깥으로 밀리고, 몸통이 돌며, 팔다리는 제각각 더 빠르거나 늦다
    const vx = (dx * vh + dx * w * ry - tw * fz * .5) * j + (i > 4 ? rnd(-1.4, 1.4) : 0), vz = (dz * vh + dz * w * ry + tw * fx * .5) * j + (i > 4 ? rnd(-1.4, 1.4) : 0), vy = vv * (i > 4 ? rnd(.75, 1.3) : 1) - w * (fx * dx + fz * dz); r.P.push([X, Y, Z, X - vx * H, Y - vy * H, Z - vz * H]); });
  m.goal = m.path = null; m.fl = null; m.rag = r; (this.rags ||= []).push(m); return r;
};
const solid = (r, x, y, z) => { if (x < 1 || z < 1 || x > M.MW - 1 || z > M.MD - 1) return true; const k = M.ci(x, z), b = M.bld[k]; if (r.ib >= 0) return b !== r.ib; if (b >= 0) return y < top(b); return M.block[k] > .3 && y < M.h(x, z) + M.block[k]; };
const floor = (r, x, y, z) => { const g = M.h(x, z); if (r.ib >= 0) return g + r.fl; const b = M.bld[M.ci(x, z)]; if (b >= 0) { const T = top(b); if (T > g) return T; } return g; };
const sub = (r, age) => {
  const P = r.P; let mv = 0; P.forEach((p, i) => { let vx = p[0] - p[3], vy = p[1] - p[4], vz = p[2] - p[5]; if (age < 1.1 && !r.hit && i > 4) { const A = r.am * H * H * (i > 6 ? 1.6 : .8), q = r.ph[i] + age * r.fk; vx += Math.sin(q) * A; vy += Math.cos(q * 1.3) * A; vz += Math.sin(q * .8 + 2) * A; } p[3] = p[0]; p[4] = p[1]; p[5] = p[2]; p[0] += vx * .998; p[1] += vy * .998 - 9.8 * H * H; p[2] += vz * .998; });
  for (let n = 0; n < 7; n++) {
    for (const [a, b, l] of LK) { const p = P[a], q = P[b], x = q[0] - p[0], y = q[1] - p[1], z = q[2] - p[2], d = hyp(x, y, z) || .001, f = (d - l) / d * .5; p[0] += x * f; p[1] += y * f; p[2] += z * f; q[0] -= x * f; q[1] -= y * f; q[2] -= z * f; }
    for (const [a, b, l] of MN) { const p = P[a], q = P[b], x = q[0] - p[0], y = q[1] - p[1], z = q[2] - p[2], d = hyp(x, y, z) || .001; if (d >= l) continue; const f = (d - l) / d * .4; p[0] += x * f; p[1] += y * f; p[2] += z * f; q[0] -= x * f; q[1] -= y * f; q[2] -= z * f; }
    for (let i = 0; i < 13; i++) { const p = P[i]; if (solid(r, p[0], p[1], p[2]) && !solid(r, p[3], p[4], p[5])) { const X = p[3], Z = p[5]; p[3] = X + (p[0] - X) * .25; p[5] = Z + (p[2] - Z) * .25; p[0] = X; p[2] = Z; }
      const g = floor(r, p[0], p[1], p[2]) + RAD[i]; if (p[1] < g) { if (i < 5) r.hit ||= age; const vy = p[1] - p[4]; p[1] = g; p[4] = g + (vy < -.04 ? vy * .22 : 0); p[3] += (p[0] - p[3]) * .16; p[5] += (p[2] - p[5]) * .16; } }
  }
  for (const p of P) mv = Math.max(mv, hyp(p[0] - p[3], p[1] - p[4], p[2] - p[5])); return mv / H;
};
const st0 = S.step; S.step = function (dt) {
  const v = st0.call(this, dt); if (!this.rags?.length) return v;
  this.rags = this.rags.filter(m => { const r = m.rag; if (!r || !r.on) return false; r.ac = Math.min(.25, r.ac + (this.over ? dt * .5 : dt)); let s = 9; while (r.ac >= H) { r.ac -= H; r.n = (r.n || 0) + 1; s = sub(r, r.n * H); r.q = s < .22 ? (r.q || 0) + 1 : 0; if (r.q > 18 || r.n > 420) { r.on = 0; break; } }
    const P = r.P, x = (P[0][0] + P[1][0]) / 2, y = (P[0][1] + P[1][1]) / 2, z = (P[0][2] + P[1][2]) / 2; if (!isFinite(x + y + z)) { m.rag = null; return false; } m.x = clamp(x, 1, M.MW - 1); m.z = clamp(z, 1, M.MD - 1); m.dir = Math.atan2(P[4][0] - x, P[4][2] - z); const u = y - RAD[0] - M.h(m.x, m.z); m.up = r.on || u > 1.2 ? Math.max(0, u) : r.ib >= 0 ? r.fl : 0; m.vy = undefined; return !!r.on; });
  return v;
};
const ts0 = S.toss; S.toss = function (m, x, z, k, lo, hi) {
  if (m.rag || m.fl || m.state === 'ok' || m.state === 'ride') return; const ib = this.inb(m); if ((this.rags?.length || 0) >= 20) return ib >= 0 || m.up > .3 ? 0 : ts0.call(this, m, x, z, k, lo, hi);
  const L = lo + (1 - clamp(k, 0, 1)) * (hi - lo); this.ragdoll(m, x, z, ib >= 0 ? Math.min(L, 2.5) : L);
};
// 그릴 때: 관절 자리에서 몸통과 머리의 방향을 얻는다
G.ragPose = (r, V, basis, m, RM, PM, CM, HM, sz, NECK) => {
  const o = r.o ||= { v: Array.from({ length: 13 }, V), c: V(), f: V(), fc: V(), u: V(), w: V(), A: V(), B: V() }, P = r.P, c = o.c.set((P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2, (P[0][2] + P[1][2]) / 2); RM.makeScale(sz[0], sz[1], sz[0]).setPosition(c.x, c.y, c.z);
  P.forEach((p, i) => o.v[i].set((p[0] - c.x) / sz[0], (p[1] - c.y) / sz[1], (p[2] - c.z) / sz[0])); const v = o.v; o.A.addVectors(v[2], v[3]).multiplyScalar(.5); o.u.copy(o.A).normalize(); o.f.subVectors(v[0], v[1]).cross(o.u); if (o.f.lengthSq() < 1e-5) o.f.set(0, 1, .1); o.f.normalize(); o.fc.subVectors(v[2], v[3]).cross(o.u); if (o.fc.lengthSq() < 1e-5) o.fc.copy(o.f); o.fc.normalize();
  basis(PM, o.A.copy(o.u).multiplyScalar(.05), o.B.set(0, 0, 0).addScaledVector(o.u, -.05), o.f); basis(CM, o.A.copy(o.u).multiplyScalar(.15), o.B.set(0, 0, 0), o.fc); o.A.copy(o.u).multiplyScalar(.15 + NECK); o.w.subVectors(v[4], o.A); if (o.w.dot(o.u) < .02) o.w.addScaledVector(o.u, .1); o.B.copy(o.A).sub(o.w); basis(HM, o.A, o.B, o.fc); return o;
};
// 지붕 아래에 아군이 있으면 지붕을 성기게 그려 비쳐 보이게 한다
const CV = { ...G.M.N9?.CV, gas: [6.6, 3.8, 4.3], bus: [2.4, 1.6, 2.15], market: [6.8, 4.8, 2.3], toll: [10.6, 3.6, 4.8], tent: [3.3, 2.4, 1.5] };
G.ghosts = sim => { const o = []; for (const l of M.LM) { const q = CV[l.k]; if (!q) continue; const c = Math.cos(l.r), s = Math.sin(l.r); if (sim.men.some(m => { if (m.side || m.state === 'dead' || m.state === 'off') return false; const x = m.x - l.x, z = m.z - l.z; return Math.abs(x * c - z * s) < q[0] + 1 && Math.abs(x * s + z * c) < q[1] + 1; })) o.push([l.x, l.z, q[0] + .2, q[1] + .2, c, s, M.h(l.x, l.z) + q[2]]); } return o; };
})(window);
