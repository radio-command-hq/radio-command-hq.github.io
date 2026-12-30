// 11.10: 추천이 멈추지 않게 하기, 실제로 받은 포탄 수, 병사 몸 떨림 줄이기
(function (G) {
const S = G.Sim.prototype, M = G.M, hyp = Math.hypot, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// ---------- 보급 기록: 상자 크기가 아니라 실제로 늘어난 포탄 수를 적는다 ----------
for (const k of ['takeFrom', 'fillAll']) { const f0 = S[k]; S[k] = function (s, ...a) {
  if (!s.sp0?.he) return f0.call(this, s, ...a);
  const h = s.he, m = s.sm, L = f0.call(this, s, ...a) || [], N = L.filter(x => !/^(?:고폭탄|연막탄)/.test(x)); if (s.he > h) N.push(`고폭탄 ${s.he - h}`); if (s.sm > m) N.push(`연막탄 ${s.sm - m}`); return N;
}; }

// ---------- 추천 명령: 정찰이 끝났는데 아무도 공격하지 않으면 공격과 점령을 권한다 ----------
// 6~10단계 난이도. mission.js 표의 값을 여기서 덮어쓴다. 차례는 쉬움, 보통, 어려움
// cut: 적 인원 비율, eK: 적 사격 보정, df: 새 장비 비율 md, 신병과 보통 병사 비율 mix, 적 솜씨 k
const T9 = G.MSB && ({
  valley: { cut: [.36, .44, .4], eK: [-.34, -.28, -.29], md: [0, .2, .25], k: [.6, .77, .8] },
  pass: { cut: [.18, .16, .25], eK: [-.36, -.49, -.43], md: [0, .1, .17], k: [.55, .48, .58], truck: 4.4 },
  mine: { cut: [.36, .62, .71], eK: [-.3, -.21, -.18], md: [0, .25, .38], k: [.68, .97, 1] },
  port: { cut: [.32, .9, .98], eK: [-.3, .04, .05], md: [0, .55, .6], k: [.6, 1.42, 1.45] },
  city: { cut: [.1, .1, .135], eK: [-.54, -.52, -.47], md: [0, .05, .1], k: [.42, .485, .58] }
})[M.op];
if (T9) {
  const B = G.MSB; B.cut = T9.cut; B.eK = T9.eK; if (T9.truck) B.truck = T9.truck;
  B.port.n = [[[4], [4], [5], [4, 4], [4, 4], [5, 4]], [[13], [11, 10], [12, 11], [15, 14], [16, 15], [17, 16]], [[13], [12, 11], [12, 12], [16, 15], [17, 16], [18, 17]]]; B.city.n = [[[4], [4], [4, 4]], [[4], [3, 3], [4, 3]], [[5], [4, 4], [5, 4]]];
  if (M.op === 'port') B.cap = { CARS: [1, 2, 2] }; if (M.op === 'city') B.pn = 2, B.k[2] = .39, B.cap = Object.assign(B.cap, { CARS: [1, 1, 1], TANKS: [1, 1, 1], SNIP: [2, 3, 3], ATGM: [1, 1, 1] });
  if (M.op !== 'mine' && M.op !== 'port') B.tr = [2, 2, 2]; /* 초소와 참호 한 곳의 인원 */
  const V = G.DF8; if (V) for (const [i, d] of ['easy', 'normal', 'hard'].entries()) if (V[d]) V[d][M.op] = { md: T9.md[i], mix: [[.9, .1], [.8, .2], [.6, .35]][i], k: T9.k[i] };
  // 돌발 상황은 그대로 나오되 한 번에 오는 인원과 솜씨를 낮춘다
  const F = G.Spec?.F, E = G.Spec?.E; if (F) { F.raid.n = [3, 3, 4]; F.raid.sk = .6; F.swarm.count = M.op === 'city' ? [2, 2, 3] : [2, 2, 4]; F.elite.n = [3, 4, 5]; F.elite.sk = .75; } if (E) { E.fake.n = [2, 3, 4]; E.fake.sk = .6; }
}
// 6~10단계: 서로 엄호만 하거나 손을 놓은 채 30초가 지나면 가장 온전한 분대를 다음 목표로 보낸다
const ms9 = (A, s, t, R, inf, go) => {
  const q = s.ms, op = M.op, at = n => M.places.find(p => p.name === n), k0 = o => o.text.split(' ')[0]; if (t < 110 || t - (A.nt9 ?? 0) < 30 || inf.some(go) || op === 'port' || op === 'city' && q.ph !== 1 || op === 'mine' && q.out) return R;
  const F = inf.filter(u => !u.dm && !u.pb && !u.men.some(m => m.pl) && !['resup', 'refit', 'retreat'].includes(u.step?.act) && t - (u.ordT ?? -99) > 14).sort((a, b) => s.ok(b).length - s.ok(a).length), u = F[0]; if (!u) return R;
  const c = s.mid(u), d = p => hyp(p.x - c.x, (p.z ?? p.y) - c.z), go9 = M.N9.plan?.go || []; let n = op === 'valley' && (q.crash || t > 200) ? q.sp.filter(o => !o.chk).sort((a, b) => (b.mk || 0) - (a.mk || 0) || d(a) - d(b))[0]?.n : null; n ||= go9[A.stage] || go9[go9.length - 1]; const p = at(n); if (!p || d(p) < p.r) return R;
  const w = F[1], N = [{ p: 82, text: `${u.name} ${n} 공격`, why: '다음 목표로 나아간다' }]; if (w && s.ok(w).length > 2) N.push({ p: 71, text: `${w.name} ${u.name} 엄호`, why: '앞장선 분대를 돕는다' });
  const X = R.filter(o => !N.some(n => k0(n) === k0(o))); return [...X.filter(o => o.p >= 83), ...N, ...X.filter(o => o.p < 83)].slice(0, 3);
};
const b0 = G.Advisor.prototype.build; G.Advisor.prototype.build = function () {
  const L = b0.call(this) || this.list || [], s = this.sim, t = s.t, tu = G.tutor; if (s.over || M.isC || s.df || tu && !tu.end && s.learn) return this.list = L;
  const O = s.T.objective, inf = s.squads.filter(q => !q.side && /^p\d/.test(q.id) && s.ok(q).length), rc = s.byId.rc, go = q => q.step && q.step.act !== 'follow' && [q.step, ...q.steps].some(k => k && ['attack', 'clear', 'assault'].includes(k.act));
  // 이미 살핀 곳을 다시 정찰하라는 추천은 새로 볼 것이 없으면 뺀다
  let R = L.filter(o => { const m = /^시에라 (.+?) (?:은밀히 )?정찰$/.exec(o.text); return !m || s.ms || /^표적/.test(m[1]) || !(t - (this.rcT?.[m[1]] ?? -1e9) < 240); });
  if (!inf.length) return this.list = R; if (s.ms) return this.list = ms9(this, s, t, R, inf, go);
  const act = inf.some(go) || inf.some(q => t - q.contactT < 12) || s.holdT > 0 && s.holdT !== this.h9; this.h9 = s.holdT; if (act || this.q9 === undefined) this.q9 = t;
  // 앞장선 분대 없이 서로 따라가기만 하거나, 시에라만 움직인 지 25초가 지나면 가장 온전한 분대를 앞세운다
  if (t > 110 && t - this.q9 > 25) {
    const A = inf.filter(q => q.step?.act !== 'resup' && q.step?.act !== 'refit' && !(t - (q.ordT ?? -99) < 14)).sort((a, b) => s.ok(b).length * (.6 + b.skill) - s.ok(a).length * (.6 + a.skill)), q = A[0];
    const P = this.goal9?.() || O; if (q) { const N = [{ p: 82, text: `${q.name} ${P.name} 공격`, why: '' }], w = A[1]; if (w && s.ok(w).length > 2) N.push({ p: 71, text: `${w.name} ${q.name} 엄호`, why: '' }); const hot = R.filter(o => o.p >= 83), rest = R.filter(o => o.p < 83 && !N.some(n => n.text.split(' ')[0] === o.text.split(' ')[0])); R = [...hot, ...N, ...rest].slice(0, 3); }
  }
  return this.list = R;
};
const n0 = G.Advisor.prototype.note; G.Advisor.prototype.note = function (x) { if (/^(?:알파|브라보|찰리|델타) /.test(x)) this.nt9 = this.sim.t; const m = /^시에라 (.+?) (?:은밀히 )?정찰$/.exec(x); if (m) (this.rcT ||= {})[m[1]] = this.sim.t; return n0.call(this, x); };

// ---------- 그림에서만 쓰는 자세와 방향: 짧게 뒤바뀌는 것은 보이지 않게 한다. 전투 계산은 그대로다 ----------
G.still9 = (m, t, dt) => {
  const v = m.v9 ||= { d: m.dir, st: m.st, sT: -9, aT: -9, mT: -9, l: m.dir, g: 0, F: [] };
  if (m.tgt || m.s.supp && !m.goal || t - m.fireT < 2) v.aT = t; if (m.mv && m.state === 'ok') { v.mT = t; v.r = m.goal?.run; }
  v.aim = t - v.aT < 1; v.mv = t - v.mT < (v.aim && !m.goal ? .15 : .7) && m.state === 'ok' && !m.anim;
  // 엎드리고 일어서는 것은 한 번 바뀌면 잠시 그대로 둔다. 제압당했을 때는 바로 엎드린다
  if (m.st !== v.st) { if (t - v.sT > .9 || m.st === 2 && m.sup > .6 && t - v.sT > .4) { v.st = m.st; v.sT = t; } }
  if (m.state !== 'ok' || m.rag || m.fl || m.cl || m.cl2 || m.lock || m.anim === 'throw' || m.anim === 'pz' || m.pzH || m.par || m.cmd || dt > .5) { v.d = v.l = m.dir; v.F.length = 0; return v; }
  // 2초 안에 좌우로 두 번 넘게 돌면 가운데 방향으로 천천히 돌게 한다
  const q = wrap(m.dir - v.l), g = Math.sign(q); if (v.g && g === v.g) v.l = m.dir; else if (Math.abs(q) > .12) { if (v.g) v.F.push(t); v.g = g; v.l = m.dir; } while (v.F.length && t - v.F[0] > 2.5) v.F.shift();
  const e = wrap(m.dir - v.d); if (Math.abs(e) > .03 || v.mv) v.d += e * (1 - Math.exp(-(v.F.length > 1 ? .8 : v.F.length ? 3 : 12) * dt)); return v;
};
})(window);
