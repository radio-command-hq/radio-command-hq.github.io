// 11.19 지원 부대의 숙련도 특성. s.t19 = 0 신병, 1 보통, 2 숙련, 3 정예. 오를 때마다 하나씩 더해진다. 시에라는 trait19-rc.js에 있다
// 빅터의 방열과 탄착은 sim.js, K6의 거치와 탄통은 crew.js와 heavy.js, 로미오의 기동 사격은 heavy.js, 전차는 spec-ally.js가 s.t19를 읽는다
(function (G) {
const S = G.Sim.prototype, M = G.M, hyp = Math.hypot, near = (a, b) => hyp(a.x - b.x, a.z - b.z), U = ['rc', 'mt', 'k6', 'k4', 'ap', 'sf', 'kt'], NEST = G.FIGHT17?.nest || 8;
const B = G.TR19 = { dig: .3, wall: .45, hold: 35, move: .65, nest: 5 }; // dig 엄폐물 뒤 추가 살상, wall 장갑차가 막아 주는 정도, hold 적 증원이 늦어지는 초, move 줄루가 움직일 때 들키는 빠르기, nest 초소를 부수는 유탄 수
const g0 = S.gearUp; S.gearUp = function (...a) { const r = g0.apply(this, a); for (const s of this.squads) if (!s.side && U.includes(s.id)) s.t19 = M.isC || this.learn ? 0 : G.Co.lv19?.(s.id) || 0; if (G.FIGHT17) G.FIGHT17.nest = this.byId.k4?.t19 > 2 ? B.nest : NEST; return r; };
// 엄호 연계: 소총 분대가 앞으로 나아가는 중인가
S.adv19 = function (s) { return this.squads.some(u => !u.side && u !== s && /^p|sf/.test(u.id) && ['attack', 'move', 'clear', 'recon'].includes(u.step?.act) && this.ok(u).some(m => m.goal)); };
// 제압 강화: 엎드린 적은 4초 동안 고개를 들지 못한다. 엄폐물 뒤 타격: 유탄이 참호와 엄폐물 안까지 미친다
const man0 = S.man; S.man = function (m, dt) { if (m.pin19 > this.t && m.state === 'ok') m.sup = Math.max(m.sup, .6); return man0.call(this, m, dt); };
const bl0 = S.blast; S.blast = function (x, z, r, by, ...a) {
  const k4 = this.bw === 'K4 유탄기관포' && by?.s?.t19 > 1 && !by.side, L = k4 ? this.men.filter(e => e.side && e.state === 'ok' && hyp(e.x - x, e.z - z) < 3.6 && (M.trenchG[M.ci(e.x, e.z)] || M.coverAt(e.x, e.z, by.x, by.z) > .4)) : null;
  const q = bl0.call(this, x, z, r, by, ...a); if (L) for (const e of L) if (e.state === 'ok' && Math.random() < B.dig) this.hurt(e, by, true); return q;
};
// 엄폐 제공: 로미오 가까이에서 로미오 뒤에 있는 보병은 덜 맞는다
const hu0 = S.hurt; S.hurt = function (e, by, blast, sure) {
  const g = !e.side && by && !blast && this.byId.ap?.t19 > 1 ? this.byId.ap.hw : null;
  if (g && g.st !== 'dead' && e.s.id !== 'ap' && e.state === 'ok' && by.x !== undefined && near(g, e) < 12 && near(g, by) < near(e, by)) { const dx = e.x - by.x, dz = e.z - by.z, L = dx * dx + dz * dz || 1, k = ((g.x - by.x) * dx + (g.z - by.z) * dz) / L, d = hyp(g.x - by.x - dx * k, g.z - by.z - dz * k); if (d < 5 && (d < 2 || Math.random() < B.wall)) { e.sup = Math.min(1, e.sup + .08); this.fx.push({ k: 'ping', x: g.x, z: g.z, y: M.h(g.x, g.z) + 1.4 }); return; } }
  return hu0.call(this, e, by, blast, sure);
};
// 줄루. 무성 이동: 움직일 때 덜 들킨다. 동시 돌입: 문이 둘 이상이면 나누어 들어간다. 후방 교란: 줄루가 전장에 있으면 새로 오는 적 증원이 늦게 움직인다
const br0 = S.brain; S.brain = function (s) {
  const sf = this.byId.sf; if (s.side && s.rf && !s.h19) { s.h19 = 1; if (sf?.t19 > 1 && !sf.wait9 && this.ok(sf).length) { s.hd19 = this.t + B.hold; if (!(this.t - this.hdT19 < 60)) { this.hdT19 = this.t; this.rec(sf, '결과', '후방 교란으로 적 증원이 늦어짐'); } } }
  if (s.side && s.hd19 > this.t && this.t - s.contactT > 4) { for (const m of this.ok(s)) m.goal = m.path = null; return; }
  if (s.id === 'sf' && s.t19 > 0) for (const m of s.men) m.q19 = m.goal && !(this.t - m.fireT < 2) ? B.move : 1;
  return br0.call(this, s);
};
const cl0 = S.clearB; S.clearB = function (s, q, l, c, hot, foes) {
  const p0 = q.ph, r = cl0.call(this, s, q, l, c, hot, foes); if (s.id !== 'sf' || !(s.t19 > 2) || s.step !== q) return r; const b = M.buildings[q.b], d = q.d; if (!d || b.doors.length < 2) return r;
  if (p0 === 0 && q.ph === 1) { const e = q.d2 = b.doors.slice().sort((x, y) => hyp(y.ox - d.ox, y.oz - d.oz) - hyp(x.ox - d.ox, x.oz - d.oz))[0]; q.g2 = l.filter(m => !m.task && !m.panic && m.w.g !== 'sr').sort((x, y) => hyp(x.x - e.ox, x.z - e.oz) - hyp(y.x - e.ox, y.z - e.oz)).slice(0, 2); q.g2.forEach((m, i) => { m.hold = 0; const k = i ? 1.4 : -1.4; this.go(m, e.ox - e.nz * k, e.oz + e.nx * k, 2, '반대쪽 문에 붙음'); }); q.pt = this.t + 1; this.rec(s, '자체 판단', '문 두 곳으로 나누어 진입'); }
  if (p0 === 2 && q.ph === 3 && q.g2) for (const m of q.g2) if (m.state === 'ok' && !m.task && hyp(m.x - q.d2.ox, m.z - q.d2.oz) < 6) { if (m === q.g2[0] && m.fb > 0 && q.had) this.flashAt(m, q.d2.ix, q.d2.iz, q.b); this.go(m, q.d2.ix, q.d2.iz, 2, '반대쪽 문으로 진입'); }
  return r;
};
})(window);
