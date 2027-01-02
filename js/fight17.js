// 11.17 전투: 분대가 알아서 던지는 수류탄, K4가 진지를 무너뜨리는 정도, 중화기 보급, 증원이 온 곳의 붉은 물결, 짧은 기록의 효과 줄
(function (G) {
const M = G.M, S = G.Sim.prototype, hyp = Math.hypot, near = (a, b) => hyp(a.x - b.x, a.z - b.z), foot = s => /^p[1-4]$/.test(s.id) || s.id === 'sf';
const B = G.FIGHT17 = { max: 26, min: 9, nest: 8, haul: 160, box: 6 }; // max와 min 수류탄을 던지는 거리, nest 초소가 무너지는 K4 유탄 수, haul 탄약을 날라 올 수 있는 거리, box 트럭에서 탄약을 받는 초
// ---------- 수류탄: 가까운 적, 참호와 엄폐물 뒤의 적에게 먼저 던진다. 아군이 가까우면 던지지 않는다(throwAt이 살핀다) ----------
const free = m => m.state === 'ok' && !m.panic && !m.task && !m.anim && !m.lock && !m.cl && !m.cb && !m.fl && !(m.up > .3) && m.sup < .75;
S.nade17 = function (s) {
  const t = this.t; if (s.side || !foot(s) || this.learn || M.isC || this.over || t < (s.gn17 || 0) || t - s.contactT > 6 || s.roe === 'hold' || s.roe === 'avoid' || s.roe === 'stealth' && !s.found || !this.pol(s, 'nd')) return;
  const L = this.ok(s).filter(m => m.nade > 0 && free(m) && this.inb(m) < 0); if (!L.length) return; let b = null, bs = 1;
  for (const e of this.men) {
    if (!e.side || e.state !== 'ok' || e.up > .3 || !(e.seen || t - e.spotT < 3) || this.inb(e) >= 0) continue; const m = L.filter(m => { const d = near(m, e); return d >= B.min && d <= B.max; }).sort((a, c) => near(a, e) - near(c, e))[0]; if (!m) continue;
    const d = near(m, e), tr = M.trenchG[M.ci(e.x, e.z)], n = this.men.filter(o => o.side && o.state === 'ok' && near(o, e) < 5).length, v = (tr ? 1.4 : M.coverAt(e.x, e.z, m.x, m.z) > .45 ? .9 : 0) + (n - 1) * .5 + (e.mg ? .8 : 0) + (d < 18 ? .5 : 0); if (v >= bs) { bs = v + .01; b = [e, tr]; }
  }
  if (!b) return; const K = L.filter(m => m.vis?.has(b[0]) || near(m, b[0]) < 20).sort((a, c) => c.aim - a.aim); for (const m of K) if (this.throwAt(m, b[0], 2.4)) { s.gn17 = t + (b[1] ? 4 : 6); this.stats.nd17 = (this.stats.nd17 || 0) + 1; return; } s.gn17 = t + 1;
};
const br0 = S.brain; S.brain = function (s) { const r = br0.call(this, s); this.nade17(s); return r; };
// ---------- K4 유탄 여덟 발쯤이면 모래주머니 초소가 무너진다. 콘크리트 벙커와 전차는 그대로다 ----------
const bl0 = S.blast; S.blast = function (x, z, r, by, s, pz) {
  bl0.call(this, x, z, r, by, s, pz); if (this.bw !== 'K4 유탄기관포') return;
  for (const n of M.nests) if (!n.gone && hyp(n.x - x, n.z - z) < 3.2 && (n.k4 = (n.k4 || 0) + 1) >= B.nest) { const p = M.wreckPos(n.x, n.z, 1.6); if (p) { this.fx.push({ k: 'posdown', ...p }); if (by?.s && !by.side) this.rec(by.s, '결과', `유탄으로 적 ${G.pk32?.(n) === '사대' ? '사대를' : '초소를'} 무너뜨림`); } }
};
// ---------- 중화기 보급: 총은 그 자리에 두고 두 명이 트럭에 다녀온다. 쏘는 동안에도 받을 수 있다 ----------
const st0 = S.hvStay; S.hvStay = function (m, ...a) { return m.run17 ? false : st0.call(this, m, ...a); };
S.hvFill17 = function (s, k) {
  const g = s.hw, t = this.t; if (!g || g.k === 'ap' || !['set', 'dep'].includes(g.st) || near(g, k) > B.haul || s.step?.act === 'resup') { this.hvOff17(k); return false; }
  const H = k.hf17 ||= { t, L: [], got: 0 }; if (t - H.t > 150) { this.hvOff17(k); return false; } k.t0 = t; H.L = H.L.filter(m => m.state === 'ok' && !m.panic); if (t < (H.n || 0)) return true; H.n = t + .5;
  if (!H.L.length) { H.L = this.ok(s).filter(m => m !== g.man && !m.panic && !m.task && !m.lock && !m.cl).sort((a, b) => near(a, k) - near(b, k)).slice(0, 2); if (!H.L.length) { if (t - H.t > 6) { this.hvOff17(k); return false; } return true; } H.t1 = 0; if (!H.r) { H.r = 1; this.rec(s, '시작', `총은 그 자리에 두고 트럭에서 탄약을 날라 옴. 트럭까지 ${Math.round(near(g, k))}m`); } }
  const go = (m, x, z, why) => { m.run17 = 1; m.hold = 0; m.anim = null; m.ln = t + .9; const w = M.nearWalk(x, z); if (!m.goal || hyp(m.goal.x - w[0], m.goal.z - w[1]) > 2) this.go(m, w[0], w[1], 2, why); m.run17 = 0; };
  const rx = k.x - Math.sin(k.dir) * 4.6, rz = k.z - Math.cos(k.dir) * 4.6; let at = 0;
  if (!H.got) { for (const [i, m] of H.L.entries()) if (hyp(m.x - rx, m.z - rz) > 3.6) go(m, rx + i * 1.2, rz, '탄약 가지러 감'); else { at++; m.goal = m.path = null; m.ln = t + .9; m.anim = 'aid'; m.animT = t; m.act = '탄약 받는 중'; } if (at) { H.t1 ||= t; if (t - H.t1 >= B.box) { H.got = 1; for (const m of H.L) m.anim = null; } } else H.t1 = 0; return true; }
  for (const [i, m] of H.L.entries()) if (near(m, g) > 4.5) go(m, g.x - Math.sin(g.dir) * 2 + (i ? 1.4 : -1.4), g.z - Math.cos(g.dir) * 2, '탄약 나르는 중'); else at++; if (!at) return true;
  this.hvOff17(k); g.cd = Math.max(g.cd || 0, 1.5); s.said.tk = 0; this.filledUp(s, this.takeFrom(s, k), k); return true;
};
S.hvOff17 = function (k) { const H = k.hf17; if (!H) return; for (const m of H.L) { m.ln = 0; if (m.anim === 'aid' && !m.task) m.anim = null; } k.hf17 = null; };
// ---------- 증원과 추가 목표 자리: 지도에 붉은 물결이 세 번 퍼진다 ----------
S.rip9 = function (x, z) { const L = this.rip17 ||= [], n = performance.now(); if (!L.some(p => hyp(p.x - x, p.z - z) < 30 && n - p.t < 4000)) L.push({ x, z, t: n }); };
const cm0 = S.command; S.command = function () { cm0.call(this); if (this.over) return; for (const s of this.squads) if (s.side && s.rf && !s.rp17) { s.rp17 = 1; const L = this.ok(s); if (L.length) { const c = this.mid(s); this.rip9(c.x, c.z); } } const g = this.op16; if (g && !g.rp17 && (g.st === 'on' || g.st === 'no')) { g.rp17 = 1; this.rip9(g.x, g.z); } };
const ct0 = S.ctrGo; S.ctrGo = function (Q, c, D) { ct0.call(this, Q, c, D); this.rip9(c[0], c[1]); };
G.rip17 = (g, P, S9, u) => {
  const L = S9.rip17; if (!L?.length) return; const n = performance.now(); g.setLineDash([]); for (const p of L) { const a = (n - p.t) / 1000, [x, y] = P(p.x, p.z); if (a < 0) continue; for (let i = 0; i < 3; i++) { const q = (a - i * 1.05) / 1.35; if (q < 0 || q > 1) continue; g.strokeStyle = `rgba(255,48,32,${(1 - q) * .95})`; g.lineWidth = (6 - 3 * q) * u; g.beginPath(); g.arc(x, y, (6 + 46 * q) * u, 0, 7); g.stroke(); } if (a < 3.5) { g.fillStyle = '#ff3020'; g.beginPath(); g.arc(x, y, 5.5 * u, 0, 7); g.fill(); } } S9.rip17 = L.filter(p => n - p.t < 3600);
};
// ---------- 짧은 기록: 추가 목표, 재정비, 우회로, 협동이 실제로 있었던 때를 한 줄씩 남긴다 ----------
const rc0 = S.rec; S.rec = function (s, kind, text, R) { rc0.call(this, s, kind, text, R); if (kind === '협동' || kind === '상황' || /추가 목표/.test(text) || /우회로/.test(text) && kind !== '건의') (this.br17 ||= []).push([this.t, s ? s.name : '대대', kind === '협동' ? '협동: ' + text : text]); };
const bf0 = S.brief; if (bf0) S.brief = function (...a) { const o = bf0.apply(this, a), L = this.br17 || [], g = this.op16, T = t => `${String(t / 60 | 0).padStart(2, '0')}:${String(t % 60 | 0).padStart(2, '0')}`, Q = L.slice(0, 14).map(([t, n, x]) => `${T(t)} ${n} ${x}`); if (g && (g.st === 'on' || g.st === 'no')) Q.push(`추가 목표 못 이룸: ${g.n}`); return Q.length ? o + '\n\n[추가 목표와 효과]\n' + Q.join('\n') : o; };
})(window);
