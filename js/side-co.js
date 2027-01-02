// 지원 작전의 목록, 저장, 전공과 공적 셈 (level.js, spec-co.js 다음에 불러온다). 전투 규칙은 side.js에 있다
(function (G) {
const Co = G.Co, T = G.TX.so, L9 = G.LV9, pick = a => a[Math.random() * a.length | 0], hyp = Math.hypot;
// u 부대 수, pt 노멀의 전공, par 기준 시간(초), tm 고를 수 있는 시간
const KIND = { patrol: { u: 2, pt: 60, par: 540 }, cmdr: { u: 2, pt: 80, par: 540 }, rescue: { u: 3, pt: 100, par: 600 }, cargo: { u: 2, pt: 70, par: 600 }, post: { u: 2, pt: 80, par: 540, tm: ['night'] }, drone: { u: 2, pt: 75, par: 540 }, comms: { u: 3, pt: 85, par: 600 }, ambush: { u: 3, pt: 90, par: 600 } };
const FAILK = .3, KEYS = Object.keys(KIND);
// 맨눈과 시에라가 볼 수 있는 거리. 맑은 낮은 정규 작전과 같다
const NT = { 'dawn-clear': { rc: 230, rf: 78, eye: 145, ef: 42, flash: 175 }, 'day-fog': { rc: 160, rf: 72, eye: 105, ef: 40, flash: 120 }, 'dawn-fog': { rc: 150, rf: 72, eye: 95, ef: 40, flash: 115 }, 'day-rain': { rc: 210, rf: 74, eye: 140, ef: 40, flash: 165 }, 'dawn-rain': { rc: 190, rf: 74, eye: 125, ef: 40, flash: 155 }, 'night-clear': { rc: 200, rf: 150, eye: 72, ef: 60, flash: 125 }, 'night-rain': { rc: 170, rf: 130, eye: 62, ef: 54, flash: 112 } };
const st = () => { const S = Co.S, q = S.so && typeof S.so === 'object' ? S.so : S.so = {}; q.n = Math.max(0, +q.n || 0); if (!q.by || typeof q.by !== 'object') q.by = {}; if (!q.tm || typeof q.tm !== 'object') q.tm = {}; if (!Array.isArray(q.L)) q.L = []; if (!Array.isArray(q.last)) q.last = []; return q; };
// 임무마다 전용 맵이 있다. 221고지를 이기면 열린다. 11.21까지 이미 열린 저장(soK)은 그대로 둔다
const MAP = k => 'so_' + k, NEED = 'mount', OPEN = () => Co.S.won.includes(NEED) || !!Co.S.soK;
const okay = o => o && KIND[o.k] && G.SPOT9[o.op]?.[o.pl]?.[3]?.length && Array.isArray(o.hq) && o.op === MAP(o.k) && T.time[o.time] && T.wx[o.wx];
const make = k => {
  const op = MAP(k), pl = pick(Object.keys(G.SPOT9[op])), hq = pick(G.SPOT9[op][pl][3]), time = pick(KIND[k].tm || ['day', 'day', 'dawn', 'dawn', 'night']);
  return { k, op, pl, hq, time, wx: time === 'night' ? pick(['clear', 'clear', 'rain']) : pick(['clear', 'clear', 'fog', 'rain']) };
};
const roll = () => { const q = st(); q.L = []; if (!OPEN()) return; const K = KEYS.slice().sort(() => Math.random() - .5).sort((a, b) => q.last.includes(a) - q.last.includes(b)).slice(0, 3); for (const k of K) q.L.push(make(k)); };
// 정규 작전에서 진 횟수. 이기면 지운다
const lost = () => { const S = Co.S; return S.ls && typeof S.ls === 'object' ? S.ls : S.ls = {}; };
const SO = G.SO = {
  hint: op => SO.open() && !Co.S.won.includes(op) && lost()[op] >= 2,
  KIND, KEYS, st, open: () => !!Co.S?.given && OPEN(),
  // 아직 보이지 않는 작전의 이름은 적지 않고 번호로 알린다
  why: () => { const o = Co.OPS.find(o => o.id === NEED); return Co.open(NEED) ? T.lock(G.TX.op[NEED][0]) : T.lockN(o.no); },
  list: () => { const q = st(); if (q.L.length !== 3 || !q.L.every(okay)) { roll(); Co.save(); } return q.L; },
  pay: (k, d) => Math.round(KIND[k].pt * Co.MUL[d]),
  // 고를 수 있는 부대: 소총 분대, 시에라, 빅터, 창설한 지원부대
  units: () => { const S = Co.S, L = ['p1', 'p2', 'p3', 'p4', 'rc', 'mt', 'k6', 'k4', 'ap'].filter(u => S.men[u]?.some(Boolean) || u === 'ap' && G.Spec?.own('ap')); if (G.Spec?.own('sf')) L.push('sf'); return L; },
  tag: u => /^p/.test(u) ? Co.S.kit[u] : u,
  // 전장을 부르기 전에 이번 임무를 정한다. map.js, sim.js, side.js가 읽는다
  key: o => o ? [o.k, o.op, o.pl, o.hq, o.time, o.wx].join('/') : '',
  set(o, U) { if (G.SO9 && SO.key(G.SO9) === SO.key(o)) { G.SO9.units.splice(0, G.SO9.units.length, ...U); return; } const night = o.time === 'night'; G.SO9 = { ...o, kind: o.k, units: U.slice(), dark: night, nt: NT[o.time + '-' + o.wx] || null, par: KIND[o.k].par, OP: { n: T.k[o.k].n, hq: o.hq, obj: o.pl }, trim: N => { delete N.SP; for (const k of ['CARS', 'TANKS', 'ATGM', 'SNIP']) N[k] = []; } }; },
  used(o, win) { const q = st(); if (win && L9.cur === 'hard') (q.hw && typeof q.hw === 'object' ? q.hw : q.hw = {})[o.kind] = 1; q.last = [o.kind, ...q.last].slice(0, 3); q.old = { op: o.op, pl: o.pl }; if (win) { q.n++; q.by[o.kind] = (q.by[o.kind] || 0) + 1; q.tm[o.time] = (q.tm[o.time] || 0) + 1; } roll(); }
};
// ---------- 저장: 전투를 끝내지 않고 나가면 출동한 부대만 후퇴로 처리하고 새 임무를 받는다 ----------
const b0 = Co.begin; Co.begin = (op, d) => { const o = G.SO9; b0(o ? 'so-' + o.kind : op, d); if (o && Co.S.pend) { Co.S.pend.so = { kind: o.kind, op: o.op, pl: o.pl, time: o.time }; Co.S.pend.un = o.units; Co.save(); } };
const r0 = Co.recover; Co.recover = () => { const P = Co.S.pend, u = P?.so && Array.isArray(P.un) ? P.un : null; if (!u) return r0(); const K = []; for (const k in Co.S.men) if (!u.includes(k)) for (const m of Co.S.men[k] || []) if (m) K.push([m, m.o, m.g]); for (const q of K) q[0].g = (q[2] || []).slice(); r0(); for (const [m, o, g] of K) { m.o = o; m.g = g || []; } if (KIND[P.so.kind]) SO.used(P.so, 0); };
// ---------- 결과: 임무 전공에 난이도 배율을 곱한다. 실패하면 일부만, 중지하면 받지 않는다 ----------
const s0 = Co.settle; Co.settle = (sim, op, SR) => {
  if (sim.co9) return sim.co9; const o = G.SO9, S = Co.S, w0 = S.won; let R;
  if (!o) { R = s0(sim, op, SR); if (op !== 'camp') { G.MR9?.settle(sim, R, null); if (!R.abort) { const L = lost(); if (R.win) delete L[op]; else { if (!S.won.includes(op)) { L[op] = (L[op] || 0) + 1; S.lsv = 0; } R.tip9 = !R.win && SO.open(); } Co.save(); } } return R; }
  const id = 'so-' + o.kind; S.won = [...w0, id]; try { R = s0(sim, id, SR); } finally { S.won = w0; }
  const mul = R.mul, cut = R.win && sim.so?.cut19 ? .6 : 1, p = sim.over.abort ? 0 : Math.round(KIND[o.kind].pt * mul * (R.win ? cut : FAILK)); S.pt += p - R.pts; S.tot += p - R.pts; R.pts = p; R.again = false; R.next = R.sup = R.gear = undefined; R.so = { base: KIND[o.kind].pt, n: 0, cut }; if (S.ops[0]) { S.ops[0].pts = p; S.ops[0].at = o.op; } SO.used(o, R.win); R.so.n = S.so.n; R.again9 = T.next; G.MR9?.settle(sim, R, o); Co.save(); return R;
};
const m0 = Co.merit; Co.merit = R => { const X = G.MR9?.html(R) || ''; if (R.tip9) setTimeout(() => { const e = document.querySelector('#endk .tip9'), d = document.getElementById('endd'); if (e && d) { e.classList.add('en'); d.after(e); e.querySelector('button').onclick = () => { try { sessionStorage.setItem('openSo', 1); } catch { } location.reload(); }; } }, 0); if (!R.so) return (R.tip9 ? `<div class="tip9">${T.tip.join('<br>')}<button>${T.tipGo}</button></div>` : '') + m0(R) + X; const t = G.TX.res, dn = Object.keys(Co.MUL).find(k => Co.MUL[k] === R.mul), f = [[T.base, R.so.base], [`${t.diff} ${Co.DN[dn] || ''}`, '×' + R.mul]]; if (R.so.cut < 1) f.push(['한 분대를 잃음', '×' + R.so.cut]); if (!R.win) f.push([R.abort ? T.abortP : T.failP, R.abort ? '×0' : '×' + FAILK]); return `<h3>${t.pt}</h3><div class="mer" tabindex="0"><span>${t.got}<b>${R.pts}</b></span><span>${t.have}<b>${Co.S.pt}</b></span><div role="tooltip">${f.map(([a, b]) => `<p>${a}<b>${b}</b></p>`).join('')}<p class="sum">${t.got}<b>${R.pts}</b></p></div></div>${X}`; };
})(window);
