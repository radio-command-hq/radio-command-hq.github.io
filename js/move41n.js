// 12.2 분대 이동: 이동과 방어 명령을 받으면 머뭇거리지 않고 말한 곳까지 간다 (snip41n.js 다음, main.js 앞)
// 전에 머뭇거리던 까닭: (1) 적이 모르는 동안 모든 이동이 은밀 이동으로 바뀌어 느리고, 적이 보이면 그 자리에서 이동을 그만뒀다
// (2) 이동 중에도 기동 사격을 되풀이했다 (3) 22m 안에 적이 보일 때마다 세 번까지 5초씩 멈췄다 (4) 적이 멀리 보이기만 해도 약진으로 바뀌었다
// 붙이는 값: 명령 단계 aq41n(저절로 붙은 은밀), rn41n
(function (G) {
const M = G.M, S = G.Sim.prototype, hyp = Math.hypot;
const N = G.MV41N = {
  calm: 90,   // 아는 적이 이보다 멀면 보통 걸음으로 간다(m)
  slow: 45,   // 이 안에 적이 있을 때만 아주 느리게 다가간다(m)
  sup: .42,   // 이보다 심하게 제압되면 뛰지 않고 약진한다
  near: 60, cqb: 9, esup: .45, // 이 안의 적이 눌리지 않았으면 멈춰 쏜다(m), 코앞의 적은 바로 싸운다(m), 적이 눌린 것으로 보는 값
  push: 5, brk: 14, // 한 번 나아가는 시간과, 여럿이 쓰러진 뒤 엄폐하는 시간(초)
  rest: 6,    // 물러나 숨은 뒤 다시 나설 때까지(초)
  fire: 6,    // 이 안에 사격을 받았으면 공격받는 것으로 본다(초)
  stop: 22    // 이 안에서 적과 마주치면 한 번만 멈춰 쏜다(m)
};
const foot = s => !s.side && /^p\d/.test(s.id) && !s.hv && !s.ride, mine = (W, s) => foot(s) && !W.over && !W.learn && !M.isC;
const near = (W, c) => { let d = 1e9; for (const e of W.view.enemies) if (!e.gone) d = Math.min(d, hyp(e.x - c.x, e.y - c.z)); return d; };
// 적 50m 앞에서 "공격 준비 끝"이라며 멈춰 명령을 기다리던 것: 은밀히 가라고 하지 않았으면 기습하고 그대로 간다
const sn0 = S.sneakTick; S.sneakTick = function (s, q, c, l) { const me = mine(this, s); if (me && q.act === 'move' && q.snk && q.snk !== 2 && !G.hid41n(s)) q.snk = 2; const r = sn0.call(this, s, q, c, l); if (me && s.slw && q.snk) s.slw = near(this, c) < N.slow ? 1 : 0; return r; };
// 한꺼번에 여러 명이 쓰러져 엄폐물로 물러난 뒤에는, 절반 넘게 남아 있으면 하던 명령을 이어 간다. 전에는 명령이 사라져 그 자리에 섰다
const f30 = S.fast3; S.fast3 = function (s, ...a) { const q = s.step, T = s.thr;
  // 여럿이 쓰러져도 몸을 숨길 곳이 가까우면 등을 보이고 뛰지 않고, 그 자리에서 쏘며 지원을 청한다. 공격 명령은 남는다
  if (mine(this, s) && q && T && !q.fast && ['attack', 'clear', 'move'].includes(q.act) && !s.ride && s.gar == null) {
    const t = this.t, n = s.men.filter(m => m.state === 'down' || m.state === 'dead').length, F = s.ff41n ||= []; for (let i = s.fn41n || 0; i < n; i++) F.push(t); s.fn41n = n; while (F.length && t - F[0] > 15) F.shift();
    const l = this.ok(s); if (F.length > 2 && l.length > s.n0 * .5 && l.reduce((a, m) => a + M.coverAt(m.x, m.z, T.x, T.z), 0) / l.length > .3) { s.ff41n = []; s.f3 = []; s.f3n = n; s.f3t = t; s.pinS = t; dig(this, s, T, N.brk); this.say(s, ['pin'], 1); this.rec(s, '자체 판단', '여러 명이 쓰러져 그 자리에 엄폐해 사격. 지원을 기다렸다가 공격을 이어 감'); return true; }
  }
  const r = f30.call(this, s, ...a); if (r && mine(this, s) && s.old9?.length && s.step?.act === 'retreat') s.bk41n = { L: s.old9, R: s.R, n: 0 }; return r; };
const again = (W, s) => { const b = s.bk41n; if (!b) return; if (s.R !== b.R || s.step && s.step.act !== 'retreat' || s.steps.length || W.prop?.s === s || s.rt29a) { s.bk41n = null; return; } if (s.step) return; b.n += .5; if (b.n < N.rest || W.avgSup(s) > .3) return; s.bk41n = null; if (W.ok(s).length <= s.n0 * .5) return; s.steps = b.L.map(q => ({ ...q })); s.hold = 0; s.wait = 0; W.rec(s, '자체 판단', '숨을 고르고 하던 명령을 이어 감'); };
// 공격: 사격을 받는 동안에는 가까운 적을 눌러 놓기 전에 뛰어들지 않는다. 엄폐해 쏘다가 틈을 보아 짧게 나아가기를 되풀이한다. "돌격"(q.fast)은 그대로 달려든다
const dig = (W, s, T, sec) => { s.brk = Math.max(s.brk || 0, W.t + sec); if (s.mf) W.manEnd(s); s.path = null; for (const m of W.ok(s)) { if (m.task || m.cl || m.lock || m.cb || m.panic) continue; m.mfm = 0; if (M.coverAt(m.x, m.z, T.x, T.z) >= .5) { m.goal = m.path = null; continue; } m.goal = m.path = null; W.cover(m, m.x, m.z, 8, T, '엄폐해 사격'); if (m.goal && hyp(m.goal.x - m.x, m.goal.z - m.z) > 10) m.goal = null; if (!m.goal) m.st = 2; } };
const care = (W, s) => {
  const q = s.step, t = W.t; if (!q || !['attack', 'clear'].includes(q.act) || q.fast || q.snk || s.gar != null || s.brk > t || t < (q.cf41n || 0) || !G.under41n(W, s)) return; const E = new Map(); for (const m of W.ok(s)) for (const [e, d] of m.vis) if (e.side && e.state === 'ok' && !(e.sup > N.esup) && d < (E.get(e) ?? N.near)) E.set(e, d);
  if (!E.size) return; const [e, d] = [...E].sort((a, b) => a[1] - b[1])[0]; if (d < N.cqb) return; const h = Math.min(11, 5 + E.size * 1.2); q.cf41n = t + h + N.push; dig(W, s, e, h); s.thr = { x: e.x, z: e.z, t }; if (!q.cr41n) { q.cr41n = 1; W.rec(s, '자체 판단', '사격을 받아 엄폐. 적을 누른 뒤 나아감'); }
};
const br0 = S.brain; S.brain = function (s) {
  if (mine(this, s)) { again(this, s); care(this, s); } const q = s.step; if (!q || !mine(this, s) || q.x === undefined || q.snk || q.fast || !(q.act === 'move' && (!q.sub || ['defend', 'ambush'].includes(s.steps[0]?.act))) || ['hold', 'avoid'].includes(s.roe)) return br0.call(this, s);
  const t = this.t, c = this.mid(s), hid = G.hid41n(s);
  if (q.quiet && !hid && !q.aq41n) { q.aq41n = 1; q.tr19 = 1; /* 적이 보여도 이동을 그만두지 않는다 */ } if (q.aq41n) { const u = !this.al28 && !s.found && near(this, c) < N.calm ? 1 : 0; if (!u && s.roe === 'stealth') s.roe = 'free'; q.quiet = u; }
  if (hid || q.quiet) return br0.call(this, s); if ((q.st28 || 0) < 2) q.st28 = 2;
  // 적이 쏘거나 보여도 심하게 제압되지 않으면 뛰어서 간다
  const l = this.ok(s), hot = t - s.contactT < 9, face = q.st28 < 3 && l.some(m => [...m.vis].some(([e, d]) => e.state === 'ok' && d < N.stop)); if (!hot || face || s.brk > t || G.under41n(this, s) || this.avgSup(s) > N.sup) return br0.call(this, s);
  q.fast = 1; if (s.mf) this.manEnd(s); try { return br0.call(this, s); } finally { q.fast = 0; }
};
// ---------- 돌격 연막: 그 분대가 몇 초 안에 실제로 사격을 받았을 때만 스스로 친다. 명령받은 연막은 그대로 친다 ----------
const hu0 = S.hurt; S.hurt = function (m, by, ...a) { if (m && !m.side && by?.side) m.s.ua41n = this.t; return hu0.call(this, m, by, ...a); };
const under = G.under41n = (W, s) => { if (W.avgSup(s) > .05) s.ua41n = W.t; return W.t - (s.ua41n ?? -99) < N.fire; };
const ps0 = S.psmoke; if (ps0) S.psmoke = function (s) { if (!s.side && !under(this, s) && !this.ok(s).some(m => m.task?.v && m.task.st !== 1 && m.task.v.state === 'down')) return; return ps0.call(this, s); };
const sa0 = S.sapper; if (sa0) S.sapper = function (s, ...a) { if (!s.side && !M.isC && !this.learn && !under(this, s)) s.cs29 = Math.max(s.cs29 || 0, this.t + .6); return sa0.call(this, s, ...a); };
})(window);
