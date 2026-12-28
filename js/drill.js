// 은밀 접근과 기습, 그리고 이동하다 마주친 적과 싸우는 기동 사격
(function (G) {
const M = G.M, S = G.Sim.prototype, { clamp } = M, hyp = Math.hypot, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), Y = m => M.h(m.x, m.z) + (m.up || 0), avg = (L, k) => L.reduce((a, m) => a + (m[k] || 0), 0) / Math.max(1, L.length);
const foot = s => !s.side && !s.hv && s.id !== 'rc' && s.id !== 'mt' && s.id !== 'hq', free = m => m.state === 'ok' && !m.panic && !m.task && !m.cl && !m.lock && !m.cb;
// ---------- 은밀 접근: 적이 있을 만한 곳에서는 더 천천히 가고, 자리를 잡으면 명령을 기다린다 ----------
const HID = [0, .62, .5, .36, .25];
const assign0 = S.assign; S.assign = function (s, st, app, fc) {
  const rd = s.rdy, hit = rd && !s.found && st.some(q => ['attack', 'clear', 'firefree', 'pzf', 'c4', 'cover', 'suppress'].includes(q.act) && !q.quiet); if (!app && st.some(q => !G.SOFT.has(q.act) || q.act === 'firefree')) s.rdy = null;
  const r = assign0.call(this, s, st, app, fc); if (!foot(s) || M.isC || this.learn) return r;
  for (const k of s.steps) if (k.quiet && !k.sub && !k.snk && ['move', 'attack'].includes(k.act) && k.x !== undefined) { k.snk = k.act === 'attack' ? 2 : 1; k.act = 'move'; if (s.roe !== 'hold') { s.roe = 'stealth'; s.found = 0; } }
  if (hit) this.ambush9(s, rd); return r;
};
// 기습: 첫 몇 초 동안 적은 제대로 맞서지 못한다
S.surprise = function (s, x, z) { const t = this.t; s.shk = t + 12; s.shA = t + 10; for (const e of this.men) if (e.side !== s.side && e.state === 'ok' && hyp(e.x - x, e.z - z) < 40 && t - (e.fireT || -99) > 6) { e.srp = t + rnd(3.5, 6.5); e.sup = Math.min(1, e.sup + .3); e.burst = 0; } };
S.ambush9 = function (s, p) { s.roe = 'free'; s.found = 0; s.sn9 = 1; this.surprise(s, p.x, p.z); s.supp = { x: p.x, z: p.z, end: this.t + 5 }; s.wait = this.t + 4.5; this.stats.amb = (this.stats.amb || 0) + 1; this.rec(s, '자체 판단', '들키지 않은 자리에서 기습. 몇 초 동안 적이 제대로 맞서지 못함'); };
const inf0 = S.infOff; S.infOff = function (s, q) { const f = s.found; inf0.call(this, s, q); if (!f) this.surprise(s, q.x, q.z); };
const shoot0 = S.shoot; S.shoot = function (m, dt) {
  if (m.srp > this.t) { m.burst = 0; return; }
  // 기동 사격 중인 조는 뛰면서도 쏜다
  if (m.mfm > this.t && m.goal && m.tgt && !m.task) { const g = m.goal, p = m.path; m.goal = null; m.wf = 1; shoot0.call(this, m, dt); m.wf = 0; if (!m.goal && m.state === 'ok') { m.goal = g; m.path = p; } return; }
  shoot0.call(this, m, dt);
};
S.sneakTick = function (s, q, c, l) {
  const t = this.t, T = this.tier(s), V = this.view.enemies.filter(e => !e.gone && !e.ar), near9 = V.some(e => hyp(e.x - c.x, e.y - c.z) < 95) || hyp(q.x - c.x, q.z - c.z) < 60; s.slw = near9 ? 1 : 0; s.sn9 = HID[T] * (near9 ? 1 : 1.25); if (s.found) { s.sn9 = 1; s.slw = 0; q.snk = 0; q.quiet = 0; if (q.act === 'move' && V.length) q.act = 'attack'; s.path = null; return false; }
  const E = V.filter(e => hyp(e.x - q.x, e.y - q.z) < 55).sort((a, b) => hyp(a.x - c.x, a.y - c.z) - hyp(b.x - c.x, b.y - c.z)), e = E[0], go = hyp(q.x - c.x, q.z - c.z); if (!e && go > 9) return false; const d = e ? hyp(e.x - c.x, e.y - c.z) : 0; if (e) { const see = l.filter(m => { const v = M.los(m.x, Y(m) + 1.2, m.z, e.x, M.h(e.x, e.y) + 1.1, e.y); return v >= 0 && v < 1.7; }).length; if (!(d < 52 && see >= Math.min(3, l.length * .4) || d < 26 || go < 9)) return false; }
  if (!e) { if (go > 5) return false; return false; }
  s.rdy = { x: e.x, z: e.y, t }; s.step = null; s.path = null; s.hold = 1; s.ax = c.x; s.az = c.z; s.slw = 1; for (const m of l) if (free(m)) { m.goal = m.path = null; this.cover(m, m.x, m.z, 6, { x: e.x, z: e.y }, '숨어서 대기'); if (m.goal) m.goal.run = 3; }
  if (q.snk === 2) { this.rec(s, '완료', `들키지 않고 표적까지 ${Math.round(d)}m 접근. 곧바로 기습`); this.ambush9(s, s.rdy); s.steps.unshift({ act: 'attack', x: q.x, z: q.z, name: q.name }); s.rdy = null; return true; }
  this.say(s, ['atkrdy'], 2); this.rec(s, '완료', `공격 준비 끝. 표적까지 ${Math.round(d)}m, 들키지 않음. 공격 명령을 기다림`); return true;
};
const brain0 = S.brain; S.brain = function (s) {
  if (foot(s)) {
    const q = s.step, l = this.ok(s); if (q?.snk && l.length) { if (this.sneakTick(s, q, this.mid(s), l)) return; }
    else if (s.rdy) { s.sn9 = HID[this.tier(s)]; if (s.found) { s.rdy = null; s.sn9 = 1; s.roe = 'free'; } } else if (s.sn9 !== 1) { s.sn9 = 1; s.slw = 0; if (s.roe === 'stealth' && !q?.quiet && !q?.inf && q) s.roe = 'free'; }
    if (s.mf && (!q || !['move', 'attack', 'recon', 'defend'].includes(q.act) || this.t - s.mf.on > 2)) this.manEnd(s);
  }
  brain0.call(this, s);
};
// ---------- 기동 사격: 한 조가 쏘는 동안 다른 조가 유리한 자리로 뛰고, 번갈아 이어 간다. 숙련 분대부터 쓴다 ----------
S.manEnd = function (s) { if (!s.mf) return; s.mf = null; s.supp = null; s.path = null; for (const m of s.men) { m.mfm = 0; m.mfb = 0; } const l = this.ok(s); if (l.length) { s.ax = avg(l, 'x'); s.az = avg(l, 'z'); } };
S.manv = function (s, q, l, c, hot, foes) {
  const t = this.t; if (!foot(s) || M.isC || this.learn || s.ride || q.quiet || q.fast || q.snk || q.adv || ['hold', 'avoid', 'ambush', 'stealth'].includes(s.roe) || this.tier(s) < 3) return false;
  let K = s.mf; if (!hot && !K) return false; const E = this.men.filter(e => e.side !== s.side && e.state === 'ok' && (e.seen || t - (e.spotT || -99) < 7) && hyp(e.x - c.x, e.z - c.z) < 125).sort((a, b) => hyp(a.x - c.x, a.z - c.z) - hyp(b.x - c.x, b.z - c.z)), eff = l.filter(free); if (!E.length || eff.length < 3) { if (K) this.manEnd(s); return false; }
  const n0 = E[0], N = E.filter(e => hyp(e.x - n0.x, e.z - n0.z) < 28), g = { x: avg(N, 'x'), z: avg(N, 'z') }, D = hyp(g.x - c.x, g.z - c.z); if (D < 13 || N.length > eff.length * 2.2) { if (K) this.manEnd(s); return false; }
  if (!K) { const R = eff.slice().sort((a, b) => (b.mg ? 3 : 0) - (a.mg ? 3 : 0)); K = s.mf = { t0: t, n: 0, tm: [R.filter((_, i) => i % 2 === 0), R.filter((_, i) => i % 2)], nx: 0, b: 0, sg: Math.random() < .5 ? 1 : -1 }; this.rec(s, '자체 판단', '기동 사격. 한 조가 쏘는 동안 다른 조가 유리한 자리로 이동'); this.shout(this.leader(s), '1조 사격! 2조 나를 따라 뛰어!', 1); this.sig(s); }
  K.on = t; s.contactT = t; s.thr = { x: g.x, z: g.z, t }; s.supp = { x: g.x, z: g.z, end: t + 1.2 }; s.wd = null; K.tm = K.tm.map(T => T.filter(m => eff.includes(m))); if (!K.tm[0].length || !K.tm[1].length) { K.tm = [eff.filter((_, i) => i % 2 === 0), eff.filter((_, i) => i % 2)]; }
  const mv = K.tm[1 - K.b], done = mv.every(m => !m.goal); if (K.n && !(t > K.nx || done && t > K.nx - 3.2)) return true;
  // 역할을 바꾼다
  if (K.n) K.b ^= 1; K.n++; K.nx = t + 5.5; const B = K.tm[K.b], X = K.tm[1 - K.b], ph = avg(X, 'sup') > .6; for (const m of B) { m.mfm = 0; m.mfb = t + 6; if (M.coverAt(m.x, m.z, g.x, g.z) < .35) this.cover(m, m.x, m.z, 5, g, '엄호 사격 자리'); else m.goal = m.path = null; }
  if (ph) return true; const xc = { x: avg(X, 'x'), z: avg(X, 'z') }, d = hyp(g.x - xc.x, g.z - xc.z) || 1, a0 = Math.atan2(xc.x - g.x, xc.z - g.z), sg = K.b ? K.sg : -K.sg, want = Math.max(d < 34 ? d : 26, d - 13), taken = [];
  for (const m of X) {
    let b = null, bs = -1e9; for (let i = 0; i < 26; i++) { const a = a0 + sg * rnd(0, .5), r = want + rnd(-5, 5), w = M.nearWalk(g.x + Math.sin(a) * r, g.z + Math.cos(a) * r), k = hyp(w[0] - m.x, w[1] - m.z); if (k > 24 || M.wet[M.ci(...w)]) continue; const L = M.los(w[0], M.h(...w) + 1, w[1], n0.x, Y(n0) + 1, n0.z); let v = M.coverAt(w[0], w[1], g.x, g.z) * 6 + (L >= 0 && L < 1.8 ? 2.5 : 0) - Math.abs(k - 11) * .12; for (const o of taken) if (hyp(o[0] - w[0], o[1] - w[1]) < 2.6) v -= 3; if (v > bs) { bs = v; b = w; } }
    if (!b) continue; taken.push(b); m.hold = 0; m.mfb = 0; m.mfm = t + 6; this.go(m, b[0], b[1], 2, '기동 사격');
  }
  if (K.n % 3 === 0 && X[0]) this.shout(X[0], ['쏴 줘, 뛴다!', '바꿔! 이제 우리가 쏜다!', '옆으로 붙어, 계속 쏴!'][K.n / 3 % 3 | 0], .8); return true;
};
const hit0 = S.tcHit, sup0 = S.tcSup;
S.tcHit = function (m, T) { const t = this.t; return hit0.call(this, m, T) * (m.wf ? .5 : m.mfb > t ? 1.35 : 1) * (T?.mfm > t && T.mv ? .62 : 1); };
S.tcSup = function (m) { return sup0.call(this, m) * (m.mfb > this.t || m.wf ? 1.7 : 1); };
})(window);
