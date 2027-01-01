// 11.19 전투: 시에라 저격 시작 (up18.js와 ear18.js 다음에 불러온다)
(function (G) {
const S = G.Sim.prototype, M = G.M, hyp = Math.hypot, near = (a, b) => hyp(a.x - b.x, a.z - b.z), Y = m => M.h(m.x, m.z) + (m.up || 0), H1 = [1.7, 1.05, .35];
// ---------- 시에라 저격: 지금 자리에서 쏠 수 있는 적부터, 없을 때만 옮긴다. 옮기다가 보이면 멈춰서 쏜다 ----------
// age 표적을 잃은 것으로 보는 시간(초), mv 자리를 옮기는 횟수, r 이름을 말한 표적 둘레
const N = G.SN19 = { age: 40, mv: 2, r: 42, r1: 42, all: 90 };
const mine = (s, q) => q?.act === 'snipe' && s.id === 'rc' && !s.side && (!M.isC || M.war27) && !q.car, sr = (sim, s) => sim.ok(s).find(m => m.w.g === 'sr' && !m.panic);
const los = (g, e, x = g.x, z = g.z) => M.los(x, M.h(x, z) + (x === g.x ? g.up || 0 : 0) + 1.05, z, e.x, Y(e) + Math.max(.8, H1[e.st] * .92), e.z);
// 저격수가 쏠 수 있는 적: 확인됐고, 사거리 안이고, 가리지 않은 적. 이름을 말했으면 그 둘레만
S.snNow = function (s, q, g) {
  const t = this.t; let b = null, bs = -1e9; for (const e of this.men) {
    if (!e.side || e.state !== 'ok' || !e.known || t - (e.spotT ?? -99) > (g.vis.has(e) ? 99 : 12)) continue; const d = near(e, g); if (d > g.w.rg - 4 || d < 8) continue; if (!q.any && hyp(e.x - q.x, e.z - q.z) > N.r && !(q.n19 && e.s === q.u19)) continue;
    const L = los(g, e); if (L < 0 || L > 1.6) continue; const v = (g.vis.has(e) ? 60 : 0) + (e.cm9 ? 200 : e.dop9 ? 90 : e.mg || e.lead || e.rpg ? 25 : 0) - d * .3 - L * 25 - M.coverAt(e.x, e.z, g.x, g.z) * 30; if (v > bs) { bs = v; b = e; }
  } return b;
};
const as0 = S.assign; S.assign = function (s, st, ...a) {
  if (s.id === 'rc' && !s.side && !a[0] && st.some(q => !G.SOFT.has(q.act))) s.wt19 = 0;
  // 아는 적이 없을 때 저격하라고 하면 명령을 버리지 않고, 보이는 대로 쏜다
  if (s.id === 'rc' && !s.side && (!M.isC || M.war27) && !this.learn && !this.over && st.length === 1 && st[0].act === 'snipe' && !st[0].place && !st[0].unit && !st[0].nop && this.ok(s).length) { const c = this.mid(s); if (!this.view.enemies.some(e => !e.gone && this.t - e.lt < 45 && hyp(e.x - c.x, e.y - c.z) < 200)) { s.steps = []; s.step = s.path = null; s.snipe = null; s.roe = 'stealth'; s.found = 0; s.wt19 = this.t + 150; this.scoutOrder(s, st); this.post(s, c.x, c.z, 9); s.hold = 1; this.say(s, ['sn19wt'], 1); this.rec(s, '적용', '확인된 적이 없어 지금 자리에서 살핌. 보이는 대로 저격'); return; } }
  const any = s.id === 'rc' && !s.side && (!M.isC || M.war27) && st.some(q => q.act === 'snipe' && !q.place && !q.unit && !q.nop), r = as0.call(this, s, st, ...a);
  for (const q of [s.step, ...s.steps]) if (q?.act === 'snipe' && !q.i19) { q.i19 = 1; q.any = any ? 1 : 0; const n = /^표적 (\d+)$/.exec(q.name || ''); q.n19 = n && !any ? +n[1] : 0; } return r;
};
const fire = (sim, s, q, g, e) => { q.x = e.x; q.z = e.z; q.ph = 2; q.p = [g.x, g.z]; q.t1 = sim.t; q.t0 ??= sim.t; q.k0 ??= g.kills; g.goal = g.path = null; g.hold = Math.max(g.hold || 0, sim.t + 4); s.path = null; s.snipe = { x: e.x, z: e.z, r: N.r1 }; s.thr ||= { x: e.x, z: e.z, t: sim.t }; };
// 말한 표적이 움직이면 겨눌 자리도 따라간다
const track = (sim, s, q) => { if (q.n19) { const e = sim.view.enemies.find(e => e.n === q.n19 && !e.gone); if (e) { q.x = e.x; q.z = e.y; } } else if (q.any && q.ph !== 2) { const c = sim.mid(s), t = sim.t, E = sim.view.enemies.filter(e => !e.gone && !e.ar && t - e.lt < N.age).sort((a, b) => hyp(a.x - c.x, a.y - c.z) - hyp(b.x - c.x, b.y - c.z)); if (E.length && !E.some(e => hyp(e.x - q.x, e.y - q.z) < 20)) { q.x = E[0].x; q.z = E[0].y; q.name = '표적 ' + E[0].n; } } };
const aim0 = S.aimed; S.aimed = function (s, q, l, c) {
  const g = mine(s, q) && l.find(m => m.w.g === 'sr'); if (!g || !q.c9 && /장갑차|전차|탱크/.test(s.R?.text || '')) return aim0.call(this, s, q, l, c); const t = this.t; q.T0 ??= t; track(this, s, q);
  const e = this.snNow(s, q, g); if (e) { if (q.ph !== 2) { if (!q.on) { q.on = 1; this.rec(s, '완료', `저격 자리 잡음. 표적까지 ${Math.round(near(e, g))}m`); } if (q.ph !== 1 || !q.sp9) { q.sp9 = 1; for (const m of l) if (m !== g && !m.task) this.cover(m, g.x, g.z, 9, e, '주변 경계'); } } fire(this, s, q, g, e); }
  else if (q.ph === undefined && (q.mv9 || 0) >= N.mv) { return stay(this, s, q, g, c); }
  const was = q.ph, r = aim0.call(this, s, q, l, c); if (s.step === q || s.steps.includes(q)) {
    if (was === undefined && q.ph === 1 && s.step?.sub) { q.mv9 = (q.mv9 || 0) + 1; s.step.sn9 = 1; if (!this.view.enemies.some(e => !e.gone && hyp(e.x - c.x, e.y - c.z) < 60)) s.step.quiet = 0; if (q.mv9 === 1 && !q.sm9) { q.sm9 = 1; this.say(s, ['sn19mv'], 1); } } // 까닭을 말하고 옮긴다
    if (q.ph === 2 && !q.any && !e && t - q.t1 > 15 && !q.no9) { q.no9 = 1; } } return r;
};
// 더 옮겨도 소용없으면 바로 보고하고 그 자리에서 살핀다. 나타나면 쏜다
const stay = (sim, s, q, g, c) => { q.ph = 2; q.t0 ??= sim.t; q.t1 = sim.t + 60; q.k0 ??= g.kills; q.p = [g.x, g.z]; q.sh9 = 9; q.wn = 1; q.sd9 = 1; s.path = null; s.snipe = { x: q.x, z: q.z, r: N.r1 }; if (!q.rp9) { q.rp9 = 1; sim.say(s, ['sn19no'], 1); sim.rec(s, '보고', '표적이 보이는 자리를 찾지 못함. 그 자리에서 계속 살핌'); } sim.post(s, c.x, c.z, 9); };
// 옮긴 자리에서도 안 보일 때: 두 번까지만 다시 옮긴다
const sh0 = S.snShift; S.snShift = function (s, q, g, t) { if (!mine(s, q)) return sh0.call(this, s, q, g, t); if (t - q.t1 < 7) return false; if ((q.mv9 || 0) >= N.mv) { if (!q.rp9) { const c = this.mid(s); stay(this, s, q, g, c); q.t1 = t - 8; } return false; } return sh0.call(this, s, q, g, t); };
const br0 = S.brain; S.brain = function (s) {
  if (s.id === 'rc' && !s.side && !this.over && s.wt19 > this.t && !s.step && !s.steps.length) { if (s.fo) s.fo.t = this.t; else this.scoutOrder(s, [{ act: 'snipe' }]); const g = sr(this, s), e = g && this.snNow(s, { any: 1 }, g), v = !e && g && this.view.enemies.find(e => !e.gone && !e.ar && this.t - e.lt < 12 && hyp(e.x - g.x, e.y - g.z) < 200); if (e || v) { s.wt19 = 0; const q = s.step = { act: 'snipe', x: e ? e.x : v.x, z: e ? e.z : v.y, name: '보이는 적', any: 1, i19: 1, n19: 0 }; s.hold = 0; s.path = null; if (e) fire(this, s, q, g, e); } }
  // 저격 자리로 가다가 막혀 서 있으면 지금 자리에서 살핀다
  if (s.id === 'rc' && !s.side && !this.over && s.step?.sub && s.step.act === 'move' && mine(s, s.steps[0])) { const k = s.step, c = this.mid(s); if (!k.w19 || hyp(k.w19.x - c.x, k.w19.z - c.z) > 3) k.w19 = { x: c.x, z: c.z, t: this.t }; else if (this.t - k.w19.t > 12) { const q = s.step = s.steps.shift(), g = sr(this, s); s.path = null; q.mv9 = 9; if (g) stay(this, s, q, g, c); } }
  if (s.id === 'rc' && !s.side && !this.over && !this.learn && (!M.isC || M.war27) && s.step?.sub && s.step.act === 'move' && mine(s, s.steps[0])) { const q = s.steps[0], g = sr(this, s); if (g) { track(this, s, q); const e = this.snNow(s, q, g); if (e) { s.step = s.steps.shift(); s.path = null; for (const m of this.ok(s)) if (m !== g) { m.goal = m.path = null; } if (!q.on) { q.on = 1; this.rec(s, '자체 판단', `이동 중 표적이 보여 멈춰서 저격. 표적까지 ${Math.round(near(e, g))}m`); } fire(this, s, q, g, e); for (const m of this.ok(s)) if (m !== g && !m.task && !m.panic) this.cover(m, g.x, g.z, 9, e, '주변 경계'); } } }
  return br0.call(this, s);
};
})(window);
