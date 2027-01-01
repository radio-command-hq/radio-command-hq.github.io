// 11.29 적이 쏘면 그 자리가 드러난다: 총구 불빛과 예광탄이 나온 곳을 바로 표적으로 잡고 보고한다. 쏜 적만 드러나고, 숨거나 옮기면 js/track29b.js의 마지막 확인 표시로 남는다
(function (G) {
const M = G.M, S = G.Sim.prototype, hyp = Math.hypot, near = (a, b) => hyp(a.x - b.x, a.z - b.z), F9 = G.FIRE29 = { r: 270, night: 200, sup: 60 }; // 불빛이 보이는 거리(m): 낮, 밤, 소음기를 단 총
const Y = m => M.h(m.x, m.z) + (m.up || 0), H = [1.5, .95, .35];
// 불빛을 본 아군: 맞고 있는 사람이 먼저, 아니면 그쪽이 트여 보이는 가장 가까운 사람
const eyeOf = (sim, e, T) => { const R = e.s?.rg?.sup ? F9.sup : M.night ? F9.night : F9.r; if (T && !T.side && T.state === 'ok' && T.s?.men && near(T, e) < R) return T; let b = null, bd = R; for (const m of sim.men) { if (m.side || m.state !== 'ok' || m.hd19) continue; const d = near(m, e); if (d >= bd) continue; const L = M.los(m.x, Y(m) + H[m.st || 0], m.z, e.x, Y(e) + (e.ar ? 2 : H[e.st || 0] * .92), e.z); if (L < 0 || L > 2.4) continue; b = m; bd = d; } return b; };
const show = (sim, e, s) => { const t = sim.t, V = sim.view.enemies; e.seen = e.known = true; e.ex = Math.max(e.ex || 0, 1.3); e.spotT = t; if (V.some(v => !v.gone && !v.ar && v.fs?.has(e))) return; const o = s.obs ||= []; if (!V.some(v => !v.gone && !v.ar && hyp(v.x - e.x, v.y - e.z) < 30)) { let p = o.find(p => hyp(p.x - e.x, p.z - e.z) < 32); if (!p) o.push(p = { x: e.x, z: e.z, f: new Set(), l: t }); p.t0 = t - 9; } /* 잠깐 지켜보지 않고 바로 보고한다 */ sim.contacts(s, [e], sim.mid(s), 0, .97); sim.stats.fire29 = (sim.stats.fire29 || 0) + 1; };
const st0 = S.step; S.step = function (dt) {
  const r = st0.call(this, dt); if (this.over || this.learn || M.isC) return r; const t = this.t;
  for (const e of this.men) { if (!e.side || e.state !== 'ok' || !(t - e.fireT < .12) || t < (e.rv29 || 0)) continue; e.rv29 = t + .4; const m = eyeOf(this, e, e.tgt); if (m) show(this, e, m.s); }
  for (const a of this.armor || []) { if (a.state !== 'ok' || a.dummy || !(t - a.fireT < .12) || t < (a.rv29 || 0)) continue; a.rv29 = t + .4; const m = eyeOf(this, a, a.tgt); if (m) { a.seen = true; a.spotT = t; this.armorSpot(a, m.s); } }
  return r;
};
})(window);
