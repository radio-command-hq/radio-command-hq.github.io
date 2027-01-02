// 11.8 전투: 직접 명령을 받은 시에라, 포반 보급, 수류탄 전 물러서기, 초소의 적, 적 숙련도, 짧은 기록의 보급
(function (G) {
const S = G.Sim.prototype, M = G.M, hyp = Math.hypot, near = (a, b) => hyp(a.x - b.x, a.z - b.z), last = a => a[a.length - 1];
const NORET = /(?:후퇴|철수|퇴각|도망)(?:하|가|치)?지\s*(?:마|말)|(?:물러|빠)(?:서|나|지)?지\s*(?:마|말)/, HOLD9 = /사수|방어|지켜|지키|막아|수비|버텨|버티|저지|물러서지|후퇴하지|교전|싸워|싸우/;
// ---------- 직접 명령: 쏘라, 점령하라, 사수하라고 하면 피하지 않고 그 자리에서 싸운다 ----------
const scout0 = S.scoutOrder; S.scoutOrder = function (s, st) {
  scout0.call(this, s, st); const t = this.t, x = (s.pR || s.R)?.text || ''; if (!s.fo && HOLD9.test(x) && st.some(q => ['defend', 'move', 'halt'].includes(q.act)) && !/대기|정찰|감시|관측/.test(x)) s.fo = { t, all: 1, keep: 1, r: 48 };
  if (s.fo && st.some(q => ['attack', 'clear'].includes(q.act))) s.fo.keep = 1; if (s.fo) s.fo.dir = 1;
};
const tick0 = S.scoutTick; S.scoutTick = function (s, c, avg) {
  const o = s.fo, t = this.t; if (o) { const hit = t - (s.uf ?? -99); if (hit < 3) { s.df = t + 8; if (s.roe === 'stealth' && s.found) s.roe = 'free'; } if (hit < 20) return false; } return tick0.call(this, s, c, avg);
};
const as0 = S.assign; S.assign = function (s, st, app, fc) {
  if (!s.side && !app && !st.every(q => G.SOFT.has(q.act))) { const x = s.pR?.text; if (x !== undefined) s.noRet = NORET.test(x) ? 1 : 0; else if (st.some(q => q.act === 'retreat')) s.noRet = 0; s.nd9 = null; const q = st[st.length - 1], p = q?.place; s.nsR = 0; s.ns8 = /^p|^rc/.test(s.id) && p && !p.rel && ['move', 'defend', 'attack'].includes(q.act) && M.nests.find(n => !n.gone && hyp(n.x - p.x, n.z - p.y) < 3) || null; }
  return as0.call(this, s, st, app, fc);
};
const f30 = S.fast3; S.fast3 = function (s, l, c, hot) {
  if (!s.side && (s.noRet || s.id === 'rc' && s.fo)) { s.f3 = []; s.f3n = s.men.filter(m => m.state === 'down' || m.state === 'dead').length; return false; } return f30.call(this, s, l, c, hot);
};
// 시에라는 둘이 쓰러졌을 때 후퇴를 건의하고, 답을 받을 때까지 그 자리에서 버틴다
const loss0 = S.losses; S.losses = function (s, l, c, hot) {
  if (s.side || s.id === 'mt') return loss0.call(this, s, l, c, hot); const t = this.t, stay = s.noRet || s.id === 'rc' && s.fo, P = this.prop; if (stay && l.length > 1 && l.every(m => m.panic) && !(s.rout > t - 20)) s.rout = t - .01;
  if (s.id === 'rc' && l.length > s.n0 * .5) { const n = s.lossN; s.lossN = 0; try { loss0.call(this, s, l, c, hot); } finally { s.lossN = n; } return; }
  loss0.call(this, s, l, c, hot); if (s.id === 'rc' && this.prop && this.prop !== P && this.prop.s === s && stay) { s.fo = { t, all: 1, keep: 1, r: 48, dir: 1 }; this.rec(s, '자체 판단', '답을 받을 때까지 그 자리에서 버티며 싸움'); }
};
// 쏘라고 했는데 한 발도 못 쏘았으면 까닭을 알린다
const aim0 = S.aimed; S.aimed = function (s, q, l, c) {
  const r = aim0.call(this, s, q, l, c); if (!s.side && q.act === 'snipe' && q.t0 !== undefined && s.step !== q && !s.steps.includes(q) && !q.sd9 && !((s.lf ?? -99) >= q.t0)) { q.sd9 = 1; this.info(s, `${G.josa(q.name || '표적', '이', '가')} 여기서 보이지 않아 쏘지 못했습니다. 다른 자리로 보내거나 드론으로 위치를 다시 확인해 주십시오.`); } return r;
};
// ---------- 보급 트럭: 박격포반까지 끝까지 가고, 못 하면 까닭을 말한다 ----------
const note8 = (o, s, x) => (o.sup8 ||= []).push({ t: o.t, n: s?.name || '보급 트럭', x });
const send0 = S.sendTruck; S.sendTruck = function (k, s, c, safe, quiet) { send0.call(this, k, s, c, safe, quiet); if (s && !s.sup && k.who === s && k.st === 'go') { s.tk8 = { k, t: this.t }; note8(this, s, `${this.tn40 > 1 ? G.tkNm40(k, this) : '트럭'} 출발`); } };
const halt0 = S.tkHalt; S.tkHalt = function (k, stay) { const s = k.who; halt0.call(this, k, stay); if (s?.tk8?.k === k) s.tk8 = { ...s.tk8, off: 1 }; };
const full0 = S.filledUp; S.filledUp = function (s, L, k) {
  full0.call(this, s, L, k); s.tk8 = null; const R = s.pR || s.R || this.R0, e = [...R.log].reverse().find(l => l.kind === '완료' && /^(?:트럭|전진기지) 보급/.test(l.text));
  if (s.id === 'mt' && e) e.text = `${k ? '트럭' : '전진기지'} 보급: ${L.length ? L.join(', ') : '받은 포탄 없음'}. 지금 고폭탄 ${s.he}발, 연막탄 ${s.sm}발`; note8(this, s, e ? '보급 완료. ' + e.text.replace(/^\S+ 보급: /, '받은 것: ') : '보급 완료');
};
const tr0 = S.trucksTick; S.trucksTick = function (dt) {
  const was = this.trucks.map(k => k.st); tr0.call(this, dt); this.trucks.forEach((k, i) => { if (k.st === was[i]) return; if (k.st === 'park' && k.who) note8(this, k.who, `${this.tn40 > 1 ? G.tkNm40(k, this) : '트럭'} 도착`); if (k.st === 'load' && was[i] === 'back') note8(this, { name: G.tkNm40(k, this) }, '본진 복귀'); });
  if (this.t < (this.tk8T || 0)) return; this.tk8T = this.t + 1;
  for (const s of this.squads) { const o = s.tk8; if (!o) continue; const k = o.k;
    if (['dead', 'burn'].includes(k.st)) { s.tk8 = null; note8(this, s, '받지 못함. 트럭이 부서짐'); this.info(s, '트럭이 부서져 보급을 받지 못했습니다.'); continue; }
    if (o.off || k.who !== s) { s.tk8 = null; if (k.who || k.st === 'wait' && k.stay) continue; const w = this.t - s.contactT < 25 ? '교전 중이라 트럭까지 가지 못했습니다' : k.hp < .6 ? '트럭이 사격을 받아 돌아갔습니다' : '트럭이 기다리다 돌아갔습니다'; note8(this, s, '받지 못함. ' + w); this.info(s, `보급을 받지 못했습니다. ${w}. 안전해지면 다시 불러 주십시오.`); continue; }
    // 적이 가까워 트럭이 포에서 먼 곳에 섰다
    if (s.id === 'mt' && k.st === 'park' && !o.ask && !s.fillT && this.gun.st === 'set' && near(this.gun, k) >= 60 && !this.prop) { o.ask = 1; const d = Math.round(near(this.gun, k)), w = M.nearWalk(k.x - Math.sin(k.dir) * 9, k.z - Math.cos(k.dir) * 9); this.propose(s, `적이 가까워 트럭이 ${d}m 떨어진 곳에 섰습니다. 포를 트럭 쪽으로 옮겨 받겠습니까?`, [{ n: '포 이동', re: /옮겨|옮기|이동/, v: 0, f: () => { this.shift(s, { act: 'move', ok1: 1, place: { x: w[0], y: w[1], name: '보급 트럭 옆' } }); } }, { n: '트럭을 포까지', re: /트럭/, v: 0, f: () => { this.sendTruck(k, s, this.gun, false); } }], 0, () => k.who === s, {}); }
  }
};
// ---------- 수류탄: 가까운 아군이 먼저 물러난 뒤 던진다 ----------
const nat0 = S.nadeAt; S.nadeAt = function (s, q, c) { const o = nat0.call(this, s, q, c); if (o) this.later(.1, () => { s.nd9 = o; }); return o; };
const nst0 = S.nadeStep; S.nadeStep = function (s, q, l, c) {
  const t = this.t; if (!q.ph) {
    if (q.e) { const z = this.fixOn('표적 ' + q.e); if (z) { q.x = z.x; q.z = z.y; } }
    const H = l.filter(m => m.nade > 0 && !m.task && !m.panic).sort((a, b) => near(a, q) - near(b, q))[0], F = H && near(H, q) <= 25 ? this.men.filter(m => !m.side && m.state !== 'dead' && this.nearGo(m, q, 12)) : [];
    if (F.length) { q.b8 ??= t; const D = F.filter(m => m.state === 'down'); if (t - q.b8 < 16) {
      if (!q.sh8) { q.sh8 = 1; this.shout(H, '수류탄 던진다! 물러나!', 1); this.rec(s, '자체 판단', '가까운 아군이 먼저 물러난 뒤 수류탄을 던짐'); }
      for (const m of F) { if (m.state !== 'ok' || m.lock || m.cl || t < (m.nb8 || 0)) continue; m.nb8 = t + 2.5; const h = M.OP.hq, z = this.mid(m.s), d = near(m, q), b = d > 3 ? m : near(z, q) > 5 ? z : { x: h[0], z: h[1] }, a = Math.atan2(b.x - q.x, b.z - q.z), w = M.nearWalk(q.x + Math.sin(a) * 18, q.z + Math.cos(a) * 18); if (m.task) { if (m.task.v) m.task.v.drag = false; m.task = m.anim = null; } m.goal = m.path = null; m.hold = 0; this.go(m, w[0], w[1], 2, '수류탄 회피'); m.hold = t + 5; }
      return; }
      if (D.length && F.every(m => m.state === 'down')) { s.nd9 = null; s.step = null; s.path = null; s.hold = 1; this.post(s, c.x, c.z, 10); return this.fail(s, '쓰러진 아군이 표적 곁에 있어 수류탄을 던질 수 없습니다'); }
    } else if (q.b8 && !q.c8) { q.c8 = 1; q.t0 = t; }
  }
  nst0.call(this, s, q, l, c); if (q.ph || s.step !== q && !s.steps.includes(q)) s.nd9 = null;
};
// ---------- 초소: 적이 두세 명씩 지킨다. 원래 있던 적에서 옮기므로 수는 그대로다 ----------
const slots = n => { const f = [Math.cos(n.a), Math.sin(n.a)]; return [[.7, .75], [.7, -.75], [-.5, 0]].map(([a, b]) => M.nearWalk(n.x + f[0] * a - f[1] * b, n.z + f[1] * a + f[0] * b)); };
S.posts8 = function () {
  if (M.isC || M.isR || this.learn) return; const F = this.men.filter(m => !m.side), h = M.OP.hq, used = new Set(), sees = (x, z) => F.some(m => { const d = hyp(m.x - x, m.z - z); return d < 95 || d < 150 && M.los(m.x, M.h(m.x, m.z) + 1.5, m.z, x, M.h(x, z) + 1.2, z) >= 0; });
  for (const n of [...M.nests].sort((a, b) => hyp(b.x - h[0], b.z - h[1]) - hyp(a.x - h[0], a.z - h[1]))) {
    if (n.gone || sees(n.x, n.z)) continue; const g = this.squads.filter(s => s.side && s !== this.res && s !== this.res2 && !s.loop && !s.pst && s.men.length > 3 && !used.has(s)).map(s => [s, hyp(s.ax - n.x, s.az - n.z)]).sort((a, b) => a[1] - b[1])[0]; if (!g || g[1] > 95) continue;
    const A = g[0], k = A.men.length > 5 ? 3 : 2, T = A.men.filter(m => !m.lead && !m.mg && !m.rpg).slice(-k); if (T.length < 2) continue; used.add(A); const q = this.mdq; this.mdq = [A.md]; const s = this.add('g' + this.squads.length, 1, A.skill, 0, n.x, n.z); this.mdq = q;
    A.men = A.men.filter(m => !T.includes(m)); A.n0 = A.men.length; s.men = T; s.n0 = T.length; s.pst = n; s.par8 = A; s.step = { act: 'defend', x: n.x, z: n.z, r: 3, set: 2, done: 1 }; s.hd = Math.atan2(Math.cos(n.a), Math.sin(n.a)); T[0].lead = true; T.forEach((m, i) => { m.s = s; const w = slots(n)[i]; m.x = w[0]; m.z = w[1]; m.goal = m.path = null; m.dir = m.face = s.hd; });
  }
};
const gear0 = S.gearUp; S.gearUp = function () { const r = gear0.call(this); this.tiers8(); this.posts8(); G.bunk18?.(this); return r; };
const inPost = (s, x, z) => { const n = s.pst; return n && !n.gone && s.step?.act === 'defend' && hyp(x - n.x, z - n.z) < 4 ? n : null; };
const post0 = S.post; S.post = function (s, x, z, r, init) {
  if (s.side) { const n = inPost(s, x, z); if (!n) return post0.call(this, s, x, z, r, init); s.ax = n.x; s.az = n.z; const Q = slots(n); this.ok(s).forEach((m, i) => { if (!m.task && !m.panic && hyp(m.x - Q[i % 3][0], m.z - Q[i % 3][1]) > 1) this.go(m, Q[i % 3][0], Q[i % 3][1], 2, '초소 배치'); }); return; }
  post0.call(this, s, x, z, r, init);
};
// 빈 초소는 아군도 쓴다. 세 명이 안에 들어가고 나머지는 둘레를 지킨다
S.nest8 = function (s) {
  const n = s.ns8; if (n.gone) { s.ns8 = null; return; } if (this.t < (s.nsT || 0) || s.steps.length || s.step && s.step.act !== 'defend') return; s.nsT = this.t + 3; const c = this.mid(s); if (hyp(c.x - n.x, c.z - n.z) > 16 || this.men.some(m => m.side && m.state === 'ok' && hyp(m.x - n.x, m.z - n.z) < 4)) return;
  const Q = slots(n), at = (m, p) => hyp(m.x - p[0], m.z - p[1]) < 1 || m.goal && hyp(m.goal.x - p[0], m.goal.z - p[1]) < 1, L = this.ok(s).filter(m => !m.task && !m.panic && !m.cb && !m.lock && !m.cl), F = Q.filter(p => !L.some(m => at(m, p))), R = L.filter(m => !Q.some(p => at(m, p)) && !(s.id === 'rc' && m.w.g === 'sr')).sort((a, b) => (b.mg ? 1 : 0) - (a.mg ? 1 : 0) || near(a, n) - near(b, n));
  F.forEach((p, i) => { const m = R[i]; if (!m) return; m.goal = m.path = null; m.hold = 0; this.go(m, p[0], p[1], 1.5, '초소 배치'); m.hold = this.t + 20; }); if (!F.length && !s.nsR && Q.every(p => L.some(m => hyp(m.x - p[0], m.z - p[1]) < 1))) { s.nsR = 1; this.rec(s, '완료', `${G.pn32?.(n) || n.no + '번 초소'} 안에 ${Q.length}명 배치`); }
};
const cov0 = S.cover; S.cover = function (m, x, z, r, thr, why) { const n = m.side && m.state === 'ok' && !m.panic && inPost(m.s, m.x, m.z); if (n && !/패닉|수류탄/.test(why || '')) return; return cov0.call(this, m, x, z, r, thr, why); };
const br0 = S.brain; S.brain = function (s) {
  br0.call(this, s); const t = this.t; if (s.ns8 && !this.over) this.nest8(s); if (s.nd9 && !this.over) { const q = s.nd9; if (q.ph || !this.ok(s).length) s.nd9 = null; else if (s.step !== q && !s.steps.includes(q) && !(this.prop?.s === s)) { s.nd9 = null; const n = this.ok(s).length; this.info(s, `수류탄을 던지지 못했습니다. ${n < s.n0 * .5 ? `싸울 수 있는 인원이 ${n}명뿐이라 멈췄습니다` : '적 사격이 거세 멈췄습니다'}.`); } }
  // 초소가 아군을 보면 본대에 알린다
  if (s.pst && !s.al8 && s.thr && t - s.thr.t < 1 && !this.over) { s.al8 = 1; this.later(4, () => { if (!this.ok(s).length || !s.thr) { return; } for (const o of this.squads) { if (!o.side || o === s || !this.ok(o).length || o.thr && t - o.contactT < 20) continue; const c = this.mid(o), d = hyp(c.x - s.pst.x, c.z - s.pst.z); if (o !== s.par8 && d > 90) continue; o.thr = { x: s.thr.x, z: s.thr.z, t: this.t }; o.contactT = this.t; for (const m of this.ok(o)) if (!m.goal) m.face = Math.atan2(s.thr.x - m.x, s.thr.z - m.z); } const L = this.ok(s)[0]; if (L) this.shout(L, '적이다! 본대에 알리라!', 1); }); }
};
// ---------- 겨누는 적을 짧은 사이에 번갈아 바꾸지 않는다. 바꿀 때마다 몸이 돌아 떨려 보인다 ----------
const think0 = S.think; S.think = function (m) {
  think0.call(this, m); const t = this.t, a = m.t8g, b = m.tgt; if (!b || a === b) return; if (a && a.state === 'ok' && t - m.t8t < 1.4 && m.vis.has(a) && m.vis.get(a) > 12 && !m.task) m.tgt = a; else { m.t8g = b; m.t8t = t; }
};
// 길을 새로 찾을 때 첫 점이 바로 등 뒤에 놓이면 돌아섰다가 다시 간다. 코앞의 점은 건너뛴다
const move0 = S.move; S.move = function (m, dt) {
  const g = m.goal; if (g && !m.path) { const p = m.path = M.path(m.x, m.z, g.x, g.z, g.run === 3 && hyp(g.x - m.x, g.z - m.z) > 14); while (p.length > 1 && hyp(p[0][0] - m.x, p[0][1] - m.z) < 1.1 && M.walk[M.ci((m.x + p[1][0]) / 2, (m.z + p[1][1]) / 2)]) p.shift(); } return move0.call(this, m, dt);
};
// ---------- 적 숙련도: 수는 그대로 두고 솜씨만 낮춘다. 1 신병, 2 보통, 3 정예 ----------
// md 신형 장비 비율, mix 신병과 보통의 비율(나머지 정예), k 조준과 눈썰미에 곱하는 값
G.DF8 = {
  normal: { town: { md: .1, mix: [.92, .08], k: .62 }, field: { md: .22, mix: [.7, .3], k: 1.02 }, mount: { md: .22, mix: [.36, .46], k: .98 }, junc: { md: .45, mix: [.15, .5], k: 1.2 }, dike: { md: .5, k: 1.14 } },
  hard: { town: { md: .35, k: .72 }, field: { md: .74, k: 1 }, mount: { md: .6, k: .95 }, junc: { md: .75, k: 1.03 }, dike: { md: .6, k: .85 } }
};
S.tiers8 = function () {
  const D = this.df8 = G.DF8[this.diff]?.[M.op]; if (!D || this.learn) return; const L = this.squads.filter(s => s.side); for (const s of L) this.weak8(s, D);
  if (!D.mix) return; const Q = [...L].sort((a, b) => (a.md ? 1 : 0) - (b.md ? 1 : 0) || a.skill - b.skill), n = Q.length, a = Math.round(n * D.mix[0]), b = Math.round(n * (D.mix[0] + D.mix[1])); Q.forEach((s, i) => { s.t8 = i < a ? 1 : i < b ? 2 : 3; });
};
S.weak8 = function (s, D) { for (const m of s.men) { m.aim *= D.k; m.eye *= (1 + D.k) / 2; } };
const add0 = S.add; S.add = function (id, side, sk, n, x, z, co) { const s = add0.call(this, id, side, sk, n, x, z, co); if (side && this.df8 && n) { this.weak8(s, this.df8); if (this.df8.mix) s.t8 = s.md ? 2 : 1; } return s; };
const tier0 = S.tier; S.tier = function (s) { if (!s.side || !(s.t8 ?? s.par8?.t8) || !s.men?.length) return tier0.call(this, s); return Math.max(1, (s.t8 ?? s.par8.t8) - (s.men[0].state === 'ok' ? 0 : 1)); };
// ---------- 이미 쓰러진 아군이 아군 포탄에 맞아도 아군 피해로 적는다 ----------
const hurt0 = S.hurt; S.hurt = function (e, by, blast, sure) { if (!e.side && by && !by.side && blast && e.state === 'down' && !this.safe && !M.isC && !this.over) { e.ffT = this.t; e.ffW = by.name === '킬로' ? 'K9 포탄' : (by.s?.name ? by.s.name + ' ' : '') + (this.bw || '폭발'); } return hurt0.call(this, e, by, blast, sure); };
// ---------- 명령 실행: 싸울 사람이 없는 부대는 전 부대 명령에서 조용히 뺀다 ----------
const run0 = S.run; S.run = function (P, text) {
  const live = i => i === 'hq' || !this.byId[i] || !!this.leader(this.byId[i]), g0 = P[0]; for (const g of P) if (g.ids?.length > 1) { const L = g.ids.filter(live); if (L.length) g.ids = L; }
  if (P.length > 1 && /전\s*(?:부대|분대|원)|모두|모든|다\s*같이|총\s*(?:공격|돌격)|나머지/.test(text)) { const L = P.filter(g => !g.ids?.length || g.ids.some(live)); if (L.length) P = L; }
  // 뜻이 분명하지 않은 명령은 넘겨짚지 않고 되묻는다
  if (P.length === 1 && g0.need?.ask8) { const q = g0.need, R = this.cR; g0.R = R; R.g.push(g0); R.qz = 1; this.lastText = text; const s = this.byId[g0.ids[0]]; if (g0.ids.length === 1 && s && !this.leader(s)) return this.fail(s, '응답이 없습니다. 싸울 수 있는 인원이 없습니다', g0); return this.ask1(q.ask8, q.alts.map(([n, c]) => ({ n, v: 0, nx: c ? 0 : 1, f: () => c && this.take(c, 0, 0) }))); }
  for (const g of P) for (const q of g.steps || []) if (q.place?.nm8) this.mark8 = { x: q.place.x, z: q.place.y, name: q.place.nm8, end: this.t + 14, t: this.t };
  if (this.mark8) hook8(); return run0.call(this, P, text);
};
// ---------- 건의가 떠 있을 때 내린 새 명령은 답이 아니라 명령이다 ----------
const DO8 = /공격|이동|점령|방어|사수|엄호|엄폐|정찰|포격|사격|저격|던지|던져|투척|폭파|C4|드론|판처|수류탄|연막|후퇴|철수|돌격|보급|들어가/g;
S.order8 = function (text, P) {
  const x = String(text).trim(), n8 = s => G.nick(s).replace(/\s/g, ''), y = n8(x); if (y.length < 6 || /^(?:응|어|네|넵|예|그래|그렇|좋|승인|허가|아니|취소|보류|대기|\d번|[첫두세]번?째)/.test(y)) return false;
  if (P.alts.some(a => { const n = n8(a.n); return n && (y === n || y.startsWith(n) && y.length < n.length + 6); })) return false; const v = new Set(y.match(DO8) || []).size, L = this.read9(G.canon(x)); if (!L?.length || L.some(g => g.need || g.why || !g.ids?.length || !g.steps?.length)) return false; const st = L.flatMap(g => g.steps);
  return v > 1 && st.length > 1 || v > 0 && st.some(q => q.place && !q.place.rel || q.unit) || st.some(q => ['c4', 'nade', 'dstrike', 'drecon'].includes(q.act));
};
const an0 = S.answer; S.answer = function (text, via) { const P = this.prop; if (P && this.t - P.t <= 75 && this.order8(text, P)) return false; return an0.call(this, text, via); };
// ---------- 짧은 기록: 보급 ----------
const T9 = t => `${String(t / 60 | 0).padStart(2, '0')}:${String(t % 60 | 0).padStart(2, '0')}`;
const brief0 = S.brief; S.brief = function (info) { const x = brief0.call(this, info), L = this.sup8 || [], b = '[보급]\n' + (L.length ? L.map(o => `${T9(o.t)} ${o.n} ${o.x}`).join('\n') : '없음') + '\n\n'; return x.replace('[피해]', b + '[피해]'); };
// ---------- 지도: 알아들은 자리를 잠깐 표시한다 ----------
const hook8 = () => { const mv0 = G.mapVeh; if (!mv0 || mv0.v8) return; G.mapVeh = (g, sim, P, k) => { mv0(g, sim, P, k); const o = sim.mark8; if (!o || sim.t > o.end) return; const [x, y] = P(o.x, o.z), r = (13 + 3 * Math.sin(performance.now() / 160)) * k; g.save(); g.lineWidth = 6 * k; g.strokeStyle = '#08111d'; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.stroke(); g.lineWidth = 3.2 * k; g.strokeStyle = '#ffd23e'; g.stroke(); g.font = `800 ${15 * k}px "IBM Plex Sans KR",sans-serif`; g.textAlign = 'center'; g.lineWidth = 4.5 * k; g.strokeStyle = '#08111d'; g.strokeText(o.name, x, y - 21 * k); g.fillStyle = '#ffe58a'; g.fillText(o.name, x, y - 21 * k); g.restore(); }; G.mapVeh.v8 = 1; };
})(window);
