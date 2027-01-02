// 12.0: 줄루 헬기 강하. 줄을 던져 떨어진 뒤에 내려오고, 북한군 병사와 차량 기관총이 헬기와 강하 중인 대원을 쏜다
// 헬기는 떨어지지 않는다. 맞은 만큼 내리는 대원이 가볍게 다칠 확률만 오른다. 강하 중에는 아무도 죽지 않는다
// spec-ally.js, callin30i.js 뒤에 불러온다. 값은 A12 표에서 바꾼다
(function (G) {
const S = G.Sim?.prototype, SP = G.Spec, M = G.M; if (!S?.heliTick || !SP) return;
const T = G.TX.xs, hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), near = (a, b) => hyp(a.x - b.x, a.z - b.z), Y = m => M.h(m.x, m.z) + (m.up || 0);
const A12 = G.A12 = {
  hands: .25, fall: 1.55, gap: .15, settle: .2, // 줄: 문에서 던지기까지, 떨어지는 시간, 두 줄의 시간 차, 첫 대원까지(초)
  rg: { rifle: 105, mg: 170, sr: 130, veh: 190 }, night: .62, // 쏘는 거리(m)와 밤의 비율
  hz: { rifle: .0008, mg: .0035, sr: .003, veh: .009 }, keep: 9, // 한 발이 올리는 위험, 위험이 줄어드는 시간(초)
  cap: .35, hurt: 2, men: 12, // 한 사람이 다칠 확률의 끝, 한 번에 다치는 사람 수의 끝, 함께 쏘는 적의 수
  warn: 130 // 알려진 기관총이나 차량이 이 거리 안에서 내릴 곳을 볼 수 있으면 먼저 묻는다
};
// ---------- 글 ----------
Object.assign(T, { risk: '내릴 곳 가까이에 적이 있습니다. 강하 중에 대원이 다칠 수 있습니다. 어떻게 합니까?', riskUn: '내릴 곳 주변을 아직 정찰하지 못했습니다. 숨은 적이 강하를 노릴 수 있습니다. 어떻게 합니까?', riskMg12: '적 기관총이 내릴 곳을 쏠 수 있습니다. 강하 중에 대원이 다칠 수 있습니다. 어떻게 합니까?', riskVeh12: n => `적 ${n}의 기관총이 내릴 곳을 쏠 수 있습니다. 강하 중에 대원이 다칠 수 있습니다. 어떻게 합니까?` });
T.hq.sffire12 = '아래에서 사격합니다! 그대로 내리겠습니다!';
const LN = { sfhurt1: '강하 끝났습니다. 한 명이 가볍게 다쳤지만 움직일 수 있습니다.', sfhurt2: '강하 끝났습니다. 두 명이 가볍게 다쳤지만 움직일 수 있습니다.' }, ln0 = G.line, hl0 = G.hasLine; G.hasLine = k => !!LN[k] || hl0(k); G.line = (key, k, a) => LN[key] || ln0(key, k, a);
// ---------- 부르기 전 경고 ----------
S.airRisk12 = function (x, z) { const y = M.h(clamp(x, 1, M.MW - 1), clamp(z, 1, M.MD - 1)) + SP.V.heli.hov * .6; return this.view.enemies.filter(e => !e.gone && (e.mg || e.ar) && !e.ar?.bk && e.ar?.state !== 'dead' && hyp(e.x - x, e.y - z) < A12.warn && M.los(e.x, M.h(e.x, e.y) + (e.ar ? 2.5 : 1.4), e.y, x, y, z) >= 0); };
const rk0 = S.heliRisk, sl0 = S.safeLand; S.safeLand = function (x, z) { let b = null, n = 99; for (let i = 0; i < 4 && n; i++) { const w = sl0.call(this, x, z); if (!w) continue; const k = this.airRisk12(w[0], w[1]).length; if (k < n) { n = k; b = w; } } if (n) { /* 모두 총구 앞이면 가까운 곳부터 가려진 자리를 더 찾는다 */ for (let r = 25; r < 190 && n; r += 12) for (let i = 0, a = rnd(6.28); i < 12 && n; i++) { const X = x + Math.sin(a + i * .524) * r, Z = z + Math.cos(a + i * .524) * r; if (X < 8 || Z < 8 || X > M.MW - 8 || Z > M.MD - 8) continue; const w = M.nearWalk(X, Z); if (M.bld[M.ci(...w)] >= 0 || M.wet[M.ci(...w)] || rk0.call(this, w[0], w[1]).length || this.airRisk12(w[0], w[1]).length) continue; n = 0; b = w; } } return b; };
const ask0 = S.ask1; S.ask1 = function (text, alts) { const q = this.ask12; return ask0.call(this, q && (text === T.risk || text === T.riskUn) ? q : text, alts); };
S.heliRisk = function (x, z) { const L = rk0.call(this, x, z); if (!this.in12) return L; const K = this.airRisk12(x, z), v = K.find(e => e.ar), m = K.find(e => e.mg); this.ask12 = v ? T.riskVeh12(v.ar.tank ? '전차' : '장갑차') : m ? T.riskMg12 : null; return L.length ? L : K; };
const cl0 = S.specCall; S.specCall = function (s, p, ...a) { if (s.id !== 'sf' || !p) return cl0.call(this, s, p, ...a); this.in12 = 1; try { return cl0.call(this, s, p, ...a); } finally { this.in12 = 0; this.ask12 = null; } };
// ---------- 줄을 던지고 기다린다 ----------
S.rope12 = function (h, t) { h.rp12 = t + A12.hands; h.t1 = h.rp12 + A12.fall + A12.settle; h.z12 ||= 0; h.w12 = 0; };
// 매달린 대원은 흔들리는 헬기와 줄을 따라간다
S.hang12 = function (h, m) { const sd = h.s.men.indexOf(m) % 2 ? 1.3 : -1.3, c = Math.cos(h.dir), s = Math.sin(h.dir); m.x = clamp(h.x + c * sd - s * .3, 3, M.MW - 3); m.z = clamp(h.z - s * sd - c * .3, 3, M.MD - 3); };
// 땅에 닿을 때: 쏟아진 총탄만큼 가볍게 다칠 수 있다
S.land12 = function (h, m) { const p = Math.min(A12.cap, h.z12 || 0); if (h.w12 >= (h.big12 ? A12.hurt : 1) || this.safe || this.over || Math.random() >= p) return; h.w12++; m.hurt = 1; m.hurtT ??= this.t; m.hp = Math.min(m.hp, rnd(50, 72)); m.sup = Math.min(1, m.sup + .3); this.note(m, '강하하다 가벼운 부상을 입었다'); this.shout(m, '스쳤어, 안 죽어!'); };
// ---------- 적이 쏜다 ----------
const body = h => { const o = h.o12 ||= Object.create(h.s.men[0], { state: { value: 'heli', writable: true }, x: { value: 0, writable: true }, z: { value: 0, writable: true }, up: { value: 0, writable: true }, st: { value: 0, writable: true }, mv: { value: 0, writable: true } }); o.x = h.x; o.z = h.z; o.up = h.y + .6 - M.h(h.x, h.z); return o; };
const kind = m => m.mg || m.w.g === 'mg' ? 'mg' : m.w.g === 'sr' ? 'sr' : 'rifle', free = m => m.state === 'ok' && !m.panic && !m.task && !m.lock && !m.cl && !m.cb && !m.rz9 && m.sup < .6 && (m.mag > 0 || m.mags > 0 || m.reload > 0);
const hid = (s, t) => s.dis || s.calm || s.at9 || s.sneak && !s.found || s.snp || s.roe === 'hold' || (s.roe === 'ambush' || s.roe === 'stealth') && !s.found && t - s.contactT > 9;
const sees = (sim, x, y, z, h) => M.los(x, y, z, h.x, h.y, h.z) >= 0 && !(M.smokes.length && M.smokeOn(x, z, h.x, h.z));
const drop = m => { m.a12 = 0; m.burst = 0; m.fcA = -9; if (m.tgt && m.tgt.state !== 'ok') m.tgt = null; };
S.airEnd12 = function () { if (!this.sh12?.length) return; const h = this.lz12; for (const m of this.sh12) { drop(m); if (h && m.state === 'ok' && !m.goal) m.face = Math.atan2(h[0] - m.x, h[1] - m.z); } this.sh12 = []; for (const a of this.armor) a.air12 = null; };
S.airFire12 = function (h, dt) {
  const t = this.t, on = (h.st === 'in' || h.st === 'hover' || h.st === 'out' && t - (h.out12 ??= t) < 4) && !this.over && !this.learn && h.x > 2 && h.z > 2 && h.x < M.MW - 2 && h.z < M.MD - 2; h.z12 = (h.z12 || 0) * Math.exp(-dt / A12.keep); this.lz12 = [h.tx, h.tz]; if (!on) return this.airEnd12();
  const nt = M.night ? A12.night : 1, B = body(h);
  if (t >= (h.ck12 || 0)) { h.ck12 = t + .4; const L = [];
    for (const m of this.men) { if (!m.side) continue; const s = m.s, k = free(m) && !(m.blind > t) && !(m.stn > t) && !(m.goal && m.goal.run >= 2) && !hid(s, t) && kind(m), d = k ? near(m, h) : 1e9, e = m.tgt?.state === 'ok' ? m.tgt : null; /* 코앞의 적과 싸우면 그대로, 멀리서 교전 중이면 셋 중 하나만 돌아선다 */
      if (!k || d > A12.rg[k] * nt || !m.a12 && (e && near(e, m) < 45 || (e || t - s.contactT < 8) && m.i % 3) || !sees(this, m.x, Y(m) + 1.5, m.z, h)) { if (m.a12) drop(m); continue; } L.push([d - (k === 'mg' ? 60 : 0) - (m.a12 ? 25 : 0), m]); }
    L.sort((a, b) => a[0] - b[0]); for (const [, m] of L.splice(A12.men)) if (m.a12) drop(m); for (const [, m] of L) if (!m.a12) { m.a12 = t + rnd(.4, 1.6) * (1.4 - clamp(m.s.skill || .5, 0, 1)); m.cd = Math.max(0, Math.min(m.cd || 0, .4)); m.burst = 0; } this.sh12 = L.map(q => q[1]);
    h.men12 = h.s.men.filter(m => m.state === 'rope'); }
  for (const m of this.sh12 || []) { if (!m.a12) continue; if (!free(m)) { drop(m); continue; } this.airMan12(h, B, m, dt); }
};
// 한 발마다: 위험이 오르고, 가끔 기체에 불꽃이 튄다
const round = (sim, h, k, d, q) => { const r = A12.rg[k]; h.z12 += A12.hz[k] * (1 - .6 * d / r) * (h.st === 'hover' ? 1 : .45) * q; if (k !== 'rifle') h.big12 = 1; h.sh12 = (h.sh12 || 0) + 1; if (Math.random() < (k === 'rifle' ? .05 : .16)) { const a = rnd(6.28); sim.fx.push({ k: 'arhit', x: h.x + Math.sin(a) * 1.3, y: h.y + rnd(-.4, 1.2), z: h.z + Math.cos(a) * 1.3, dx: Math.sin(a), dz: Math.cos(a), no: 1, r: .45 }); }
  if (h.sh12 > 7 && !h.say12 && h.st !== 'out') { h.say12 = 1; sim.rec(h.s, '피해', '헬기가 사격을 받고 있음', h.R); sim.hq(T.hq.sffire12, { name: T.pilot, vo: 'hp' }); } };
const over = (x0, y0, z0, X, Y1, Z) => { const q = 1.7; return [x0 + (X - x0) * q, y0 + (Y1 - y0) * q, z0 + (Z - z0) * q]; }; // 빗나간 탄은 하늘로 더 날아간다
S.airMan12 = function (h, B, m, dt) {
  const t = this.t, R = h.men12 || [], k = kind(m), T9 = m.i % 2 && R.length ? R.find(r => r.state === 'rope' && r.i % R.length === m.i % R.length) || R.find(r => r.state === 'rope') || B : B; m.tgt = T9; m.st = M.trenchG[M.ci(m.x, m.z)] || m.sup < .2 && m.i % 3 === 0 ? 0 : 1; m.act = T9 === B ? '헬기에 사격' : '강하 중인 적에 사격'; m.mv = 0; m.face = m.fcF = Math.atan2(T9.x - m.x, T9.z - m.z); m.fcA = t; const q = wrap(m.face - m.dir); m.dir += q * Math.min(1, dt * 7); m.off = Math.abs(q);
  if (m.reload > 0) { m.reload -= dt; if (m.reload <= 0) { m.mag = m.w.mag; m.mags--; } return; } if (m.mag <= 0) { if (m.mags > 0) m.reload = G.rel18(m.w, m.aim, null, 0); else drop(m); return; }
  m.cd -= dt; if (t < m.a12) return; if (m.burst > 0) { if ((m.bt -= dt) > 0) return; m.bt = 60 / m.w.rpm; m.burst--; m.mag--; m.fireT = t; this.stats.shots++; const y0 = Y(m) + (m.st ? .95 : 1.4), d = near(m, h), e = .5 + d * .018 * (1.5 - m.aim), P = over(m.x, y0, m.z, T9.x + rnd(-e, e), Y(T9) + 1 + rnd(-e, e), T9.z + rnd(-e, e)); this.fx.push({ k: 'shot', m, x: P[0], y: P[1], z: P[2], y0, air: 1, d }); round(this, h, k, d, 1 - m.sup * .8); if (!m.burst) m.cd = rnd(.9, 2.1) * (k === 'sr' ? 2 : 1); return; }
  if (m.cd > 0 || m.off > .25) return; m.burst = m.w.b[0] + rnd(m.w.b[1]) | 0; m.bt = 0;
};
// 헬기를 쏘는 동안에는 다른 생각과 사격을 쉬고, 걷던 병사는 멈춰 선다
const th0 = S.think; S.think = function (m) { if (m.a12 && free(m)) { this.mood(m); return; } return th0.call(this, m); };
const so0 = S.shoot; S.shoot = function (m, dt) { if (m.a12) return; return so0.call(this, m, dt); };
const mv0 = S.move; S.move = function (m, dt) { if (m.a12 && m.goal?.run < 2) { m.mv = 0; m.spd = 0; return; } return mv0.call(this, m, dt); };
// ---------- 차량 기관총: 장갑차는 포탑을 돌려 쏘고, 전차는 상부 기관총만 쏜다 ----------
// 약속: a.air12 = { x, y, z, t } 노리는 곳. 전차 모형은 상부 기관총을 그쪽으로 돌리고 총구 자리를 a.rmz12 = { x, y, z }로 적는다. a.noAir12면 쏘지 않는다
const at0 = S.armorTick; S.armorTick = function (dt) {
  const h = this.heli, t = this.t, on = h && (h.st === 'in' || h.st === 'hover' || h.st === 'out' && t - (h.out12 ?? t) < 4) && !this.over && !this.learn && h.x > 2 && h.z > 2 && h.x < M.MW - 2 && h.z < M.MD - 2, K = [];
  for (const a of this.armor) { if (a.bk) continue; const ok = on && a.state === 'ok' && !a.dummy && !a.noAir12 && !(t < a.stun), d = ok ? near(a, h) : 1e9; if (!ok || d > A12.rg.veh * (M.night ? A12.night : 1)) { a.air12 = null; continue; } if (!(t < (a.c12 || 0))) { a.c12 = t + .4; const busy = !a.tank && a.tgt?.state === 'ok' && near(a.tgt, a) < 55; a.ok12 = !busy && sees(this, a.x, M.h(a.x, a.z) + 2.6, a.z, h); } if (!a.ok12) { a.air12 = null; continue; } if (!a.air12) a.r12 = t + rnd(.6, 1.6); a.air12 = { x: h.x, y: h.y + .4, z: h.z, t }; if (!a.tank) { a.burst = 0; a.cd = Math.max(a.cd, .5); K.push([a, a.tur]); } }
  at0.call(this, dt); for (const [a, r] of K) { a.tur = r; a.burst = 0; } for (const a of this.armor) { if (a.air12 && a.state === 'ok') this.airVeh12(h, a, dt); else if (a.p12) { a.p12 = Math.abs(a.p12) < .02 ? 0 : a.p12 * Math.exp(-dt * 3); a.pit = a.p12; } }
};
S.airVeh12 = function (h, a, dt) {
  const t = this.t, y0 = M.h(a.x, a.z) + (a.tank ? 2.7 : 2.4), dx = a.air12.x - a.x, dz = a.air12.z - a.z, d = hyp(dx, dz), up = clamp(Math.atan2(a.air12.y - y0, d), -.1, 1.05), m = a.m12 ||= { n: 0, bt: 0, cd: 0, yaw: a.tur }, w = 1.15 * dt * (a.dmg ? .5 : 1), q = wrap(Math.atan2(dx, dz) - (a.tank ? m.yaw : a.tur)); if (a.tank) m.yaw = wrap(m.yaw + clamp(q, -w * 1.6, w * 1.6)); else { a.tur += clamp(q, -w, w); a.p12 = a.pit = (a.p12 || 0) + clamp(up - (a.p12 || 0), -w, w); }
  m.cd -= dt; if (t < a.r12 || Math.abs(q) > .1 || !a.tank && Math.abs(up - a.pit) > .12) return; if (m.n <= 0) { if (m.cd <= 0) { m.n = 6 + rnd(5) | 0; m.bt = 0; } return; } if ((m.bt -= dt) > 0) return; m.bt = a.tank ? .1 : .13; if (!--m.n) m.cd = rnd(1.5, 2.8) * (a.dmg ? 1.7 : 1); a.fireT = t;
  const z = a.tank ? a.rmz12 || { x: a.x + Math.sin(m.yaw) * 1.1, y: y0, z: a.z + Math.cos(m.yaw) * 1.1 } : null, e = .8 + d * .016, P = over(z?.x ?? a.x, z?.y ?? y0, z?.z ?? a.z, a.air12.x + rnd(-e, e), a.air12.y + rnd(-e, e), a.air12.z + rnd(-e, e)), o = z ? Object.assign(Object.create(a), { muz: new THREE.Vector3(z.x, z.y, z.z) }) : a; this.fx.push({ k: 'shot', m: o, x: P[0], y: P[1], z: P[2], y0, air: 1, d, big: 1 }); round(this, h, 'veh', d, a.v > .5 ? .6 : 1);
};
// 적 장갑차의 포신을 하늘로 올려 그린다
const dr0 = G.specDraw; if (dr0) G.specDraw = function (sim, ...a) { for (const q of sim.armor || []) if (q.p12 !== undefined && !q.tank && !q.bk) { const g = q.v12 ||= G.DP?.armor?.find(o => o?.a === q); if (g?.hull?.p?.gun) g.hull.p.gun.rotation.x = -(q.p12 || 0); } return dr0.call(this, sim, ...a); };
// ---------- 줄 그림 ----------
// 문 안쪽의 말린 줄을 밀어 던지면 풀리며 떨어지고, 바닥에 사려진다. 다 내리면 줄을 떨구고 떠난다
const N = 100, KK = 7, RR = .028, sm = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, gy = (x, z) => M.h(clamp(x, 1, M.MW - 1), clamp(z, 1, M.MD - 1)), DR = [];
const tube = mat => { const T3 = THREE, W = KK + 1, g = new T3.BufferGeometry(), P = new Float32Array((N + 1) * W * 3), Q = new Float32Array(P.length), U = new Float32Array((N + 1) * W * 2), I = []; for (let i = 0; i < N; i++) for (let k = 0; k < KK; k++) { const a = i * W + k, b = a + W; I.push(a, a + 1, b, b, a + 1, b + 1); } g.setAttribute('position', new T3.BufferAttribute(P, 3)); g.setAttribute('normal', new T3.BufferAttribute(Q, 3)); g.setAttribute('uv', new T3.BufferAttribute(U, 2)); g.setIndex(I); const l = new T3.Mesh(g, mat), c = l.c12 = new Float32Array((N + 1) * 3); l.frustumCulled = false; l.castShadow = l.receiveShadow = true;
  const t = [0, 0, 0], n = [1, 0, 0]; l.skin12 = () => { let v = 0; n[0] = 1; n[1] = n[2] = 0; for (let i = 0; i <= N; i++) { const a = Math.max(0, i - 1) * 3, b = Math.min(N, i + 1) * 3, o = i * 3; for (let e = 0; e < 3; e++) t[e] = c[b + e] - c[a + e]; const L = Math.hypot(...t) || 1; for (let e = 0; e < 3; e++) t[e] /= L; let d = n[0] * t[0] + n[1] * t[1] + n[2] * t[2]; for (let e = 0; e < 3; e++) n[e] -= t[e] * d; let m = Math.hypot(...n); if (m < .05) { n[0] = t[1]; n[1] = -t[0]; n[2] = .01; m = Math.hypot(...n) || 1; } for (let e = 0; e < 3; e++) n[e] /= m; const q = [t[1] * n[2] - t[2] * n[1], t[2] * n[0] - t[0] * n[2], t[0] * n[1] - t[1] * n[0]]; if (i) v += Math.hypot(c[o] - c[o - 3], c[o + 1] - c[o - 2], c[o + 2] - c[o - 1]); for (let k = 0; k < W; k++) { const u = k / KK * 6.28318, C = Math.cos(u), Sn = Math.sin(u), j = i * W + k; for (let e = 0; e < 3; e++) { const w = n[e] * C + q[e] * Sn; Q[j * 3 + e] = w; P[j * 3 + e] = c[o + e] + w * RR; } U[j * 2] = k / KK * 2; U[j * 2 + 1] = v * 9; } } for (const k of ['position', 'normal', 'uv']) g.attributes[k].needsUpdate = true; }; return l; };
// 떨어지는 줄: i번째 줄(0 오른쪽, 1 왼쪽), u 던진 뒤 지난 시간
const pose = (l, h, i, u, t) => { const c = l.c12, sd = i ? 1 : -1, C = Math.cos(h.dir), Sn = Math.sin(h.dir), ax = h.x + C * 1.3 * sd, az = h.z - Sn * 1.3 * sd, top = h.y + 1.18, g0 = gy(ax, az) + RR, L = top - g0, all = L + 1.9, v = Math.max(0, u - .1), k0 = .5 * (L - .93 - 2.2 * A12.fall) / (A12.fall * A12.fall / 2), by = Math.max(g0, h.y + .25 - (u > .1 ? 2.2 * v + k0 * v * v : 0)), dn = by <= g0 + .001; if (dn) l.dn12 ??= u; const a = dn ? u - l.dn12 : 0;
  const out = .72 + .58 * sm(-.12, .3, u) + (dn ? 0 : .3 * Math.sin(Math.min(1, v / A12.fall) * 3.14)), bx = h.x + C * out * sd, bz = h.z - Sn * out * sd, D = Math.max(.3, top - by), wv = dn ? .16 * Math.exp(-3 * a) : .2 * Math.min(1, D / 4); let low = top; for (const m of h.s.men) if (m.state === 'rope' && hyp(m.x - ax, m.z - az) < .9) low = Math.min(low, Y(m) + .2); const E = Math.max(.01, low - g0), am = Math.min(.3, E * .06) * (dn ? sm(0, 1, a) : 0), gk = dn ? sm(0, .4, a) : 0;
  for (let j = 0; j <= N; j++) { const s = j / N * all, o = j * 3; if (s <= D) { const f = s / D, y = top - s, w = Math.sin(f * 3.14), q = clamp((low - y) / E, 0, 1), e = q * q * am; c[o] = ax + (bx - ax) * f + w * wv * Math.sin(f * 11 + u * 9 + i) + e * (Math.sin(t * 1.3 + i * 1.7 + q * 3.4) + .5); c[o + 1] = y; c[o + 2] = az + (bz - az) * f + w * wv * Math.cos(f * 9 - u * 8) + e * Math.cos(t * 1.1 + q * 2.6); } else { const q = s - D, A = q / .2, r = .19 * (1 - gk) + (.1 + .16 * Math.min(1, q / 1.9)) * gk, px = bx + Math.sin(A + i) * r, pz = bz + Math.cos(A + i) * r; c[o] = px; c[o + 2] = pz; c[o + 1] = Math.max(gy(px, pz) + RR, by + (Math.sin(q * 5) * .05 + q / all * .16) * (1 - gk) + q * .012 * gk); } } l.skin12(); };
const clean = (scene, t) => { for (let i = DR.length; i--;) { const d = DR[i]; if (d.sc !== scene || t < d.t || i < DR.length - 6) { d.l.removeFromParent(); d.l.geometry.dispose(); DR.splice(i, 1); } } };
G.ropes12 = (h, scene, t, mat) => {
  clean(scene, t);
  if (h.st === 'hover' && h.rp12 !== undefined) { h.rp ||= [0, 1].map(() => { const l = tube(mat()); scene.add(l); return l; }); h.rp.forEach((l, i) => pose(l, h, i, t - h.rp12 - i * A12.gap, t)); }
  else if (h.rp && h.st === 'out') { h.rp.forEach((l, i) => loose(l, h, i, t, scene)); h.rp = null; }
  fall12(t); };
// 놓아 버린 줄: 마디마다 무게와 길이, 땅의 마찰을 계산한다. 위 고리가 풀리면 위쪽이 헬기 쪽으로 휘며 내려와 땅에 구불구불 쌓이고, 전투가 끝날 때까지 남는다
const DT = 1 / 120;
const loose = (l, h, i, t, sc) => { const c = l.c12, n = N + 1, d = { l, h, i, t, sc, on: 1, n: 0, rt: t + .12 + i * .3, v: new Float32Array(n * 3), q: new Float32Array(n * 3), L: new Float32Array(N), B: new Float32Array(N), g: new Uint8Array(n), up: new Float32Array(n), ph: rnd(6.28) }, len = (a, b) => Math.hypot(c[a * 3] - c[b * 3], c[a * 3 + 1] - c[b * 3 + 1], c[a * 3 + 2] - c[b * 3 + 2]);
  for (let j = 0; j < N; j++) { d.L[j] = len(j, j + 1); if (j < N - 1) d.B[j] = Math.min(len(j, j + 2), (d.L[j] + len(j + 1, j + 2)) * .9); } for (let j = 0; j <= N; j++) if (c[j * 3 + 1] < gy(c[j * 3], c[j * 3 + 2]) + RR + .05) d.g[j] = 1; DR.push(d); };
const pull = (c, g, a, b, L, k) => { const x = c[b] - c[a], y = c[b + 1] - c[a + 1], z = c[b + 2] - c[a + 2], m = Math.sqrt(x * x + y * y + z * z) || 1e-4; if (k < 0) { if (m >= L) return; k = -k; } else if (m < L) k *= .6; const e = (m - L) / m * k, A = g[a / 3] ? .08 : 1, B = g[b / 3] ? .08 : 1, u = e * A / (A + B), w = e * B / (A + B); c[a] += x * u; c[a + 1] += y * u; c[a + 2] += z * u; c[b] -= x * w; c[b + 1] -= y * w; c[b + 2] -= z * w; };
const tick = (d, t) => { const c = d.l.c12, { v, q, L, B, g, h } = d, pin = t < d.rt, sd = d.i ? 1 : -1, C = Math.cos(h.dir), Sn = Math.sin(h.dir); let mv = 0;
  if (!pin && !d.go) { d.go = 1; for (let j = 0; j <= N; j++) { if (g[j]) continue; const f = Math.pow(1 - j / N, 2), o = j * 3; v[o] += (Sn * 1.9 + C * sd * .7) * f; v[o + 2] += (C * 1.9 - Sn * sd * .7) * f; } }
  for (let j = 0; j <= N; j++) { const o = j * 3; q[o] = c[o]; q[o + 1] = c[o + 1]; q[o + 2] = c[o + 2]; if (!g[j]) { const a = 2.2 * Math.sin(j * .33 + t * 2.3 + d.ph), b = 2.2 * Math.cos(j * .27 - t * 1.9 + d.ph * 2); v[o] += a * DT; v[o + 2] += b * DT; } v[o + 1] -= 9.8 * DT; for (let e = 0; e < 3; e++) { v[o + e] *= .9985; c[o + e] += v[o + e] * DT; } }
  for (let it = 0; it < 14; it++) { if (pin) { c[0] = h.x + C * 1.3 * sd; c[1] = h.y + 1.18; c[2] = h.z - Sn * 1.3 * sd; } for (let j = it & 1 ? N - 1 : 0; j >= 0 && j < N; j += it & 1 ? -1 : 1) { const o = j * 3; pull(c, g, o, o + 3, L[j], 1); if (j < N - 1) pull(c, g, o, o + 6, B[j], -.25); } }
  for (let j = 0; j <= N; j++) { const o = j * 3, y = gy(c[o], c[o + 2]) + RR; if (c[o + 1] <= y + d.up[j]) { if (!g[j]) { g[j] = 1; let k = 0; for (let e = 0; e <= N; e++) if (g[e] && Math.abs(e - j) > 2 && Math.abs(c[e * 3] - c[o]) < RR * 2 && Math.abs(c[e * 3 + 2] - c[o + 2]) < RR * 2) k = Math.max(k, d.up[e] + RR * 1.7); d.up[j] = Math.min(k, RR * 6); } c[o + 1] = y + d.up[j]; } else if (c[o + 1] > y + d.up[j] + .12) g[j] = 0;
    for (let e = 0; e < 3; e++) v[o + e] = (c[o + e] - q[o + e]) / DT; if (g[j]) { v[o] *= .8; v[o + 2] *= .8; v[o + 1] = Math.min(0, v[o + 1]); } mv = Math.max(mv, Math.abs(v[o]), Math.abs(v[o + 1]), Math.abs(v[o + 2])); }
  return mv; };
const fall12 = t => { for (const d of DR) { if (!d.on) continue; const n = Math.min(30, Math.floor((t - d.t) / DT) - d.n); if (n <= 0) continue; let m = 0; for (let k = 0; k < n; k++) m = tick(d, d.t + (d.n + k) * DT); d.n += n; d.l.skin12(); if (d.n > 900 || d.n > 320 && m < .05) { d.on = 0; d.h = null; } } };
const dw0 = G.specDraw; if (dw0) G.specDraw = function (sim, scene, ...a) { const r = dw0.call(this, sim, scene, ...a); if (!sim.heli && DR.length) { clean(scene, sim.t); fall12(sim.t); } return r; };
})(window);
