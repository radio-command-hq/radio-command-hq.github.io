// 장갑차의 방향별 장갑. 피해는 무기가 달라도 합쳐진다. 1이 차면 부서진다
// 판처, C4, 155mm: 어디를 맞혀도 1발 / 드론: 정면과 측면 3발, 상부 2발 / 12.7mm 대물저격총: 정면은 튕기고 측면, 후면, 상부 5발 / K6와 K4 유탄: 정면 0, 측면과 후면, 상부 10발
(function (G) {
const M = G.M, S = G.Sim.prototype, hyp = Math.hypot, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), rnd = (a, b) => a + Math.random() * (b - a);
const FN = { front: '정면', side: '측면', rear: '후면', top: '상부' }, HIGH = .21; // 쏘는 쪽이 12도 넘게 높으면 상부를 맞힌다
S.arFace = function (a, x, z) { const d = hyp(x - a.x, z - a.z) || 1; if ((M.h(x, z) + 1 - M.h(a.x, a.z) - 2.2) / d > HIGH) return 'top'; const q = Math.abs(wrap(Math.atan2(x - a.x, z - a.z) - a.dir)); return q < .85 ? 'front' : q > 2.3 ? 'rear' : 'side'; };
S.arSide = (a, g) => !a.bk && S.arFace(a, g.x, g.z) !== 'front';
// 12.7mm 탄과 유탄 한 발
S.arHit = function (a, g, m, k) {
  if (a.state !== 'ok') return; const s = m.s; if (a.bk || a.tank) return this.noBite(s, a); const f = this.arFace(a, g.x, g.z); if (f === 'front') return this.noBite(s, a); const D9 = k === 'am' ? .2 : .1; (a.pk9 ||= []).length < 24 && a.pk9.push({ x: g.x, y: M.h(g.x, g.z) + (g.up || 0) + 1.2, z: g.z, r: k === 'am' ? 1 : .6 }); this.arFx(a, g, 0, k === 'am' ? 1 : .6);
  const n = k === 'k6' ? 'K6 중기관총' : k === 'k4' ? 'K4 유탄기관포' : '대물저격총'; if (!(this.t - (a.pnT ?? -99) < 45)) { a.pnT = this.t; this.say(s, [f === 'top' ? 'tktop' : 'tkside'], 2); this.rec(s, '결과', `${FN[f]} 관통. ${n}, 피해 ${Math.round(((a.wr || 0) + D9) * 100)}%`); } this.arDam(a, D9, m, `${n}, ${FN[f]}`);
};
// 맞은 자리의 불꽃과 파편. no: 튕겨 나감
S.arFx = function (a, g, no, r = 1) { const d = hyp(g.x - a.x, g.z - a.z) || 1; this.fx.push({ k: 'arhit', x: a.x + (g.x - a.x) / d * 1.7, y: M.h(a.x, a.z) + 1.5, z: a.z + (g.z - a.z) / d * 1.7, dx: (g.x - a.x) / d, dz: (g.z - a.z) / d, no, r }); };
S.arDam = function (a, n, by, how) { a.wr = (a.wr || 0) + n; a.hitT = this.t; if (a.wr > .995) return this.armorDead(a, by, how); if (a.wr >= .4 && !a.dmg) { a.dmg = 1; a.stun = Math.max(a.stun, this.t + 6); this.rec(by?.s && this.byId[by.s.id] ? by.s : null, '결과', a.nm + ' 손상. 움직임과 사격이 느려짐'); } };
// 뚫지 못하는 곳을 쏘고 있을 때 한 번 알린다
S.noBite = function (s, a, no) { /* no: 아직 쏘지 않았다. 튕겼다고 말하지 않는다 */ const t = this.t; if (!s || s.side || t - (s.nbT ?? -99) < 40) return; if (no && !a.tank && !a.bk) { if (t - (s.nb0 ?? -99) < 40) return; s.nb0 = t; return this.info(s, '정면은 뚫리지 않습니다. 측면으로 쏠 자리가 필요합니다.'); } s.nbT = t; if (a.tank) return this.info(s, '전차는 이 무기로 뚫지 못합니다. 판처, C4, 드론이나 킬로가 필요합니다.'); if (a.bk) return this.info(s, s.hv === 'k6' ? '벙커는 못 뚫습니다. 총안에 제압 사격하겠습니다. 부수려면 판처나 C4가 필요합니다.' : '벙커는 이 무기로 뚫지 못합니다. 판처, C4, 드론 두 대나 킬로가 필요합니다.'); this.say(s, ['tkfront'], 2); this.rec(s, '보고', '장갑차 정면은 뚫리지 않음. 측면이나 높은 곳이 필요함'); };
// 드론: 숙련된 조종수일수록 얇은 상부에 내리꽂는다
const topP = m => Math.min(.95, Math.max(.15, ((m?.aim ?? .5) - .25) * 1.35));
S.drNeed = function (a) { return a.bk ? Math.max(0, 2 - (a.dr || 0)) : Math.max(1, Math.ceil((1 - (a.wr || 0) - .01) / (a.tank ? .5 : .42))); };
const dr0 = S.droneArmor; S.droneArmor = function (a, by, s, R) {
  if (a.tank && a.state === 'ok') return this.tkDrone(a, by, s, R); if (a.bk || a.state !== 'ok') return dr0.call(this, a, by, s, R); a.dr = (a.dr || 0) + 1; a.spotT = this.t; const top = M.isC || Math.random() < topP(by), f = top ? 'top' : Math.random() < .4 ? 'front' : 'side'; a.stun = Math.max(a.stun, this.t + 6); this.arDam(a, top ? .5 : 1 / 3, by, `공격 드론, ${FN[f]}`); if (a.state !== 'ok') return;
  const n = this.drNeed(a), left = 1 - a.wr, k = left > .51 ? 2 : 1; this.say(s, [k > 1 ? 'tankhalf2' : 'tankhalf'], 2); this.rec(s, '결과', `드론이 장갑차 ${FN[f]}에 명중. 피해 ${Math.round(a.wr * 100)}%, 남은 드론 ${n}대 필요`, R);
};
// 아군 장갑차도 같은 규칙으로 맞는다
S.apGun = function (s, by, how) { const g = s.hw; if (!g || g.st === 'dead') return; const f = this.arFace({ x: g.x, z: g.z, dir: g.dir }, by.x, by.z); if (f === 'front') return; this.apHit(s, .1, by, `${how}, ${FN[f]}`); };
S.apDrone = function (s, by) { const top = Math.random() < topP(by); this.apHit(s, top ? .5 : 1 / 3, by, `적 자폭 드론, ${top ? '상부' : '측면'}`); };
G.FACE = FN;
})(window);
