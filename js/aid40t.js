// 12.1 부상자에게 끝까지 가기, 물건과 겹치지 않기 (이름 끝 40t)
(function (G) {
const M = G.M, S = G.Sim.prototype, hyp = Math.hypot, near = (a, b) => hyp(a.x - b.x, a.z - b.z), ci = M.ci;
// ---------- 부상자에게 닿기: 벽, 문, 담 옆에 쓰러진 사람도 손이 닿는 자리를 골라 간다 ----------
// 옛 방식은 부상자의 동쪽 0.8m로만 갔다. 그 자리가 벽이면 1.3m 안에 들지 못해 코앞에 계속 서 있었다
const C = G.AID40T = { arm: 1.3, far: 2.6, still: 2.5, cap: 40, rest: 14 };
const touch = (m, v) => { const a = M.bld[ci(m.x, m.z)], b = M.bld[ci(v.x, v.z)]; if (a !== b && a >= 0 && b >= 0) return false; const d = near(m, v), n = Math.ceil(d / .3); for (let i = 1; i < n; i++) { const k = i / n; if (d * (1 - k) < .55) break; if (!M.walk[ci(m.x + (v.x - m.x) * k, m.z + (v.z - m.z) * k)]) return false; } return true; };
const spots = (m, v) => { const L = []; for (const r of [.8, 1.1, 1.6]) for (let i = 0; i < 12; i++) { const a = i * .5236, p = { x: v.x + Math.sin(a) * r, z: v.z + Math.cos(a) * r }; if (p.x < 2 || p.z < 2 || p.x > M.MW - 3 || p.z > M.MD - 3 || !M.walk[ci(p.x, p.z)] || G.in40t?.(p.x, p.z) || !touch(p, v)) continue; p.s = near(m, p) * .25 + r * 2; L.push(p); } return L.sort((a, b) => a.s - b.s); };
const next = (m, v, q) => { while (q.L.length && q.n < 5) { const p = q.L.shift(); if (q.U.some(u => hyp(u.x - p.x, u.z - p.z) < .7)) continue; q.U.push(p); const P = M.path(m.x, m.z, p.x, p.z), e = P[P.length - 1]; if (near(m, p) < 1.2 && touch(m, p) || e && hyp(e[0] - p.x, e[1] - p.z) < .6) { q.n++; return p; } } return null; };
// 1 닿음, 0 가는 중. 길이 막혔으면 다른 대원에게 넘긴다
S.near40t = function (m, v) {
  const t = this.t, k = m.task, d = near(m, v); let q = k.a40t; if (d <= C.arm && touch(m, v)) { k.a40t = null; return 1; }
  if (!q || hyp(q.vx - v.x, q.vz - v.z) > 1.2) { q = k.a40t = { vx: v.x, vz: v.z, n: 0, U: [], L: spots(m, v), t0: t, mt: t, mx: m.x, mz: m.z }; q.p = next(m, v, q); }
  if (m.goal && /수류탄|폭|패닉|차량/.test(m.why || '')) { q.mt = t; return 0; } // 몸을 피하는 중
  if (hyp(m.x - q.mx, m.z - q.mz) > .7) { q.mx = m.x; q.mz = m.z; q.mt = t; }
  const lost = t - q.mt > C.still || t - q.t0 > C.cap; if (q.p && !lost) {
    if (hyp(m.x - q.p.x, m.z - q.p.z) < .45) { if (d < 2) { k.a40t = null; return 1; } } else if (!m.goal || hyp(m.goal.x - q.p.x, m.goal.z - q.p.z) > .3) { if (m.lock || m.cl || m.cb && m.cb.ph % 2) return 0; m.hold = 0; m.win = null; m.goal = { x: q.p.x, z: q.p.z, run: 2 }; m.path = null; m.why = m.act; } return 0;
  }
  if (d < C.far && touch(m, v) || d < 3.6 && (v.no40t || 0) > 1) { k.a40t = null; return 1; } // 더 붙지 못해도 손을 뻗어 치료한다
  m.goal = m.path = null; q.mt = t; q.p = t - q.t0 > C.cap ? null : next(m, v, q); if (q.p) return 0;
  // 이 대원은 갈 수 없다. 잠시 빼고 다른 대원이 바로 이어서 간다
  v.no40t = (v.no40t || 0) + 1; m.no40t = t + C.rest; m.task = m.anim = null; v.help = null; v.skip = 0; if (!m.side) { this.shout(m, '이쪽은 막혔어! 누가 좀 가 줘!', .9); this.rec(m.s, '자체 판단', `${G.josa(m.name, '이', '가')} ${v.name}에게 갈 길이 막혀 다른 대원이 감`); }
  if (v.no40t > 2) { const w = M.nearWalk(m.x + (v.x - m.x) * .5, m.z + (v.z - m.z) * .5), o = this.free9(v.x, v.z); if (o && hyp(o[0] - v.x, o[1] - v.z) < 6) { v.x = o[0]; v.z = o[1]; } else if (d < 6) { v.x = w[0]; v.z = w[1]; } } /* 사방이 막힌 틈에 쓰러졌으면 트인 곳으로 기어 나온 것으로 본다 */
  return 0;
};
const aid0 = S.aid; S.aid = function (s, l, hot) {
  if (!s.side) { const t = this.t; if (t < (s.aidT || 0)) for (const v of this.men) { const k = v.help?.task; if (!v.side && v.state === 'down' && !v.stable && k?.v === v && v.help.s === s && !k.ord) { k.ord = 1; v.help.hold = 0; } } /* 이미 가던 대원도 새 명령을 받은 것으로 친다 */ const L = l.filter(m => !(m.no40t > t)); if (L.length) l = L; } return aid0.call(this, s, l, hot);
};
// ---------- 물건과 겹치지 않기 ----------
// 추가 목표처럼 전투 중에 놓이는 물건의 모양을 그대로 재서(0.25m 칸) 병사가 그 안에 서지 않게 한다. 모형이 바뀌면 저절로 다시 잰다
// 다른 파일에서 물건을 더 놓으면 G.solid40t(물건)만 부르면 된다. 지나갈 수 있는 부분은 userData.pass40t = true
const W4 = M.MW * 4, key = (x, z) => (x * 4 | 0) + (z * 4 | 0) * W4, R = .3; let L = [], F = new Set(), old = new Map();
const H = G.THREE || THREE, V = new H.Vector3(), V2 = new H.Vector3(), V3 = new H.Vector3(), M4 = new H.Matrix4(), M5 = new H.Matrix4();
const meshes = o => { let n = 0; const A = []; o.traverse(c => { if (c.isMesh && c.geometry) { n += 1 + (c.count || 0); for (let p = c; p; p = p.parent) if (p.userData.pass40t) return; A.push(c); } }); return [n, A]; };
const LO = .3, HI = 1.6;
const scan = (e, A) => {
  e.o.updateWorldMatrix(true, true); const C = e.C = new Set(), put = (x, y, z) => { const g = M.h(x, z); if (y > g + LO && y < g + HI) C.add(key(x, z)); };
  for (const m of A) { const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, n = m.isInstancedMesh ? m.count : 1; for (let i = 0; i < n; i++) { if (m.isInstancedMesh) { m.getMatrixAt(i, M5); M4.multiplyMatrices(m.matrixWorld, M5); } else M4.copy(m.matrixWorld);
    const el = M4.elements, sx = hyp(el[0], el[1], el[2]), sy = hyp(el[4], el[5], el[6]), sz = hyp(el[8], el[9], el[10]), D = [(b.max.x - b.min.x) * sx, (b.max.y - b.min.y) * sy, (b.max.z - b.min.z) * sz].sort((a, b) => a - b), pos = g.attributes.position, tri = (g.index ? g.index.count : pos.count) / 3;
    if (!(D[2] > .12)) continue;
    // 상자처럼 작은 것은 겉 상자로, 천막처럼 크거나 기둥이 선 것은 면을 따라 잰다
    if (D[1] < 1.1 && D[2] < 2.6 || D[0] < .25 && D[2] < 3) { const k = [Math.ceil((b.max.x - b.min.x) * sx / .2) + 1, Math.ceil((b.max.y - b.min.y) * sy / .3) + 1, Math.ceil((b.max.z - b.min.z) * sz / .2) + 1]; for (let u = 0; u <= k[0]; u++) for (let v = 0; v <= k[1]; v++) for (let w = 0; w <= k[2]; w++) { V.set(b.min.x + (b.max.x - b.min.x) * u / k[0], b.min.y + (b.max.y - b.min.y) * v / k[1], b.min.z + (b.max.z - b.min.z) * w / k[2]).applyMatrix4(M4); put(V.x, V.y, V.z); } continue; }
    const st = Math.max(1, Math.ceil(tri / 6000)); for (let j = 0; j < tri; j += st) { const I = q => g.index ? g.index.getX(j * 3 + q) : j * 3 + q; V.fromBufferAttribute(pos, I(0)).applyMatrix4(M4); V2.fromBufferAttribute(pos, I(1)).applyMatrix4(M4); V3.fromBufferAttribute(pos, I(2)).applyMatrix4(M4); const n1 = Math.min(60, Math.ceil(Math.max(V.distanceTo(V2), V.distanceTo(V3), V2.distanceTo(V3)) / .2)) || 1; for (let u = 0; u <= n1; u++) for (let w = 0; w <= n1 - u; w++) { const p = u / n1, q = w / n1, r = 1 - p - q; put(V.x * p + V2.x * q + V3.x * r, V.y * p + V2.y * q + V3.y * r, V.z * p + V2.z * q + V3.z * r); } }
  } }
};
const merge = () => { for (const [k, v] of old) M.walk[k] = v; old = new Map(); F = new Set(); for (const e of L) { const N = new Map(); let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const k of e.C) { F.add(k); const x = k % W4, z = k / W4 | 0, q = (x >> 2) + (z >> 2) * M.MW; N.set(q, (N.get(q) || 0) + 1); a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, z); d = Math.max(d, z); } e.B = [a / 4 - 1, b / 4 + 1.25, c / 4 - 1, d / 4 + 1.25]; for (const [q, n] of N) if (n >= 6 && M.walk[q] && M.bld[q] < 0 && !old.has(q)) { old.set(q, M.walk[q]); M.walk[q] = 0; } } };
G.solid40t = (o, g) => { if (!o || L.some(e => e.o === o)) return; L.push({ o, g, n: -1, C: new Set(), B: [1, 0, 1, 0], nx: 0 }); };
const hit = (x, z, r = R) => { if (!F.size) return null; let X = 0, Z = 0, n = 0; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const a = (x * 4 | 0) + i, b = (z * 4 | 0) + j; if (!F.has(a + b * W4)) continue; const dx = x - Math.max(a / 4, Math.min(x, (a + 1) / 4)), dz = z - Math.max(b / 4, Math.min(z, (b + 1) / 4)), d = hyp(dx, dz); if (d >= r) continue; n++; const cx = x - (a + .5) / 4, cz = z - (b + .5) / 4, l = hyp(cx, cz) || .01; X += cx / l * (r - d); Z += cz / l * (r - d); } return n ? [X, Z] : null; };
G.in40t = (x, z, r) => !!hit(x, z, r);
const free = (x, z, tx = x, tz = z) => { let b = null, bs = 1e9; for (let r = .2; r < 4.2; r += .2) { for (let i = 0, n = 10 + r * 6 | 0; i < n; i++) { const a = i / n * 6.283, p = [x + Math.sin(a) * r, z + Math.cos(a) * r]; if (!M.walk[ci(...p)] || hit(...p, R + .05)) continue; const s = r * 2 + hyp(p[0] - tx, p[1] - tz) * .5; if (s < bs) { bs = s; b = p; } } if (b && r > .8) break; } return b; };
G.free40t = free;
const tick = (sim, dt) => {
  const t = sim.t, g = sim.op16; if (g?.o && !g.in29c) G.solid40t(g.o, g); for (const c of sim.so?.tg || []) if (c.o) G.solid40t(c.o, c); if (sim.so?.rd?.o && sim.so.rd.st === 'lie') G.solid40t(sim.so.rd.o, sim.so.rd); if (!L.length) return;
  let ch = 0; for (const e of L) { if (t < e.nx) continue; e.nx = t + (e.ok > 4 ? 6 : .5); const [n, A] = meshes(e.o); if (n === e.n) { e.ok = (e.ok || 0) + 1; continue; } e.n = n; e.ok = 0; scan(e, A); ch = 1; } if (ch) { merge(); for (const e of L) spot(e); }
  if (!F.size) return; for (const m of sim.men) { if (m.state !== 'ok' && m.state !== 'down' || m.up > 1 || m.fl || m.drag) continue; if (!L.some(e => m.x > e.B[0] && m.x < e.B[1] && m.z > e.B[2] && m.z < e.B[3])) continue;
    const v = hit(m.x, m.z); if (!v) { m.o40t = null; continue; } const q = m.goal; if (q && hyp(q.x - m.x, q.z - m.z) < .9) m.goal = m.path = null; // 거의 다 왔으면 물건에 기대 비비지 않고 선다
    const i = F.has(key(m.x, m.z)); let o = m.o40t; if (i && !o) o = m.o40t = free(m.x, m.z); let dx, dz; if (o) { dx = o[0] - m.x; dz = o[1] - m.z; } else [dx, dz] = v; const l = hyp(dx, dz); if (l < .02) { m.o40t = null; continue; } const s = Math.min(l, (i ? 2.4 : 1) * dt), x = m.x + dx / l * s, z = m.z + dz / l * s; if (o || M.walk[ci(x, z)]) { m.x = x; m.z = z; } }
};
// 문서를 찾거나 C4를 붙이는 자리는 물건 바로 옆이다
const spot = e => { const g = e.g; if (!g?.p || !e.C.size) return; const a0 = Math.atan2(g.p.x - g.x, g.p.z - g.z); let b = null, bs = 1e9; for (let i = 0; i < 24; i++) { const a = a0 + (i & 1 ? -1 : 1) * (i + 1 >> 1) * .2618; for (let r = .3; r < 5; r += .15) { const x = g.x + Math.sin(a) * r, z = g.z + Math.cos(a) * r; if (!M.walk[ci(x, z)] || hit(x, z, R + .1)) continue; const s = r + Math.abs(a - a0) * .35; if (s < bs) { const P = M.path(g.p.x, g.p.z, x, z), q = P[P.length - 1]; if (!q || hyp(q[0] - x, q[1] - z) < .6) { bs = s; b = [x, z]; } } break; } } if (b) { g.p.x = b[0]; g.p.z = b[1]; } };
const go0 = S.go; S.go = function (m, x, z, ...a) { if (F.size && hit(x, z)) { const p = free(x, z, m.x, m.z); if (p) [x, z] = p; } return go0.call(this, m, x, z, ...a); };
const gr0 = S.gearUp; S.gearUp = function (...a) { for (const [k, v] of old) M.walk[k] = v; old = new Map(); L = []; F = new Set(); return gr0.apply(this, a); };
const st0 = S.step; S.step = function (dt) { const r = st0.call(this, dt); if (!this.over) tick(this, dt); return r; };
G.dbg40t = () => ({ L, F, old });
})(window);
