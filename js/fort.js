// 굳은 진지와 보존 시설: 12.7mm 기관총이 든 콘크리트 벙커, 자리를 옮겨 가며 쏘는 적 장갑차, 무너뜨리면 안 되는 물류창고
(function (G) {
const S = G.Sim.prototype, M = G.M, hyp = Math.hypot, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), clamp = M.clamp, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), near = (a, b) => hyp(a.x - b.x, a.z - b.z);
const BK = M.BK18 ? M.BK18 : M.N9 ? M.N9.BK || [] : M.isJ ? [[221, 142, 188, 147], [287, 113, 256, 142]] : M.isM ? [[205, 79, 200, 150]] : [];
const CARS = M.N9 ? [...M.N9.CARS || [], ...(M.N9.TANKS || []).map(q => Object.assign(q, { tk: 1 }))] : M.isJ ? [[[252, 150], [264, 154], [270, 146]], [[298, 110], [282, 97], [281, 87]]] : [];
const cellsOf = (x, z, dir, hl, hw) => { const L = new Set(); for (let u = -hl; u <= hl; u += .5) for (let v = -hw; v <= hw; v += .5) L.add(M.ci(x + u * Math.sin(dir) + v * Math.cos(dir), z + u * Math.cos(dir) - v * Math.sin(dir))); return [...L]; };
// 차체가 통째로 들어가는 가장 가까운 자리
const fit = (x, z, dir, hl, hw) => { let b = null, bs = 1e9; for (let j = -14; j <= 14; j++) for (let i = -14; i <= 14; i++) { const d = hyp(i, j); if (d >= bs || d > 14) continue; const X = x + i, Z = z + j; if (X < 6 || Z < 6 || X > (M.MW - 6) || Z > (M.MD - 6)) continue; if (cellsOf(X, Z, dir, hl + .5, hw + .5).every(k => M.walk[k] && M.bld[k] < 0 && !M.trenchG[k])) { b = [X, Z]; bs = d; } } return b; };
const put = (a, on) => { if (on === !!a.on9) return; if (on) { a.cells = cellsOf(a.x, a.z, a.dir, a.hl, a.hw); a.old = a.cells.map(k => [M.walk[k], M.block[k], M.cov[k]]); for (const k of a.cells) { M.walk[k] = 0; M.block[k] = a.bk ? 2.2 : 1.4; M.cov[k] = .85; } } else for (let i = 0; i < a.cells.length; i++) [M.walk[a.cells[i]], M.block[a.cells[i]], M.cov[a.cells[i]]] = a.old[i]; a.on9 = on; };
S.armorPut = put; S.carFit = (x, z, d) => fit(x, z, d, 3.6, 1.4);
const away = (sim, x, z, r) => { for (const m of sim.men) if (m.state !== 'dead' && hyp(m.x - x, m.z - z) < r) { const a = Math.atan2(m.x - x, m.z - z), w = M.nearWalk(x + Math.sin(a) * (r + 1.5), z + Math.cos(a) * (r + 1.5)); m.x = w[0]; m.z = w[1]; m.path = null; } };
const gear0 = S.gearUp; S.gearUp = function () {
  gear0.call(this);
  for (const [x, z, fx, fz] of BK) { const d = Math.atan2(fx - x, fz - z), p = fit(x, z, d, 2.3, 2.3); if (!p) continue; away(this, p[0], p[1], 4); this.addArmor(p[0], p[1], Math.atan2(fx - p[0], fz - p[1]), { bk: 1 }); }
  for (const L of CARS) { const d = M.hdg + Math.PI, P = L.map(q => fit(q[0], q[1], d, L.tk ? 3.4 : 3.6, L.tk ? 1.7 : 1.4)).filter(Boolean); if (!P.length) continue; away(this, P[0][0], P[0][1], 5); const a = this.addArmor(P[0][0], P[0][1], d, { tank: L.tk, ty: L.ty }); a.P = P; a.pi = 0; a.dir0 = d; a.mvT = rnd(20, 45); }
};
// ---------- 적 장갑차: 정해 둔 두세 자리 사이만 오가고, 위협을 받으면 가려진 자리로 물러났다가 돌아온다 ----------
const go = (a, i) => { a.pi = i; const p = a.P[i]; a.path = M.drive(a.x, a.z, p[0], p[1]); a.path.shift(); a.path.push([p[0], p[1]]); put(a, false); a.v = 0; a.stk = 0; };
S.carTick = function (a, dt) {
  const t = this.t; if (!a.P || a.state !== 'ok' || t < a.stun) return;
  if (a.path) {
    const p = a.path[0], d = hyp(p[0] - a.x, p[1] - a.z), q = wrap(Math.atan2(p[0] - a.x, p[1] - a.z) - a.dir), back = Math.abs(q) > 2 && a.path.length < 3, h = back ? wrap(q + Math.PI) : q, w = (a.dmg ? .6 : 1.1) * dt; const X = a.x + (p[0] - a.x) / (d || 1) * 4.6, Z = a.z + (p[1] - a.z) / (d || 1) * 4.6, bl = this.men.some(m => m.state !== 'dead' && hyp(m.x - X, m.z - Z) < 2.2) || this.armor.some(o => o !== a && hyp(o.x - X, o.z - Z) < (a.tank && o.tank ? 19.5 : 4.4));
    a.v += clamp((bl ? 0 : Math.abs(h) > .5 ? 1 : a.dmg ? 2.2 : 4) - (a.v || 0), -6 * dt, 2 * dt); const s = Math.min(d, a.v * dt); a.dir = wrap(a.dir + clamp(h, -w, w)); a.x += (p[0] - a.x) / (d || 1) * s; a.z += (p[1] - a.z) / (d || 1) * s; if (bl) a.stk += dt; if (d < .5) a.path.shift(); if (!a.path.length || a.stk > 7) { a.path = null; a.v = 0; a.turn = 1; } return;
  }
  if (a.turn) { const h = wrap(a.dir0 - a.dir), w = .9 * dt; a.dir = wrap(a.dir + clamp(h, -w, w)); if (Math.abs(h) > .03) return; a.turn = 0; away(this, a.x, a.z, 2.6); put(a, true); a.mvT = t + (a.pi === 2 ? rnd(13, 20) : rnd(26, 44)); return; }
  const th = t < (a.hk || 0) || t - (a.hitT ?? -99) < 4 || this.men.some(m => !m.side && m.state === 'ok' && (m.arE || 0) > .6 && (m.pz > 0 || m.s.c4 > 0) && near(m, a) < 62);
  if (th && a.pi !== 2 && a.P[2] && t > (a.bkT || 0)) { a.bkT = t + 40; return go(a, 2); } if (t > a.mvT && a.P.length > 1) go(a, a.pi === 2 ? rnd() < .5 ? 0 : 1 : a.pi ? 0 : 1);
};
// 저격수가 총안을 겨누고 있으면 사수가 잠시 물러난다
S.slitTick = function (a) {
  const t = this.t, s = this.byId.rc, q = s && (s.snipe || s.cvP || (['cover', 'snipe'].includes(s.step?.act) ? s.step : null)); if (!q || t < (a.snT || 0) || hyp(q.x - a.x, q.z - a.z) > 16) return; const m = this.ok(s).find(m => m.w.g === 'sr' && !m.goal && m.sup < .6 && Math.abs(wrap(Math.atan2(m.x - a.x, m.z - a.z) - a.dir)) < .8 && M.los(m.x, M.h(m.x, m.z) + 1.2, m.z, a.x + Math.sin(a.dir) * 2.9, M.h(a.x, a.z) + 1.3, a.z + Math.cos(a.dir) * 2.9) >= 0); if (!m) return;
  a.snT = t + 5; m.fireT = t; m.mag = Math.max(0, m.mag - 1); m.face = m.dir = Math.atan2(a.x - m.x, a.z - m.z); this.fx.push({ k: 'shot', m, x: a.x + Math.sin(a.dir) * 2.2, y: M.h(a.x, a.z) + 1.3, z: a.z + Math.cos(a.dir) * 2.2, y0: M.h(m.x, m.z) + 1.2, hit: false, d: near(m, a) }); if (rnd() > .3 + m.aim * .3) return; a.snT = t + 24; a.stun = Math.max(a.stun, t + 11); this.rec(s, '결과', '벙커 총안 저격. 기관총이 잠시 멈춤'); this.info(s, '벙커 사수를 맞혔습니다. 기관총이 잠시 멈췄습니다.');
};
// ---------- 보존 시설: 아군 포탄으로 상하면 점수가 깎이고 대대장이 꾸짖는다 ----------
const KEEP = M.isJ ? M.buildings.filter(b => b.h > 7 && hyp(b.x - 280, b.z - 80) < 45) : [], LV = [0, 5, 15, 30], SC = ['', '중대장, 물류창고에 포탄이 떨어졌다. 우리 보급창이 될 건물이다. 조심해라.', '창고가 크게 부서졌다. 물류단지 쪽 포격을 당장 거둬라.', '창고를 무너뜨렸다. 그 건물은 보급창으로 쓸 곳이었다. 책임은 따로 묻겠다.'];
G.KEEP = KEEP; S.keepNear = (x, z, r) => KEEP.find(b => !b.down && hyp(Math.max(0, Math.abs(b.x - x) - b.w / 2), Math.max(0, Math.abs(b.z - z) - b.d / 2)) < r) || null;
if (KEEP.length) {
  let br9 = null; { const b0 = M.breach; M.breach = (...a) => { const o = b0(...a); if (o) (br9 ||= []).push(...o.cols); return o; }; } /* 이번 폭발에 실제로 부서진 벽 */ const blast0 = S.blast; S.blast = function (x, z, r, by, s, pz) {
    const own = !by?.side && (s > 3 || by?.s?.id === 'mt' && s > .7); if (!own) return blast0.call(this, x, z, r, by, s, pz); const up = KEEP.filter(b => !b.down), near = up.some(b => this.edge(b, x, z) < (s > 3 ? 14 : 8)); br9 = null; const v = blast0.call(this, x, z, r, by, s, pz), hit = up.filter(b => this.edge(b, x, z) < .1 || br9?.some(c => c.b === b)); let k = 0; /* 지붕에 떨어졌거나 벽이 부서졌을 때만 피해로 센다. 가까이 떨어진 것은 주의만 준다 */ if (near && !hit.length && !this.kp9 && !this.kpW) { this.kpW = 1; this.later(3, () => { if (!this.over && !this.kp9) this.hq(G.TX.x17.hq.keep); }); } if (up.some(b => b.down)) k = 3; else if (hit.length) { this.kpN = (this.kpN || 0) + (s > 3 ? 4 : 1); k = this.kpN >= 4 ? 2 : 1; } if (k > (this.kp9 || 0)) { this.kp9 = k; this.rec(null, '피해', ['', '아군 포탄에 물류창고 파손', '아군 포격으로 물류창고 크게 파손', '아군 포격으로 물류창고 붕괴'][k]); this.later(3, () => { if (!this.over && this.kp9 === k) this.hq(SC[k]); }); } return v;
  };
  const score0 = S.score; S.score = function () { const R = score0.call(this); if (!this.kp9) { R.L.push(['보존 시설', '이상 없음', 0, '물류창고 피해 없음']); return R; } const p = LV[this.kp9]; R.L.push(['보존 시설 피해', -p, 0, ['', '물류창고 파손', '물류창고 크게 파손', '물류창고 붕괴'][this.kp9]]); const s = clamp(R.s - p, 0, 100); return { ...R, s, g: s >= 90 ? 'S' : s >= 80 ? 'A' : s >= 70 ? 'B' : s >= 60 ? 'C' : 'D' }; };
}
})(window);
