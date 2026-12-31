// 11.19 장비 강화의 전투 효과. 개수와 횟수는 company.js의 Co.slN, Co.RDN, Co.MDR17이 정하고, 여기서는 성능만 바꾼다
(function (G) {
const S = G.Sim.prototype, M = G.M, V = G.Spec?.V, B = G.MINE, DG = V && { ...V.dg }, P17 = 1.7; // P17 거리와 들키는 빠르기의 관계(sim.js perceive). 들키는 거리를 k배로 줄이려면 빠르기를 k^1.7배로 줄인다
const g0 = S.gearUp; S.gearUp = function (...a) {
  const r = g0.apply(this, a), Co = G.Co, n = k => M.isC || this.learn ? 0 : Co.lv(k), s1 = k => n(k) + 1 >> 1, c1 = k => n(k) >> 1, rc = this.byId.rc, mt = this.byId.mt;
  B.md.half = 1 - .5 / (1 + .2 * s1('md')); B.fl.sec = 45 * (1 + .25 * s1('fl')); B.at.put = 6 / (1 + .25 * s1('at')); G.CLAY19(1 + .15 * s1('cl'));
  if (mt?.rd0) { mt.dr = mt.rd0 = Co.RDN; mt.fly19 = 1 + .25 * s1('rd'); }
  if (rc?.rg) { if (rc.rg.mdr && !this.learn) rc.dr = Co.MDR17; G.MDR19(1 + .25 * s1('mdr')); rc.sup19 = (1 - .15 * n('sup')) ** P17; rc.gmv19 = c1('ghi') ? .9 : .8; if (rc.rg.ghi && s1('ghi')) for (const m of rc.men) if (m.ghi) m.qu *= .9 ** P17; }
  this.las19 = 1 / (1 + .15 * s1('las')); this.lasR19 = 260 * (1 + .25 * c1('las'));
  if (DG) { V.dg.rg = DG.rg * (1 + .2 * s1('dg')); V.dg.cd = DG.cd * (1 - .2 * c1('dg')); }
  return r;
};
})(window);
window.say19?.(); // 전투에서만 불러오는 글도 군인 설명체로 고친다
