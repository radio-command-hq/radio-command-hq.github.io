// 공격받았을 때의 응사와, 시에라가 스스로 저격 자리를 찾아가는 일
(function (G) {
const M = G.M, S = G.Sim.prototype, { clamp } = M, hyp = Math.hypot, Y = m => M.h(m.x, m.z) + (m.up || 0), H1 = [1.45, .95, .3];
// ---------- 교전 회피: 먼저 쏘지 않는다. 공격받으면 엄폐하고 응사하며 보고한다 ----------
const MV = ['move', 'attack', 'recon', 'defend', 'ambush', 'follow'];
S.selfDef = function (s) {
  const t = this.t, l = this.ok(s), n = l.length; if (!n) return; if (s.id === 'rc' && !s.fo) { if (s.df > t) s.sd = s.df; return; }
  const hit = t - (s.uf ?? -99) < 1.2 || s.sdN > n && t - s.contactT < 9; s.sdN = n; if (hit) {
    if (!(s.sd > t)) { s.sd0 = t; s.sdH = 0; this.say(s, ['found'], 3, 'sdef', 45); this.rec(s, '자체 판단', '교전 회피 중 공격받아 엄폐하고 응사'); } s.sd = t + 12; }
  if (!(s.sd > t)) return; const q = s.step, c = this.mid(s);
  // 뛰어가던 발걸음을 멈추고 숨는다. 남은 길은 적의 사격이 그친 뒤 이어 간다
  if (s.hv !== 'ap' && !s.ride && !q?.fast && (!q || MV.includes(q.act)) && s.gar == null) { if (q && !(q.act === 'defend' && q.done)) { if (!q.sub) s.steps.unshift({ ...q, set: 0 }); s.step = null; s.path = null; s.wait = t + 1.2; } if (!s.sdH) { s.sdH = 1; this.post(s, c.x, c.z, 11); } if (!s.step && s.steps.length) s.wait = Math.max(s.wait || 0, t + 1.2); }
  if (hit && t - s.sd0 > 12 && !this.prop && !this.learn && t - (s.sdP ?? -999) > 75) { s.sdP = t; this.propose(s, '적의 공격이 계속되고 있습니다. 교전을 허가해 주시거나 이동을 지시해 주십시오.', [{ n: '교전 허가', re: /교전|허가|쏴|쏘|사격|싸워|공격/, v: 'yes', f: () => { s.roe = 'free'; s.sd = 0; this.rec(s, '적용', '교전 허가. 자유 사격'); } }, { n: '이탈', re: /이동|물러|이탈|빠져|후퇴|철수/, v: 'retreat', f: () => this.give(s, [{ act: 'retreat' }]) }], 'fight', () => s.roe === 'avoid' && this.t - (s.uf ?? -99) < 30); }
};
const brain0 = S.brain; S.brain = function (s) { if (!s.side && s.id !== 'mt' && !this.over) { if (s.roe === 'avoid') this.selfDef(s); else s.sdN = 0; } return brain0.call(this, s); };
const ap0 = S.apHit; S.apHit = function (s, ...a) { s.uf = this.t; return ap0.call(this, s, ...a); };
// ---------- 저격 자리: 노릴 적이 보이고, 다른 적의 눈에 덜 띄고, 몸을 가릴 수 있는 곳 ----------
S.snEyes = function (q) { const t = this.t, L = this.men.filter(e => e.side && e.state === 'ok' && e.known && t - (e.spotT ?? -99) < 150 && hyp(e.x - q.x, e.z - q.z) < 42).sort((a, b) => hyp(a.x - q.x, a.z - q.z) - hyp(b.x - q.x, b.z - q.z)).slice(0, 6); return L.map(e => [e.x, Y(e) + Math.max(.8, H1[e.st] * .92), e.z]); };
S.snSpot = function (s, q, g, c) {
  const E = this.snEyes(q), P = [q.x, M.h(q.x, q.z) + 1.3, q.z], RG = g.w.rg - 8, d0 = hyp(g.x - q.x, g.z - q.z), hx = M.OP.hq[0], hz = M.OP.hq[1], h0 = hyp(g.x - hx, g.z - hz), NR = G.UP22 && s.id === 'rc' && !s.side && !q.car ? d0 <= RG ? G.UP22.r : d0 - RG + 70 : 190, AN = NR < 190 && q.an22 || [c.x, c.z], V = this.view.enemies.filter(e => !e.gone).map(e => [e.x, M.h(e.x, e.y) + 1.5, e.y]), see = (x, z, p, k = 1.7) => { const L = M.los(x, M.h(x, z) + 1.05, z, ...p); return L >= 0 && L < k ? Math.exp(-L * 1.3) * (1 - M.coverAt(p[0], p[2], x, z) * .5) : 0; }, Z = q.oldP ||= s.snZ && this.t - s.snZ.t < 90 && hyp(s.snZ.x - q.x, s.snZ.z - q.z) < 30 ? s.snZ.L.slice() : [], fw = Z.length ? 12 : 0;
  // 지금 자리에서 보이면 바로 쏜다. 옮길 때는 적 쪽이나 옆으로만 가고 본부 쪽으로 물러나지 않는다
  if (d0 > 24 && d0 <= RG && !Z.some(o => hyp(o[0] - g.x, o[1] - g.z) < 18)) { let n = 0; for (const p of E.length ? E : [P]) n += see(g.x, g.z, p); if (n >= .12) return [g.x, g.z]; }
  const look = (T, lo) => { const lim = Math.max(d0 + 5 - fw, lo + 16); let b = null, bs = -1e9; const val = (x, z, here) => {
    const d = hyp(x - q.x, z - q.z); if (d < lo || d > RG || !here && (d > lim || hyp(x - hx, z - hz) < h0 - 10 && d > d0 - 15) || Z.some(o => hyp(o[0] - x, o[1] - z) < 18)) return; const D = hyp(x - c.x, z - c.z); let v = M.coverAt(x, z, q.x, q.z) * 20 + M.soft[M.ci(x, z)] * 8 - D * .4 - Math.abs(d - RG * .72) * .2 + (here ? 14 : 0); if (v + 95 < bs) return; let n = 0; for (const p of T) { n += see(x, z, p); if (n > 2.2) break; } if (n < .12) return; v += n * 38; for (const e of V) { const k = hyp(e[0] - x, e[2] - z); if (k < 70) v -= 60; else if (k < 115 && hyp(e[0] - q.x, e[2] - q.z) > 42 && see(x, z, e, 1.2)) v -= 14; } if (v > bs) { bs = v; b = [x, z]; } };
    val(g.x, g.z, 1); for (let z = 5; z < (M.MD - 4); z += 6) for (let x = 5; x < (M.MW - 4); x += 6) { if (hyp(x - AN[0], z - AN[1]) > NR) continue; const k = M.ci(x, z); if (M.walk[k] && M.bld[k] < 0 && !M.wet[k]) val(x, z); } return b; };
  // 확인된 적, 목표 지점, 목표 둘레의 순서로 볼 수 있는 자리를 찾는다
  const ring = [18, 30].flatMap(r => [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const x = clamp(q.x + Math.sin(i * .785) * r, 3, (M.MW - 3)), z = clamp(q.z + Math.cos(i * .785) * r, 3, (M.MD - 3)); return [x, M.h(x, z) + 1.3, z]; }));
  return E.length && (look(E, 62) || look(E, 30)) || look([P], 62) || look(ring, 62) || look([P, ...ring], 26) || null;
};
// 적의 눈을 피해 저격 자리로 간다
S.snPath = function (s, p, c) { const E = []; for (const e of this.view.enemies) if (!e.gone && hyp(e.x - c.x, e.y - c.z) < 190 && !E.some(o => hyp(o.x - e.x, o.z - e.y) < 9)) E.push({ x: e.x, z: e.y }); E.sort((a, b) => hyp(a.x - c.x, a.z - c.z) - hyp(b.x - c.x, b.z - c.z)).length = Math.min(7, E.length); if (!E.length) return; const R = this.covert(c, { x: p[0], z: p[1] }, E); if (R && !R.op) { s.path = R.p; s.ax = c.x; s.az = c.z; } };
// 그 자리에서 표적이 안 보이면 세 번까지 자리를 옮긴다
S.snShift = function (s, q, g, t) {
  if (q.car || t - q.t1 < 7 || (q.sh9 || 0) > 3 || t - q.t0 < 7) return false; q.sh9 = (q.sh9 || 0) + 1; (q.oldP ||= []).push([g.x, g.z]); s.snZ = { x: q.x, z: q.z, t, L: q.oldP.slice() }; q.ph = undefined; q.tr = 0; this.rec(s, '자체 판단', '여기서는 표적이 보이지 않아 다른 저격 자리로 옮김'); return true;
};
})(window);
