// 12.7mm 대물저격총: 장갑차의 옆과 위를 뚫고 모래주머니와 얇은 벽도 뚫는다. 대신 느리고, 탄이 적고, 소리가 커서 자리가 드러난다
(function (G) {
const S = G.Sim.prototype, M = G.M, hyp = Math.hypot, rnd = (a, b) => a + Math.random() * (b - a), Y = m => M.h(m.x, m.z) + (m.up || 0), near = (a, b) => hyp(a.x - b.x, a.z - b.z), AM = '12.7mm 대물저격총';
const W = G.WEAPONS.am = { n: AM, t: '대물저격총', cal: '12.7mm', g: 'sr', gm: 'am', am: 1, r: 850, rg: 200, rpm: 11, mag: 5, mags: 4, ac: 4.6, k: 290, sup: .3, b: [1, 1], cd: 3.6, rel: 5, mz: 1.13 };
const add0 = S.add; S.add = function (...a) {
  const s = add0.apply(this, a); if (s.id !== 'rc' || !a[6] || M.isC || G.Co.S.gun !== 'am') return s;
  const m = s.men.find(m => m.w.g === 'sr'); if (m) { m.w = W; m.mag = W.mag; m.mags = G.MX(m); } if (s.aux === 'sup') s.aux = null; if (s.rg) s.rg.sup = false; return s;
};
S.amMan = s => s?.id === 'rc' ? s.men.find(m => m.state === 'ok' && m.w.am) || null : null;
// 탄이 엄폐물을 얼마나 무시하는가. 참호의 흙과 튼튼한 건물은 뚫지 못한다
S.amCov = function (m, T) { if (!m.w.am) return .87; const b = this.inb(T); return M.trenchG[M.ci(T.x, T.z)] || b >= 0 && this.sturdy(b) ? .8 : .3; };
const sees = (o, m, a) => { const L = M.los(m.x, Y(m) + 1.1, m.z, ...o.arEye(a)); return L >= 0 && L < 1.8; };
// 저격수가 노릴 장갑차: 명령받은 것이 먼저고, 자유 사격일 때는 옆이 보이는 것만 쏜다
S.amCar = function (m) {
  const s = m.s, t = this.t; if (t < (m.acT || 0)) return m.acA?.state === 'ok' ? m.acA : null; m.acT = t + .5; const q = s.step?.act === 'snipe' ? s.step : null; m.acO = 0; m.acA = null;
  if (s.roe === 'hold' || s.roe === 'avoid') return null; const L = this.armor.filter(a => a.state === 'ok' && !a.bk && !a.dummy && near(a, m) < W.rg && (a.known || t - (a.spotT || -99) < 20) && sees(this, m, a)); const o = q && L.find(a => hyp(a.x - q.x, a.z - q.z) < 18);
  if (o) { m.acO = 1; return m.acA = o; } return m.acA = (s.roe === 'free' && s.fo ? L.find(a => this.scoutFire(s, a) && this.arFace(a, m.x, m.z) !== 'front') : null) || null;
};
const shoot0 = S.shoot; S.shoot = function (m, dt) {
  if (m.w.am && !m.side && m.mag <= 0 && m.mags > 0 && !(m.reload > 0) && !m.goal && !m.task && !m.panic && !m.anim) { m.reload = W.rel * (1.3 - m.aim * .5); return; }
  if (!m.w.am || m.side || m.goal || m.task || m.panic || m.anim || m.reload > 0 || m.mag <= 0 || m.sup > .65) return shoot0.call(this, m, dt); const a = this.amCar(m); if (!a || m.tgt && !m.acO) return shoot0.call(this, m, dt);
  const s = m.s, t = this.t; m.tgt = null; m.burst = 0; m.act = '장갑차 조준'; m.st = M.trenchG[M.ci(m.x, m.z)] ? 0 : Math.max(1, m.st); m.face = Math.atan2(a.x - m.x, a.z - m.z); let q = Math.atan2(Math.sin(m.face - m.dir), Math.cos(m.face - m.dir)); m.dir += q * Math.min(1, dt * 7); m.off = Math.abs(q); if (s.step?.act === 'snipe' && this.arFace(a, m.x, m.z) !== 'front') s.step.t1 = t; m.cd -= dt; if (m.cd > 0 || m.off > .12) return;
  if (this.arFace(a, m.x, m.z) === 'front') { if (!(t - (s.nbT ?? -99) < 40)) { m.mag--; m.fireT = t; this.stats.shots++; const e = this.arEye(a); this.fx.push({ k: 'shot', m, x: e[0], y: e[1] - .4, z: e[2], y0: Y(m) + 1.1, hit: true, d: near(m, a), big: 2 }); this.arFx(a, m, 1); } this.noBite(s, a); m.cd = 4; return; } if (!this.canHit(m, a)) { m.cd = 1; return; }
  const d = near(m, a), e = this.arEye(a), hit = Math.random() < .88 / (1 + (d / 330) ** 2) * (.45 + m.aim * .6) * (1 - m.sup * .8); m.mag--; m.fireT = t; m.cd = W.cd + rnd(.8, 2); this.stats.shots++; if (t - (s.lf ?? -99) > 30) this.rec(s, '교전', `${AM} 사격 시작`); s.lf = t; const k = hit ? .2 : 2.4;
  this.fx.push({ k: 'shot', m, x: e[0] + rnd(-k, k), y: e[1] + (hit ? -.4 : rnd(-.8, .6)), z: e[2] + rnd(-k, k), y0: Y(m) + 1.1, hit, d, big: 2 }); if (hit) { a.hk = t + 5; a.spotT = t; this.arHit(a, m, m, 'am'); }
};
// 장갑차 저격: 정면만 보이면 옆이 보이는 자리로 먼저 옮긴다. K14로는 시도하지 않고 까닭을 알린다
const aim0 = S.aimed; S.aimed = function (s, q, l, c) {
  if (q.act !== 'snipe' || s.side || M.isC) return aim0.call(this, s, q, l, c); const g = l.find(m => m.w.g === 'sr');
  if (q.car) { if (q.car.state !== 'ok') { s.step = null; s.snipe = null; s.hold = 1; return this.rec(s, '완료', '장갑차 격파. 저격 끝'); } } else if (q.ph === undefined && !q.c9) { q.c9 = 1; q.car = this.armor.find(a => a.state === 'ok' && !a.bk && !a.dummy && a.known && hyp(a.x - q.x, a.z - q.z) < 12) || null; if (q.car && !/장갑차|^표적/.test(q.name || '')) q.car = null; /* 장갑차를 콕 집어 말하지 않았으면 보병부터 노린다 */ if (q.car && !/장갑차|전차|탱크|표적\s*\d/.test(s.R?.text || '')) { const e = this.men.filter(e => e.side && e.state === 'ok' && e.known).sort((a, b) => near(a, c) - near(b, c))[0]; if (e || !g?.w.am) q.car = null; if (e) { q.x = e.x; q.z = e.z; } } }
  const a = q.car; if (!a || !g) return aim0.call(this, s, q, l, c); q.x = a.x; q.z = a.z;
  if (!g.w.am) { if (this.men.some(e => e.side && e.state === 'ok' && e.known && near(e, a) < 14)) { q.car = null; return aim0.call(this, s, q, l, c); } s.step = null; s.hold = 1; this.post(s, c.x, c.z, 9); return this.fail(s, 'K14로는 장갑차를 뚫지 못합니다. 판처나 드론, C4가 필요합니다'); }
  if (g.mag + g.mags * W.mag <= 0) { s.step = null; s.hold = 1; return this.fail(s, '대물저격총 탄약이 떨어졌습니다'); }
  if (q.ph === 2 && q.sd === 1 && this.t - q.t1 > 14) q.ph = undefined;
  if (q.ph === undefined && (q.sd || 0) < 2 && (this.arFace(a, g.x, g.z) === 'front' || !sees(this, g, a) || near(a, g) > W.rg - 6)) {
    q.sd = (q.sd || 0) + 1; let b = null, bs = -1e9; for (let i = 0; i < 420; i++) { const w = rnd(0, 6.283), r = rnd(95, W.rg - 8), p = M.nearWalk(M.clamp(a.x + Math.sin(w) * r, 4, (M.MW - 4)), M.clamp(a.z + Math.cos(w) * r, 4, (M.MD - 4))), f = this.arFace(a, p[0], p[1]), D = hyp(p[0] - c.x, p[1] - c.z); if (f === 'front' || D > 110) continue; const v = M.coverAt(p[0], p[1], a.x, a.z) * 22 + r * .15 - D * .8 + (f === 'top' ? 8 : 0) - (this.men.some(e => e.side && e.state === 'ok' && e.known && hyp(e.x - p[0], e.z - p[1]) < 45) ? 60 : 0); if (v > bs && sees(this, { x: p[0], z: p[1] }, a)) { bs = v; b = p; } }
    if (b) { s.steps.unshift(q); s.step = { act: 'move', x: b[0], z: b[1], quiet: 1, sub: 1 }; s.path = null; return this.rec(s, '자체 판단', `장갑차 옆이 보이는 저격 자리로 이동. 표적까지 ${Math.round(hyp(b[0] - a.x, b[1] - a.z))}m`); }
    if (this.arFace(a, g.x, g.z) === 'front') { s.step = null; s.hold = 1; this.post(s, c.x, c.z, 9); return this.fail(s, '여기서는 장갑차 정면만 보입니다. 옆이 보이는 자리까지 먼저 이동시켜 주십시오'); }
  } return aim0.call(this, s, q, l, c);
};
})(window);
