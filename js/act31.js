// 11.31 분대 행동 네 가지: (1) 멈춘 분대의 사방 경계 (2) 총탄 속 부상자 구조 (3) 건물 진입 전 수류탄 (4) 참호와 건물에서 맞힐 수 있으면 나가지 않고 공격
// 아군에게만 쓴다. 훈련은 정해진 흐름이 있어 그대로 둔다
(function (G) {
const M = G.M, S = G.Sim.prototype, hyp = Math.hypot, near = (a, b) => hyp(a.x - b.x, a.z - b.z), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), mix = (a, b, k) => a + (b - a) * k;
const C = G.ACT31 = { quiet: 15, smk: 2.4, cov: 3.5, sup: .35, max: 12, stall: 20, push: 40, rg: 130, far: 26 };
const on = (W, s) => !s.side && !M.isC && !W.learn && !W.over, foot = s => !s.hv && s.id !== 'mt' && s.id !== 'hq' && !s.ride;

// ---------- (1) 사방 경계 ----------
// 싸움이 없고 자리에 멈춘 분대는 저마다 다른 방향을 맡는다. 자리를 옮기거나 사람이 줄 때만 다시 나눈다
const idle = m => m.state === 'ok' && !m.goal && !m.task && !m.panic && !m.cl && !m.lock && !m.cb && !m.anim && !m.tgt && !m.up;
const split = (W, s, l) => {
  const T = s.thr, c = { x: l.reduce((a, m) => a + m.x, 0) / l.length, z: l.reduce((a, m) => a + m.z, 0) / l.length }, f = T ? Math.atan2(T.x - c.x, T.z - c.z) : s.hd ?? M.hdg, R = new Map(), b = s.gar != null ? M.buildings[s.gar] : null;
  const L = l.filter(m => { if (!b || W.inb(m) !== s.gar) return true; if (m.win) R.set(m, Math.atan2(m.win.ox, m.win.oz)); else { const d = b.doors.slice().sort((p, q) => hyp(p.ix - m.x, p.iz - m.z) - hyp(q.ix - m.x, q.iz - m.z))[0]; if (!d) return true; R.set(m, Math.atan2(d.ox - m.x, d.oz - m.z)); } return false; }), n = L.length; if (!n) return R;
  // 참호 안이면 앞을 더 많이 보고 양옆과 뒤를 한 명씩 맡는다. 트인 곳이면 고르게 나눈다
  const tr = L.filter(m => M.trenchG[M.ci(m.x, m.z)]).length > n / 2, k = Math.max(1, n - 3), A = tr && n > 3 ? [...Array.from({ length: k }, (_, i) => k > 1 ? mix(-.7, .7, i / (k - 1)) : 0), 1.75, 3.14, -1.75] : Array.from({ length: n }, (_, i) => i / n * 6.283), F = A.map(a => wrap(f + a));
  // 기관총은 앞을 맡고, 나머지는 자기가 선 쪽 바깥을 본다
  const Q = L.slice().sort((a, b) => (b.mg ? 1 : 0) - (a.mg ? 1 : 0) || near(b, c) - near(a, c)); for (const m of Q) { const o = m.mg ? f : near(m, c) > .6 ? Math.atan2(m.x - c.x, m.z - c.z) : f; let j = 0, v = 9; F.forEach((a, i) => { const d = Math.abs(wrap(a - o)); if (d < v) { v = d; j = i; } }); R.set(m, F.splice(j, 1)[0]); }
  return R;
};
const watch = (W, s) => {
  const t = W.t; if (!on(W, s) || !foot(s) || s.id === 'rc' && (s.fo || s.snipe) || t - s.contactT < C.quiet || s.supp || s.cvP || s.step && !['defend', 'halt', 'ambush', 'follow'].includes(s.step.act)) { s.w31 = null; return; }
  const l = W.ok(s).filter(m => m.state === 'ok'), I = l.filter(idle); if (I.length < 2 || I.length < l.length * .6) { s.w31 = null; return; }
  const k = I.map(m => m.i).join() + '|' + s.gar, w = s.w31; if (w && w.k === k && I.every(m => hyp(m.x - w.p.get(m)[0], m.z - w.p.get(m)[1]) < 1.5)) return;
  s.w31 = { k, p: new Map(I.map(m => [m, [m.x, m.z]])), R: split(W, s, I) };
};
const th0 = S.think; S.think = function (m) {
  const r = th0.call(this, m), w = m.s.w31; if (!w || m.side) return r; const a = w.R.get(m); if (a === undefined || !idle(m) || m.ln > this.t || m.guard || m.act !== '대기') return r; m.face = a; m.act = '사방 경계'; return r;
};

// ---------- (2) 총탄 속 구조 ----------
// 싸우는 중에는 엄호 사격과 연막을 먼저 하고, 한 분대에서 한 명만 간다
const hurt = v => v.state === 'down' && !v.stable, going = m => m.state === 'ok' && m.task && !m.task.k && m.task.v && hurt(m.task.v);
const only = (L, v, f) => { const K = L.filter(o => o !== v && hurt(o)).map(o => [o, o.skip]); for (const [o] of K) o.skip = 1e9; try { f(); } finally { for (const [o, k] of K) o.skip = k; } };
const cover = (W, s, T) => { if (s.roe === 'free' && s.id !== 'rc' && foot(s) && (!s.supp || s.supp.r31)) s.supp = { x: T.x, z: T.z, end: W.t + 1.5, r31: 1 }; };
const aid0 = S.aid; S.aid = function (s, l, hot) {
  const t = this.t, T = s.thr; if (!on(this, s) || !hot || !T || s.id === 'mt' || s.hv) { s.rs31 = null; return aid0.call(this, s, l, hot); }
  const gs = s.men.filter(going).sort((a, b) => b.task.st - a.task.st || near(a, a.task.v) - near(b, b.task.v)), g = gs[0]; if (g) { s.rs31 = null; for (const m of gs.slice(1)) if (m.task.st === 0) { const v = m.task.v; if (v.help === m) v.help = null; m.task = m.anim = null; m.goal = m.path = null; } /* 조용할 때 여럿이 나섰는데 다시 총탄이 날아오면 한 명만 남는다 */ if (g.task.st !== 1) cover(this, s, T); return; } // 이미 한 명이 갔다. 데려올 때까지 나머지는 쏜다
  const F = this.men.filter(v => !v.side && hurt(v)), ok = v => !(t < (v.skip || 0)) && !(v.help && v.help.state === 'ok' && v.help.task?.v === v), c = this.mid(s), ord = t < (s.aidT || 0), D = v => hyp(v.x - c.x, v.z - c.z);
  const Q = F.filter(v => ok(v) && (v.s === s ? D(v) < 60 || ord : ord && D(v) < 120 && (!s.aidF || v.s.id === s.aidF))); if (!Q.length) { s.rs31 = null; return; }
  let R = s.rs31; if (!R || !Q.includes(R.v)) R = s.rs31 = { v: ord && Q.includes(s.aidV) ? s.aidV : Q.sort((a, b) => (b.s === s) - (a.s === s) || D(a) - D(b))[0], t0: t }; const v = R.v, go = () => only(F, v, () => aid0.call(this, s, l, hot));
  if (this.inb(v) >= 0 && !this.foesIn(this.inb(v), 0).length || [0, .35, .7].every(k => this.danger(mix(v.x, c.x, k), mix(v.z, c.z, k), s) < .2)) return go(); // 부상자와 가는 길이 적에게 드러나지 않으면 바로 간다
  cover(this, s, T); const dx = T.x - v.x, dz = T.z - v.z, d = hyp(dx, dz) || 1, q = Math.min(6, d * .4), p = { x: v.x + dx / d * q, z: v.z + dz / d * q };
  if (!R.sm && !(M.smokeOn(v.x, v.z, T.x, T.z) > 0)) { const m = this.toss9 && d > 18 && l.filter(m => m.smk > 0 && !m.task && !m.panic && !m.cl && !m.lock && m.anim !== 'throw' && this.inb(m) < 0 && near(m, p) < 27 && m.sup < .85).sort((a, b) => b.aim - a.aim)[0]; if (m) { this.toss9(m, p.x, p.z, 'aid'); R.sm = t; s.skT = t + 24; this.stats.sm31 = (this.stats.sm31 || 0) + 1; this.rec(s, '자체 판단', `${G.josa(v.name, '을', '를')} 구하려고 연막탄을 던지고 엄호 사격`); } }
  const E = this.men.filter(e => e.side && e.state === 'ok' && e.seen && hyp(e.x - T.x, e.z - T.z) < 30), low = !E.length || E.reduce((a, e) => a + e.sup, 0) / E.length > C.sup;
  if (R.sm ? t - R.sm > C.smk : M.smokeOn(v.x, v.z, T.x, T.z) > 0 || t - R.t0 > C.cov && low || t - R.t0 > C.max) go();
};
const do0 = S.doTask; S.doTask = function (m) { const s = m.s, k = m.task; if (on(this, s) && k && !k.k && k.v && k.st !== 1 && s.thr && this.t - s.contactT < 9) cover(this, s, s.thr); return do0.call(this, m); };

// ---------- (3) 건물 진입 ----------
// 안에 적이 있는 것을 알면 반드시 수류탄이 먼저다. 문 앞에 모인 사람에게 수류탄이 없으면 가진 사람이 문 앞으로 온다
// 문 앞으로 가는 길이 그 건물 안을 지나는 사람은 먼저 들어가게 되므로, 밖에서 엄호한다
const round = (W, s, q, l) => {
  const b = M.buildings[q.b], L = l.filter(m => m.goal && m.why === '문 옆에 붙음' && W.inb(m) !== q.b), X = L.filter(m => { const p = M.path(m.x, m.z, m.goal.x, m.goal.z); let a = [m.x, m.z]; for (const e of p) { const n = Math.max(1, Math.ceil(hyp(e[0] - a[0], e[1] - a[1]))); for (let i = 1; i <= n; i++) if (M.bld[M.ci(mix(a[0], e[0], i / n), mix(a[1], e[1], i / n))] === q.b) return true; a = e; } return false; });
  if (!X.length || X.length === L.length) return; for (const m of X) { m.goal = m.path = null; W.cover(m, m.x, m.z, 7, { x: b.x, z: b.z }, '건물 엄호'); } q.pt = W.t - Math.min(6, X.length * 3); /* 못 오는 사람을 기다리지 않는다 */
};
const clr0 = S.clearB; S.clearB = function (s, q, l, c, hot, foes) {
  const p0 = q.ph, r = clr0.call(this, s, q, l, c, hot, foes), t = this.t; if (p0 === 0 && q.ph === 1 && on(this, s) && s.id !== 'sf') round(this, s, q, l); if (!on(this, s) || s.id === 'sf' || s.step !== q || q.ph !== 2 || q.nd || !q.d) return r;
  const b = M.buildings[q.b], d = q.d, F = this.foesIn(q.b, 0).filter(e => e.seen || t - (e.spotT || -99) < 25 || t - (e.fireT || -99) < 6), V = F[0] || this.view.enemies.filter(e => !e.gone && !e.ar && t - e.lt < 25 && hyp(e.x - b.x, e.y - b.z) < Math.max(b.w, b.d) / 2 + 3).map(e => ({ x: e.x, z: e.y }))[0]; if (!V || this.pol(s, 'nd') === 0) return r; q.had = 1;
  q.n31 ??= t; q.y31 = '시간'; if (t - q.n31 > 7) return r; q.y31 = '아군'; const x = mix(d.ix, V.x, .7), z = mix(d.iz, V.z, .7); if (this.men.some(m => !m.side && m.state !== 'dead' && (this.inb(m) === q.b || m.s !== s && (hyp(m.x - x, m.z - z) < 6 || m.goal && M.bld[M.ci(m.goal.x, m.goal.z)] === q.b)))) return r; // 아군이 안에 있으면 던지지 않는다
  const g = l.filter(m => m.nade > 0 && !m.task && !m.panic && !m.cl && !m.lock && m.anim !== 'throw' && hyp(m.x - d.ox, m.z - d.oz) < C.far).sort((a, b) => hyp(a.x - d.ox, a.z - d.oz) - hyp(b.x - d.ox, b.z - d.oz))[0]; q.y31 = '던질 사람'; if (!g) return r;
  q.pt = Math.max(q.pt, t + .8); if (hyp(g.x - d.ox, g.z - d.oz) > 5) { if (!g.goal || hyp(g.goal.x - d.ox, g.goal.z - d.oz) > 3) { g.hold = 0; this.go(g, d.ox - d.nx * .7 + d.nz * 1.5, d.oz - d.nz * .7 - d.nx * 1.5, 2, '문 옆에 붙음'); } return r; }
  q.y31 = ''; g.goal = g.path = null; g.nade--; g.anim = 'throw'; g.animT = t; g.cd = 1.6; this.nades.push({ x: g.x, z: g.z, tx: x, tz: z, t0: t + .4, land: t + 1.3, boom: t + 2.4, side: 0, by: g, b: q.b }); this.shout(g, '수류탄 넣는다!', 1); this.note(g, '건물 안에 수류탄을 넣었다'); q.nd = 1; q.pt = t + 2.5; return r;
};

// ---------- (4) 엄폐한 채 공격 ----------
// 공격 명령을 받았어도 참호나 건물에서 적이 보이고 맞힐 수 있으면 그 자리에서 쏜다. 한동안 성과가 없거나 보이는 적이 없으면 나아간다
const safe = (W, m) => M.trenchG[M.ci(m.x, m.z)] || W.inb(m) >= 0;
const tac0 = S.tac; S.tac = function (s, q, l, c, hot, foes) {
  const t = this.t; if (!on(this, s) || !foot(s) || s.id === 'rc' || s.tc || s.mf || q.adv || q.sub || q.goF || q.fast || q.quiet || q.inf === 1 || s.roe !== 'free' || t < (q.nf31 || 0)) { s.hf31 = null; return tac0.call(this, s, q, l, c, hot, foes); }
  const o = s.ho31; let H = s.hf31; if (H && H.q !== q) { if (t - H.t0 < 4 && hyp(o.x - q.x, o.z - q.z) < 22) H.q = q; else H = s.hf31 = null; } /* 무전은 두 번씩 말하니 바로 이어진 같은 명령은 한 명령으로 본다 */ if (!H && o && o.q !== q && t - o.t < 45 && hyp(o.x - q.x, o.z - q.z) < 22) { s.ho31 = null; q.nf31 = t + C.push; return tac0.call(this, s, q, l, c, hot, foes); } // 같은 곳을 다시 공격하라고 하면 나아간다
  const eff = l.filter(m => m.state === 'ok' && !m.task && !m.panic), P = eff.filter(m => safe(this, m)), A = P.filter(m => m.tgt && m.tgt.state === 'ok' && m.vis.get(m.tgt) < C.rg), K = s.men.reduce((a, m) => a + m.kills, 0);
  if (!H) { q.a31 ??= t; if (P.length >= eff.length * .5 && A.length < 2 && t - q.a31 < 1.5 && [...foes].some(e => hyp(e.x - c.x, e.z - c.z) < C.rg)) return true; /* 겨눌 틈을 준다 */ if (P.length < eff.length * .5 || A.length < Math.max(2, eff.length * .3)) return tac0.call(this, s, q, l, c, hot, foes); s.hf31 = { q, t0: t, k: K, kt: t, at: t }; s.path = null; for (const m of P) if (m.goal) m.goal = m.path = null; this.stats.hf31 = (this.stats.hf31 || 0) + 1; this.rec(s, '자체 판단', '지금 자리에서 적을 맞힐 수 있어 엄폐한 채 공격'); this.sig(s); }
  const h = s.hf31; s.ho31 = { q, t, x: q.x, z: q.z }; if (A.length) h.at = t; if (K > h.k) { h.k = K; h.kt = t; }
  if (P.length < eff.length * .4 || t - h.at > 4 || t - h.kt > C.stall) { s.hf31 = null; q.nf31 = t + (t - h.at > 4 ? 3 : C.push); s.path = null; this.rec(s, '자체 판단', t - h.at > 4 ? '보이는 적이 없어 다시 나아감' : '그 자리에서는 더 잡지 못해 나아감'); return tac0.call(this, s, q, l, c, hot, foes); }
  s.wd = null; s.pinT = 0; s.ax = c.x; s.az = c.z; return true;
};
const br0 = S.brain; S.brain = function (s) { const r = br0.call(this, s); if (s.hf31 && s.step?.act !== 'attack') s.hf31 = null; watch(this, s); return r; };
})(window);
