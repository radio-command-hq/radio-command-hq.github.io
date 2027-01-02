// 11.29 차량과 사람이 겹치지 않게: 차가 다가오면 병사가 옆으로 비켰다가 제자리로 돌아간다. 분대의 명령은 건드리지 않는다.
// 비킬 수 없는 부상자와 교전 중인 병사는 트럭이 돌아가거나 멈춰서 기다린다. 건물과는 길찾기(js/map.js의 drive)에서 거리를 둔다
(function (G) {
const M = G.M, S = G.Sim.prototype, hyp = Math.hypot, T9 = G.TRUCK29 = { see: 15, side: 1.25, room: 2.1 }; if (!M) return;
const SZ = { t: [3.5, 1.25], c: [3.5, 1.3], a: [3.6, 1.45] };
const cars = sim => { const L = []; for (const k of sim.trucks || []) if (k.st !== 'dead') L.push([k, SZ.t, 'path']); for (const k of sim.conv || []) if (k.st !== 'dead') L.push([k, SZ.c]); const g = sim.byId?.ap?.hw; if (g && g.st !== 'dead' && g.x !== undefined) L.push([g, SZ.a]); for (const k of sim.tks || []) if (k.st === 'ok') L.push([k, SZ.a, 'path']); for (const a of sim.armor || []) if (a.state === 'ok' && !a.bk && !a.dummy && a.P) L.push([a, SZ.a, 'path']); /* 12.1 시나리오 기갑 부대와 부서진 차량도 병사와 겹치지 않는다 */ for (const k of sim.col || []) if (k.x > 0) L.push([k, SZ.a]); for (const [A, z] of [[sim.trucks, SZ.t], [sim.conv, SZ.c], [sim.tks, SZ.a]]) for (const k of A || []) if (k.st === 'dead' && k.x > 0) L.push([(k.wk40t ||= { x: k.x, z: k.z, dir: k.dir, v: 0 }), z]); if (g && g.st === 'dead' && g.x > 0) L.push([(g.wk40t ||= { x: g.x, z: g.z, dir: g.dir || 0, v: 0 }), SZ.a]); return L; };
// 차가 앞으로 갈 길의 점들
const ahead = (k, key) => { const R = [[k.x, k.z]]; let left = T9.see, x = k.x, z = k.z; if (key && k[key]?.length) for (const p of k[key]) { const d = hyp(p[0] - x, p[1] - z); if (d >= left) { R.push([x + (p[0] - x) * left / d, z + (p[1] - z) * left / d]); left = 0; break; } R.push(p); left -= d; x = p[0]; z = p[1]; } else R.push([x + Math.sin(k.dir) * left, z + Math.cos(k.dir) * left]); return R; };
const seg = (m, P) => { let b = 1e9, o = null; for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], dx = P[i][0] - ax, dz = P[i][1] - az, n = dx * dx + dz * dz; if (n < .01) continue; const u = Math.max(0, Math.min(1, ((m.x - ax) * dx + (m.z - az) * dz) / n)), px = ax + dx * u, pz = az + dz * u, d = hyp(m.x - px, m.z - pz); if (d < b) { b = d; const l = Math.sqrt(n); o = { d, px, pz, nx: dz / l, nz: -dx / l }; } } return o; };
const busy = (sim, m) => m.sup > .25 || m.tgt && sim.t - m.s.contactT < 5 || sim.t - m.s.contactT < 4 && M.coverAt(m.x, m.z, m.s.thr?.x ?? m.x, m.s.thr?.z ?? m.z) > .3;
const still = m => m.state === 'down' && !m.drag && !m.goal;
S.tkBlock29 = function (k) { const L = this.men.filter(m => !m.side && hyp(m.x - k.x, m.z - k.z) > 3.5 && (still(m) || m.state === 'ok' && busy(this, m) && !m.goal)).map(m => [m.x, m.z]); return L.length ? L : undefined; };
// 모퉁이를 가로지르다 벽에 닿지 않으면 멀리서, 아니면 길의 점 가까이까지 가서 돈다
S.tkNear29 = function (k) { const q = k.path[1]; if (!q) return 5; const d = hyp(q[0] - k.x, q[1] - k.z), n = Math.ceil(d); for (let i = 1; i <= n; i++) { const x = k.x + (q[0] - k.x) * i / n, z = k.z + (q[1] - k.z) * i / n, a = Math.atan2(q[0] - k.x, q[1] - k.z), c = Math.cos(a) * 1.7, s = Math.sin(a) * 1.7; for (const v of [-1, 0, 1]) if (M.bld[M.ci(x + c * v, z - s * v)] >= 0) return 2; } return 5; };
const yieldTo = (sim, m, o) => { const t = sim.t, sd = (m.x - o.px) * o.nx + (m.z - o.pz) * o.nz >= 0 ? 1 : -1; for (const v of [sd, -sd]) for (const r of [3, 3.8]) { const x = o.px + o.nx * v * r, z = o.pz + o.nz * v * r, k = M.ci(x, z); if (!M.walk[k] || M.bld[k] >= 0 || x < 3 || z < 3 || x > M.MW - 3 || z > M.MD - 3) continue; if (!m.yb29) m.yb29 = { x: m.x, z: m.z, mv: !!m.goal, st: m.s.step, hold: m.hold }; m.y29 = t; m.hold = 0; m.goal = m.path = null; m.st = 0; sim.go(m, x, z, 2, '차량에 길을 비켜 주는 중'); m.yg29 = m.goal; return true; } return false; };
const this9 = (sim, m, x, z) => { sim.go(m, x, z, 2, '트럭에서 물러서는 중'); m.yg29 = m.goal; };
const tick = (sim, dt) => {
  const t = sim.t, V = cars(sim); if (!V.length) return; const slow = !(t < (sim.tk29t || 0)); if (slow) sim.tk29t = t + .25;
  for (const [k, [hl, hw], key] of V) {
    const mv = Math.abs(k.v || 0) > .25 || key && k[key]?.length && !['park', 'wait', 'base', 'load'].includes(k.st), own = k.nm && k.side ? 1 : 0, sn = Math.sin(k.dir), cs = Math.cos(k.dir);
    if (slow) { k.near29 = sim.men.filter(m => m.state !== 'dead' && m.state !== 'ride' && Math.abs(m.x - k.x) < T9.see + 5 && Math.abs(m.z - k.z) < T9.see + 5 && !(m.up > 1)); k.pv29 = mv ? ahead(k, key) : null; }
    const truck = sim.trucks?.includes(k); let stop = 99;
    // 서 있던 트럭이 떠날 때는 둘레의 병사가 먼저 물러서고, 그다음에 움직인다
    if (truck) { if (mv && !k.was29) k.dep29 = t; k.was29 = mv; } const dep = truck && mv && t - (k.dep29 ?? -99) < 7;
    for (const m of k.near29 || []) {
      if (m.state !== 'ok' && m.state !== 'down') continue; const X = m.x - k.x, Z = m.z - k.z, u = X * sn + Z * cs, v = X * cs - Z * sn, ok = m.state === 'ok';
      if (dep && ok && !m.side) { const d = hyp(X, Z); if (d < 4.4) { stop = 0; if (slow && !m.task && !m.panic && !(t - (m.y29 ?? -99) < 1.5 && m.goal)) { const a0 = Math.atan2(X, Z); for (const a of [a0, a0 + .7, a0 - .7, a0 + 1.4, a0 - 1.4]) { const x = k.x + Math.sin(a) * 6, z = k.z + Math.cos(a) * 6; if (!M.walk[M.ci(x, z)] || M.bld[M.ci(x, z)] >= 0) continue; m.yb29 ||= { x, z, mv: !!m.goal, st: m.s.step, hold: m.hold }; m.y29 = t; m.hold = 0; m.goal = m.path = null; m.st = 0; this9(sim, m, x, z); break; } } } }
      else if (slow && mv && (m.side ? 1 : 0) === own && u > -hl) { const o = seg(m, k.pv29); if (o && o.d < T9.side + (ok ? 1.1 : .5)) {
        if (ok && !m.panic && !m.task && !m.cl && !(busy(sim, m) && u > 5)) { if (!(t - (m.y29 ?? -99) < 1.2 && m.goal)) yieldTo(sim, m, o); }
        if (truck && (still(m) || ok && busy(sim, m) && !m.goal) && u > 0 && u < 14) { if (!(t - (k.av29 ?? -99) < 9)) { k.av29 = t; const e = k.path[k.path.length - 1], A = sim.tkBlock29(k); if (e && A) { const P = M.drive(k.x, k.z, e[0], e[1], A); if (P.length > 1) { k.path = P.slice(1); k.pv29 = ahead(k, key); } } } const o2 = seg(m, k.pv29); if (o2 && o2.d < T9.side + .5) stop = Math.min(stop, u < hl + 3 ? 0 : 2); }
      } }
      if (truck && mv && ok && u > 0 && u < hl + 2.6 && Math.abs(v) < hw + .35) stop = Math.min(stop, u < hl + 1.2 ? 0 : 1.6);
      // 차체 안으로 들어온 사람은 옆으로 비켜선다
      if (ok && !m.cl && Math.abs(u) < hl + .25 && Math.abs(v) < hw + .35) { const q = Math.min(3.4 * dt, .3), lv = hw + .35 - Math.abs(v), lu = hl + .25 - Math.abs(u), a = v >= 0 ? 1 : -1, b = u >= 0 ? 1 : -1, W = [[cs * a, -sn * a, lv], [-cs * a, sn * a, lv + Math.abs(v) * 2], [sn * b, cs * b, lu + (Math.abs(k.v || 0) > .3 && u > 0 ? 9 : 0)], [-sn * b, -cs * b, lu + Math.abs(u) * 2]].sort((a, b) => a[2] - b[2]); for (const [dx, dz, ov] of W) { if (G.tk32 && G.tk32(m, dx, dz, ov, k, sn, cs, u, v, hl, hw, dt)) break; const x = m.x + dx * Math.max(q, .25), z = m.z + dz * Math.max(q, .25); if (M.walk[M.ci(x, z)]) { m.x += dx * q; m.z += dz * q; break; } } }
    }
    // 좁은 데서 도는 동안 차체가 벽에 닿으면 벽에서 떨어지는 쪽으로 조금씩 밀린다
    if (truck && mv) { let px = 0, pz = 0, n = 0; for (const u of [-3.4, -1.8, 0, 1.8, 3.4]) for (const v of [-1.3, 1.3]) { const x = k.x + sn * u + cs * v, z = k.z + cs * u - sn * v; if (M.bld[M.ci(x, z)] >= 0) { px += k.x - x; pz += k.z - z; n++; } } if (n) { const l = hyp(px, pz) || 1, q = 2.2 * dt, x = k.x + px / l * q, z = k.z + pz / l * q; if (l > .1 && M.walk[M.ci(x, z)] && M.bld[M.ci(x, z)] < 0) { k.x = x; k.z = z; } } }
    if (truck) { if (stop < 1 && mv) { k.hs29 = (k.hs29 || 0) + dt; } else if (stop > 5) k.hs29 = 0;
      // 오래 막히면: 부대 가까이면 그 자리에 세워 나눠 주고, 아니면 아주 천천히 지난다
      if (k.hs29 > 10 && k.st === 'go' && k.who && hyp(k.x - sim.mid(k.who).x, k.z - sim.mid(k.who).z) < 45) { k.hs29 = 0; k.path = [[k.x + sn * .5, k.z + cs * .5]]; stop = 99; sim.rec(k.who, '보고', '앞이 막혀 트럭을 그 자리에 세움'); } else if (k.hs29 > 10) stop = 1; k.max29 = stop; }
  }
  // 차가 지나가면 하던 자리로 돌아간다. 그사이 새로 움직이기 시작했으면 그대로 둔다
  if (slow) for (const m of sim.men) { const b = m.yb29; if (!b || t - m.y29 < 1.6) continue; if (m.state !== 'ok') { m.yb29 = null; continue; } if (V.some(([k]) => hyp(k.x - b.x, k.z - b.z) < 6.5 && Math.abs(k.v || 0) > .25) && t - m.y29 < 14) continue; m.yb29 = null; if (m.goal && m.goal !== m.yg29 || m.s.step !== b.st || b.mv) { if (m.goal === m.yg29) m.goal = m.path = null; continue; } if (!V.some(([k]) => hyp(k.x - b.x, k.z - b.z) < 4)) { m.goal = m.path = null; sim.go(m, b.x, b.z, 1, '제자리로 돌아가는 중'); } m.hold = b.hold; }
};
const st0 = S.step; S.step = function (dt) { const r = st0.call(this, dt); if (!M.isC && !this.over) tick(this, dt); return r; };
})(window);
