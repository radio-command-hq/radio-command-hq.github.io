// 11.29 드론: 정찰로 띄운 드론이 적을 찾으면 맴돌기만 하지 않고 공격할지 묻는다. 공격을 맡은 드론이 때리지 못하면 까닭을 말한다 (움직임은 js/sim.js의 fly)
(function (G) {
const M = G.M, S = G.Sim.prototype, hyp = Math.hypot, D9 = G.DRONE29 = { look: 3, r: 32, safe: 10 };
const closeF = (sim, e) => sim.men.some(o => !o.side && o.state !== 'dead' && hyp(o.x - e.x, o.z - e.z) < D9.safe), inB = (sim, e) => { const b = sim.inb(e); return b >= 0 && M.buildings[b].st !== 'ruin'; };
const under = (sim, d, r) => sim.men.filter(e => e.side && e.state === 'ok' && e.seen && hyp(e.x - d.x, e.z - d.z) < r);
const best = (sim, d) => { const L = under(sim, d, 48).filter(e => !inB(sim, e) && !closeF(sim, e)); return L.map(e => [e, L.filter(o => hyp(o.x - e.x, o.z - e.z) < 5).length * 2 + (e.mg ? 3 : 0) + (e.rpg ? 3 : 0) - hyp(e.x - d.x, e.z - d.z) * .05]).sort((a, b) => b[1] - a[1])[0]?.[0]; };
const go = (sim, d) => { const e = best(sim, d); if (!sim.drones.includes(d)) return; if (!e) return why(sim, d, 1); d.kind = 'strike'; d.tx = e.x; d.tz = e.z; d.e = null; d.ar = null; d.vn = 0; d.sr = 0; d.then = 0; d.st = 'aim'; d.a = Math.atan2(d.x - e.x, d.z - e.z); d.end = sim.t + 12; sim.say(d.s, ['dstrike'], 1); sim.rec(d.s, '시작', '정찰하던 드론으로 아래의 적 공격', d.R); };
// 때릴 수 없는 까닭
const why = (sim, d, say) => { const L = under(sim, d, 40), k = L.some(e => inB(sim, e)) ? 'd9in' : L.some(e => closeF(sim, e)) ? 'd9near' : null; if (!k || d.wy29) return; d.wy29 = 1; if (say || sim.t) { sim.say(d.s, [k], 1); sim.rec(d.s, '보고', G.line(k)); } };
const st0 = S.step; S.step = function (dt) {
  const r = st0.call(this, dt); if (this.over || this.learn || M.isC || !this.drones.length || this.t < (this.dq29 || 0)) return r; this.dq29 = this.t + .5;
  for (const d of this.drones) { if (d.foe || d.s.id === 'mt' || d.s.side) continue; const a = this.armor.find(a => a.state === 'ok' && !a.dummy && a.known && hyp(a.x - d.x, a.z - d.z) < 30);
    if (d.kind === 'recon' && d.st === 'orbit' && !d.then && !d.as29) { const e = best(this, d); d.sn29 = e || a ? (d.sn29 || 0) + .5 : 0; if (d.sn29 < D9.look) { if (!e && this.t > d.end - 6) why(this, d); continue; } if (this.prop || this.sup9) { if (this.t > d.end - 4) d.end = this.t + 4; continue; } d.as29 = this.t; d.end = Math.max(d.end, this.t + 22);
      const v = this.view.enemies.find(v => !v.gone && (e ? v.fs?.has(e) : v.ar === a)), nm = v ? `표적 ${v.n}` : '적'; this.propose(d.s, `드론 아래에 ${nm}${e ? '' : `(${a.nm.replace('적 ', '')})`}이 보입니다. 드론으로 공격합니까?`.replace(/표적 (\d+)이/, (q, n) => `표적 ${n}${'2459'.includes(n.at(-1)) ? '가' : '이'}`), [{ n: '공격', re: /^(?:드론|공격|타격|발사|쏴|때려|승인|그래|응|네)/, v: 0, f: () => { if (!e || !best(this, d)) { if (a && a.state === 'ok' && this.drones.includes(d)) { d.kind = 'strike'; d.ar = a; d.e = null; d.tx = a.x; d.tz = a.z; d.st = 'aim'; d.a = Math.atan2(d.x - a.x, d.z - a.z); d.end = this.t + 12; this.say(d.s, ['dstrike'], 1); return; } } go(this, d); } }, { n: '정찰 계속', re: /^(?:정찰|계속|대기|보류|아니)/, v: 0, f: () => { } }], 'd9ask', () => this.drones.includes(d) && d.kind === 'recon' && d.st === 'orbit', { nc: 1 }); }
    else if (d.kind === 'strike' && d.st === 'aim' && !d.e && !d.ar && (d.sr || this.t > d.end - 2)) why(this, d); }
  return r;
};
})(window);
