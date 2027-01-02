// 12.1 보급 트럭: 1호와 2호, 차량까지 가서 보급, 특수 장비 한 칸. 전투 기록의 차량 보급. ear40o.js 다음, main.js 앞에서 불러온다
(function (G) {
const M = G.M, S = G.Sim.prototype, V = G.Spec.V, VB = G.VEH30J, SP = G.Spec, hyp = Math.hypot, { clamp } = M, near = (a, b) => hyp(a.x - b.x, a.z - b.z), isV = s => !!s && !s.side && (s.id === 'ap' || s.id === 'kt'), up = k => k.st !== 'dead' && k.st !== 'burn' && k.st !== 'gone9';
const SUP = { id: 'hq', sup: 1, name: '보급 트럭', men: [], steps: [], said: {}, n0: 0, skill: 1 }, SER = { name: '행정보급관', vo: 'ser' }, HQ = G.HQ;
// need 차량 보급에 걸리는 초, reach 차량이 그대로 서서 받는 거리, ap와 kt는 탄을 모두 채울 때 드는 트럭 탄약(한 개 분대 몫이 1)
const B = G.SUP40O = { need: 20, reach: 19, ap: .5, kt: .45, wait: 150 };
Object.assign(HQ, { tkgov40: '트럭 보냅니다. 차량은 그 자리에서 기다려 주십시오.', tkfar40: '위험해서 트럭은 더 못 들어갑니다. 차량이 트럭까지 와 주셔야 합니다.' });
// ---------- 번호: 처음 두 대 이상으로 시작했을 때만 붙인다 ----------
const multi = W => (W.tn40 ??= (W.trucks || []).length) > 1;
G.tkNo40 = (k, W) => { if (k.no40) return k.no40; for (const q of W.trucks) if (!q.no40) { const U = new Set(W.trucks.filter(o => o.no40 && up(o)).map(o => o.no40)); let n = 1; while (U.has(n)) n++; q.no40 = n; } return k.no40; };
G.tkNm40 = (k, W) => multi(W) ? '보급 트럭 ' + G.tkNo40(k, W) : '보급 트럭';
G.tkMap40 = (k, W) => multi(W) ? '보급 ' + G.tkNo40(k, W) : '보급';
const gu0 = S.gearUp; S.gearUp = function (...a) { const r = gu0.apply(this, a); this.tn40 = this.trucks.length; for (const k of this.trucks) G.tkNo40(k, this); return r; };
// 번호를 부른 명령은 그 트럭만 보고 처리한다
const only = (W, n, f) => { const A = W.trucks, k = A.find(k => up(k) && G.tkNo40(k, W) === n); if (!k) return false; W.trucks = [k]; try { f(k); } finally { const X = W.trucks; W.trucks = A; for (const q of X) if (!A.includes(q)) A.push(q); } return true; };
const gone = (W, n, g) => { const a = W.trucks.some(k => up(k)); W.info(SUP, multi(W) ? `보급 트럭 ${n}은 부서져 쓸 수 없습니다.${a ? ' 남은 트럭을 보냅니다.' : ''}`.replace('2은', '2는') : '보급 트럭은 한 대뿐입니다.'); };
const ct0 = S.callTruck; S.callTruck = function (s, o = {}) {
  const n = o.no40; if (!n || !multi(this)) return isV(s) ? callV(this, s, o) : ct0.call(this, s, o); const k = this.trucks.find(k => up(k) && G.tkNo40(k, this) === n);
  if (!k) { gone(this, n); return this.callTruck(s, { ...o, no40: 0 }); }
  if (!(['base', 'wait', 'back'].includes(k.st) || k.who === s)) { const Q = this.q40 ||= []; if (!Q.some(q => q.s === s)) Q.push({ s, o }); return this.info(s, `${G.tkNm40(k, this)}은 ${k.who ? k.who.name + '에게 보급하는 중입니다. 마치면' : '물자를 싣는 중입니다. 다 실으면'} ${s.name}에게 갑니다.`.replace('2은', '2는')); }
  only(this, n, () => isV(s) ? callV(this, s, o) : ct0.call(this, s, o));
};
const to0 = S.truckOrder; S.truckOrder = function (q, g) { const n = q.tk40; if (!n || !multi(this)) return to0.call(this, q, g); const Q = this.tq; if (!only(this, n, () => to0.call(this, q, g))) { gone(this, n); if (q.act === 'tkback' || q.act === 'tkstop') return; return to0.call(this, q, g); } if (q.act === 'tkback') this.tq = Q; };
// ---------- 특수 장비: 종류를 나누지 않는다. 받는 부대가 가장 모자란 것부터 준다 ----------
S.give40 = function (s, k) {
  const C = G.TK.COST, o = s.sp0 || {}, W = {}, L = []; for (const q of this.lackT(s)) W[q] = (W[q] || 0) + 1; let n = k.sp.length; const mx = q => Math.max(1, q === 'he' || q === 'sm' ? Math.ceil((o[q] || 0) / 10) : o[q] || 0);
  for (;;) { let b = null, bv = 0; for (const q of ['pz', 'c4', 'dr', 'he', 'sm']) if (W[q] > 0 && C[q] <= n && W[q] / mx(q) > bv + 1e-6) { bv = W[q] / mx(q); b = q; } if (!b) return L; L.push(b); W[b]--; n -= C[b]; }
};
const ln0 = S.tkLoadNow; S.tkLoadNow = function (q, g, T) {
  if (q.L?.length) return this.info(SUP, `트럭에는 특수 장비가 ${G.TK.SLOT}칸까지 실립니다. 종류는 받는 부대가 모자란 것에 맞춰 드립니다.`);
  const out = T.filter(k => ['wait', 'park', 'go'].includes(k.st) && (k.sp.length < G.TK.SLOT || k.am < G.TK.CAP * .98)); if (T.every(k => k.st === 'base')) return this.info(SUP, '물자를 모두 실었습니다. 바로 출발할 수 있습니다.'); if (!out.length) return this.info(SUP, '트럭에 물자가 가득합니다.'); return ln0.call(this, q, g, T);
};
// ---------- 차량 보급: 트럭이 차량까지 간다 ----------
const veh = (W, s) => s.id === 'ap' ? s.hw && s.hw.st !== 'dead' ? [s.hw] : [] : W.tkOk(), mid = L => ({ x: L.reduce((a, k) => a + k.x, 0) / L.length, z: L.reduce((a, k) => a + k.z, 0) / L.length });
const lackV = (s, k) => s.id === 'ap' ? Math.max(1 - k.am / k.am0, s.t19 > 2 && (k.sl30j || 0) < VB.sl ? .15 : 0) : Math.max(1 - k.shells / V.kt.shells, 1 - (k.mg30j ?? VB.mg) / VB.mg, G.aps12?.low(k) ? .2 : 0), needV = (W, s) => veh(W, s).reduce((a, k) => a + lackV(s, k), 0) * B[s.id];
const note = (W, s, x) => (W.sup8 ||= []).push({ t: W.t, n: s.name, x });
const stay = (W, s) => { for (const k of veh(W, s)) { k.to = k.path = null; } s.step = s.path = null; s.steps = []; s.supp = null; };
const callV = (W, s, o) => {
  if (s.wait9) return; const K = veh(W, s); if (!K.length) return; if (needV(W, s) < .012) { if (!(W.t - s.fl30j < 20)) W.say(s, ['v30full'], 1); return; }
  const T = W.trucks.filter(up); if (!T.length) return W.propose(s, '보급 트럭이 부서져 올 수 없습니다. 전진기지로 직접 가서 채우겠습니까?', [{ n: '이동', v: 'resup', f: () => W.assign(s, [{ act: 'resup', place: null }]) }], 'tkno');
  if (T.some(k => k.who === s && ['go', 'park', 'serv40'].includes(k.st)) && !o.force) return W.info(s, '트럭이 이미 오고 있습니다.');
  const c = mid(K), hot = W.view.enemies.some(e => !e.gone && hyp(e.x - c.x, e.y - c.z) < 88), k = T.filter(k => (['base', 'wait', 'back'].includes(k.st) || k.who === s) && k.am > .05).sort((a, b) => near(a, c) * (a.st === 'base' ? .8 : 1) - near(b, c) * (b.st === 'base' ? .8 : 1))[0];
  if (!k) { for (const q of T) if (q.st === 'wait' && q.am <= .05) { q.st = 'back'; q.fol = null; q.stay = 0; q.path = null; } if (!W.tq.some(q => q.s === s)) W.tq.push({ s, o }); hold(W, s, null); W.hq(HQ.tkwait, SER); return W.rec(s, '예약', '트럭이 물자를 싣는 대로 출발함'); }
  if (o.force && hot && !o.ok1) { W.hq(HQ.tkrisk, SER); return W.propose(SUP, `${G.josa(s.name, '은', '는')} 교전 중인 곳에 있습니다. 위험합니다. 정말 갑니까?`, [{ n: '승인', v: 0, f: () => W.callTruck(s, { ...o, ok1: 1 }) }], null, () => up(k)); }
  hold(W, s, k); k.fol = null; k.stay = 0; if (k.who && k.who !== s) W.tkHalt(k); const q0 = k.st; W.v40 = 1; try { W.sendTruck(k, s, c, !o.ok1 && !W.learn); } finally { W.v40 = 0; } if (k.who !== s || k.st !== 'go') { s.w40 = null; back(W, s); return; }
  const e = k.path[k.path.length - 1], d = hyp(e[0] - c.x, e[1] - c.z); W.hq(d > B.reach + 6 ? HQ.tkfar40 : HQ.tkgov40, SER);
};
// 하던 명령은 적어 두었다가 보급이 끝나면 이어 간다
const hold = (W, s, k) => { const old = s.w40?.old || [s.step, ...s.steps].filter(q => q && !q.sub && q.act !== 'resup').map(q => ({ ...q, t0: undefined, done: 0 })); stay(W, s); s.w40 = { k, old, t: W.t }; W.rec(s, '자체 판단', '트럭이 올 때까지 그 자리에서 기다림'); };
const back = (W, s, L) => { const old = L || s.w40?.old || []; s.w40 = null; if (s.step?.v41) s.step = null; if (old.length && !s.step && !s.steps.length) { s.steps = old; for (const q of old) q.t0 = W.t; } };
// 트럭을 보낼 때 나가는 말을 차량에 맞는 말로 바꾼다
const ser0 = S.ser; S.ser = function (k, a) { if (this.v40 && (k === 'tkgo' || k === 'tksafe')) return; return ser0.call(this, k, a); };
const as0 = S.assign; S.assign = function (s, st, app, fc) {
  if (isV(s) && Array.isArray(st) && !s.wait9) {
    const i = st.findIndex(q => q.act === 'resup' && q.truck); if (i >= 0) { const q = st[i], a = st.slice(0, i), b = st.slice(i + 1).filter(k => k.act !== 'resup'); if (a.length) { as0.call(this, s, a, app, fc); if (b.length) as0.call(this, s, b, 1, fc); } else if (b.length) as0.call(this, s, b, app, fc); return this.callTruck(s, { force: q.force || fc, no40: q.tk40 }); }
    if (s.w40 && !app && st.some(q => !G.SOFT.has(q.act))) { const w = s.w40; s.w40 = null; this.tq = this.tq.filter(q => q.s !== s); this.q40 = (this.q40 || []).filter(q => q.s !== s); if (w.k && w.k.who === s && up(w.k)) { if (w.k.st === 'serv40') w.k.st = 'park'; s.tk8 = null; this.tkHalt(w.k); } if (w.k) { note(this, s, '보급 중단. 새 명령을 먼저 수행'); this.rec(s, '중단', '새 명령을 받아 보급을 멈춤'); } }
  } return as0.call(this, s, st, app, fc);
};
// 도착하면 멈춰 선 채로 받는다. 트럭이 멀리 섰으면 차량이 다가간다
const serve = (W, k) => {
  const s = k.who, t = W.t, w = s.w40 ||= { k, old: [], t }, K = veh(W, s); w.k = k; k.t0 = t; if (!K.length) { W.tkHalt(k); s.w40 = null; return; } const nr = Math.min(...K.map(v => near(v, k))), far = nr <= B.reach ? K.filter(v => near(v, k) > B.reach + 15) : K.filter(v => near(v, k) > B.reach); /* 전차 두 대는 한 대 옆에만 서도 승무원이 탄을 나른다 */
  if (s.step?.v40) return; if (!far.length && s.step?.v41) s.step = null; if (far.length) { if (t - (w.a ??= t) > 100) { s.tk8 = null; W.tkHalt(k); note(W, s, '받지 못함. 트럭까지 가지 못함'); W.info(s, '트럭까지 갈 길이 없어 보급을 받지 못했습니다. 다른 곳으로 옮겨 다시 불러 주십시오.'); return back(W, s); }
    const mv = far.every(v => near(v, k) > 60); if (mv && t - w.t < B.wait && (w.rs || 0) < 2 && !W.bare40?.(k)) { const c = mid(K), e = near(k, c); w.rs = (w.rs || 0) + 1; W.v40 = 1; try { W.sendTruck(k, s, c, true, 1); } finally { W.v40 = 0; } if (k.path?.length > 1 && hyp(k.path.at(-1)[0] - c.x, k.path.at(-1)[1] - c.z) < e - 15) return; k.st = 'serv40'; k.path = null; }
    if (!s.step) s.step = { act: 'resup', v41: 1, k, x: k.x, z: k.z, name: '보급 트럭', t0: t, tr: 9, r0: 9, r1: 9 };
    for (const [i, v] of far.entries()) if (!v.to && !((v.n40 || 0) > t)) { v.n40 = t + 6; const a = Math.atan2(v.x - k.x, v.z - k.z) + i * .7, p = W.flatV ? W.flatV(k.x + Math.sin(a) * 9, k.z + Math.cos(a) * 9) : [k.x + Math.sin(a) * 9, k.z + Math.cos(a) * 9]; v.to = { x: p[0], z: p[1] }; v.path = null; v.near = 5; } return; }
  for (const v of K) { v.to = v.path = null; } const full = needV(W, s); s.steps = []; s.step = { act: 'resup', v40: 1, k, x: k.x, z: k.z, name: '보급 트럭', t0: t, t1: t, need: B.need }; W.rec(s, '시작', `${G.tkNm40(k, W)}에서 보급 중. ${B.need}초`);
};
const fill = (W, s, k) => {
  const K = veh(W, s); let got = 0, all = 1; const n = []; for (const v of K) { const l = lackV(s, v), c = l * B[s.id]; if (l < .01) continue; const f = Math.min(1, k.am / c); k.am = Math.max(0, k.am - c * f); got += f; if (f < .99) all = 0;
    if (s.id === 'ap') { const a = v.am; v.am = Math.min(v.am0, Math.round(v.am + (v.am0 - v.am) * f)); v.ad9 = (v.ad9 || 0) + v.am - a; v.dry = 0; if (s.t19 > 2 && f > .5) v.sl30j = VB.sl; n.push(`기관총 탄 ${v.am - a}발`); }
    else { const a = v.shells, m = v.mg30j ?? VB.mg; v.shells += Math.round((V.kt.shells - a) * f); v.mg30j = Math.round(m + (VB.mg - m) * f); v.sh0j = v.mg0j = 0; if (f > .5) G.aps12?.fill(v); n.push(`${v.nm} 포탄 ${v.shells - a}발, 기관총 탄 ${v.mg30j - m}발`); } }
  W.tkBox(k); W.stats.sup = (W.stats.sup || 0) + 1; W.fx.push({ k: 'filled', s, tk: true }); const x = n.join(', ') || '채울 탄이 없음'; W.rec(s, '완료', `트럭 보급: ${x}${all ? '' : '. 트럭에 남은 탄이 모자라 일부만 채움'}`); note(W, s, `보급 완료. 받은 것: ${x}`); W.say(s, ['filled'], 1); s.tk8 = null; if (s.hw) s.hw.path = null;
};
const vf0 = S.vFill30j; S.vFill30j = function (s, K) {
  const q = s.step; if (q?.v41) { if (!up(q.k) || q.k.who !== s) { s.step = null; back(this, s); } return; } if (!q?.v40) { const A = s.hw?.am, D = K.map(k => [k.shells, k.mg30j ?? VB.mg]), d = s.step; vf0.call(this, s, K); if (d && d.t1 && !s.step && !(this.t - d.t1 < d.need)) { if (s.id === 'ap') { s.hw.ad9 = (s.hw.ad9 || 0) + s.hw.am - A; note(this, s, `전진기지 보급 완료. 받은 것: 기관총 탄 ${s.hw.am - A}발`); } else note(this, s, `전진기지 보급 완료. 받은 것: ${K.map((k, i) => `${k.nm} 포탄 ${k.shells - D[i][0]}발`).join(', ')}`); } return; }
  for (const k of K) { k.to = k.path = null; } const k = q.k; if (!up(k) || k.who !== s) { s.step = null; note(this, s, '받지 못함. 트럭이 떠남'); return back(this, s); } k.t0 = this.t; if (this.t - q.t1 < q.need) return; fill(this, s, k); s.step = null; const o = s.w40?.old; k.st = 'wait'; k.who = null; k.t0 = this.t; back(this, s, o);
};
// 차량에 보급하는 트럭은 보병처럼 줄을 세우지 않는다
const tt0 = S.trucksTick; S.trucksTick = function (dt) {
  for (const k of this.trucks) if (k.st === 'park' && isV(k.who)) k.st = 'serv40'; tt0.call(this, dt); for (const k of this.trucks) if (k.st === 'serv40') { if (!isV(k.who)) { k.st = 'wait'; k.t0 = this.t; } else if (!this.over) serve(this, k); }
  if (!((this.qt40 = (this.qt40 || 0) - dt) > 0)) { this.qt40 = 1; for (const s of this.squads) { const w = s.w40; if (!w || s.step?.v40 || s.step?.v41) continue; if (w.k && (!up(w.k) || w.k.who !== s)) { const d = !up(w.k); if (!s.tk8 && !(this.sup8 || []).some(o => o.n === s.name && this.t - o.t < 4)) note(this, s, d ? '받지 못함. 트럭이 부서짐' : '받지 못함. 트럭이 돌아감'); back(this, s); } else if (!w.k && !this.tq.some(q => q.s === s)) back(this, s); }
    const Q = this.q40; if (Q?.length && !this.over) { const i = Q.findIndex(q => { const k = this.trucks.find(k => up(k) && G.tkNo40(k, this) === q.o.no40); return !k || k.st === 'base' || ['wait', 'back'].includes(k.st) && (isV(q.s) ? k.am > .05 : this.tkUse(k, q.s)); }); if (i >= 0) { const q = Q.splice(i, 1)[0]; if (this.ok(q.s).length) this.callTruck(q.s, q.o); } } }
};
const tb0 = S.truckBack; S.truckBack = function () { for (const k of this.trucks) if (k.st === 'serv40') k.st = 'park'; this.q40 = []; return tb0.call(this); };
const ts0 = S.tkState; S.tkState = function (k) { return k.st === 'serv40' ? `${k.who?.name || '차량'}에게 보급 중` : ts0.call(this, k); };
{ const d = Object.getOwnPropertyDescriptor(G, 'tkS'), wrap = f => f && ((k, W) => k.st === 'serv40' ? k.who?.step?.v40 ? G.TX.sup29d.tk(Math.max(0, Math.ceil(k.who.step.need - W.t + k.who.step.t1))) : '도착, 차량 대기' : f(k, W)); Object.defineProperty(G, 'tkS', { configurable: true, get: () => wrap(d?.get ? d.get.call(G) : d?.value), set: v => d?.set?.call(G, v) }); }
const sc0 = G.specCard; G.specCard = (s, W) => isV(s) && s.w40 && !s.step?.v40 && W.ok(s).length ? veh(W, s).some(v => v.to) ? '트럭으로 이동 중' : '보급 트럭 대기 중' : sc0?.(s, W);
// ---------- 특수 장비 칸 ----------
// 가득 찬 차량은 "트럭 오는 대로"라고 답하지 않는다
{ const sy = S.say; S.say = function (s, L, ...a) { if (L?.[0] === 'tkask' && s && !s.wait9 && ['ap', 'kt'].includes(s.id) && needV(this, s) < .012) { s.fl30j = this.t; L = ['v30full']; } return sy.call(this, s, L, ...a); }; }
// 왼쪽 칸의 한 줄에 두 대가 들어가게 짧은 말로
G.tkZ40 = k => ({ base: '대기', wait: '대기', go: '이동', serv40: '보급', park: '보급', back: '복귀', load: '적재', burn: '피격' })[k.st] || '이동';
G.tkp40 = W => W.trucks.filter(up).map(k => `<div class="tkr"><p><b>${multi(W) ? G.tkNm40(k, W) : '남은 물자'}</b><em>총알 ${(Math.round(k.am * 10) / 10).toFixed(1)}개 분대분</em></p><i class="am"><s style="width:${Math.round(k.am / G.TK.CAP * 100)}%"></s></i><p class="sp40"><b>특수 장비</b><em>${k.sp.length}/${G.TK.SLOT}</em></p><i class="am sp40"><s style="width:${k.sp.length / G.TK.SLOT * 100}%"></s></i></div>`).join('');
{ const e = G.document?.createElement('style'); if (e) { e.textContent = '#tkp .sp40{margin-top:7px}#tkp i.sp40{margin-top:0}'; document.head.append(e); } }
// ---------- 드론과 판처: 같은 차량에는 부술 만큼만 쓰고 결과를 기다린다 ----------
const fly = (W, a) => W.drones.filter(d => !d.foe && d.kind === 'strike' && d.ar === a && d.st !== 'dead').length + (a.rs40 || []).filter(t => W.t - t < 2.5).length;
S.ord40 = function (a) { const n = (a.dr || 0) + this.drones.filter(d => !d.foe && d.kind === 'strike' && d.ar === a).length + 1; (a.rs40 ||= []).push(this.t); return n; };
S.hold40 = function (a) { return fly(this, a) >= this.drNeed(a) || (this.sw || []).some(q => this.t - q.t < 9 && hyp(q.x - a.x, q.z - a.z) < 16) || (this.rockets || []).some(r => !r.side && hyp(r.tx - a.x, r.tz - a.z) < 12); };
const cl0 = S.claimed; S.claimed = function (x, z) { return cl0.call(this, x, z) || this.armor.some(a => a.state === 'ok' && hyp(a.x - x, a.z - z) < 12 && (a.rs40 || []).some(t => this.t - t < 2.5)); };
// ---------- 말 읽기: 트럭 번호 ----------
const N1 = { 일: 1, 이: 2, 하나: 1, 한: 1, 둘: 2, 두: 2, 첫: 1, 원: 1, 투: 2, 에이: 1, 비: 2, A: 1, B: 2, a: 1, b: 2 }, TK = '(?:보급\\s*)?트럭|보급\\s*차(?:량)?', num = x => +x || N1[x] || 0;
const R1 = new RegExp(`(\\d|첫|두|한|일|이)\\s*(?:번째|번|호차|호)\\s*(?:${TK})`), R2 = new RegExp(`(?:${TK})(?:\\s*(\\d)(?!\\s*(?:대|발|개|분|초|미터|m|번\\s*(?:참호|건물|초소|사대|벙커)))\\s*(?:호차|번차|호|번)?|\\s+(일|이|하나|둘|원|투|에이|비|[ABab])\\s*(?:호차|번차|호|번)?(?=\\s|$|,|은|는|을|를|에게))`);
const pick = (t, W) => { const m = R1.exec(t) || R2.exec(t); if (!m) return null; const n = num(m[1] || m[2]); if (!n || n > 2) return null; return { n, t: (t.slice(0, m.index) + ' 보급 트럭 ' + t.slice(m.index + m[0].length)).replace(/트럭\s+(?:은|는|을|를|이|가|에게)(?=\s)/, '트럭').replace(/\s+/g, ' ').trim() }; };
const p0 = G.parseOrder; G.parseOrder = (text, W, last) => {
  if (!W?.trucks?.length || !/트럭|보급\s*차/.test(String(text))) return p0(text, W, last); const q = pick(String(text), W); if (!q) return p0(text, W, last); if (!multi(W)) return p0(q.t, W, last); const P = p0(q.t, W, last); for (const g of P || []) for (const k of g.steps || []) if (k.act === 'resup' && k.truck || /^tk/.test(k.act)) k.tk40 = q.n; return P;
};
const ss0 = G.sayStep; G.sayStep = (q, W) => q.tk40 && q.act === 'resup' ? `보급 트럭 ${q.tk40}에서 탄약 보급` : q.act === 'resup' && q.truck ? '보급 트럭에서 탄약 보급' : ss0(q, W);
const st0 = G.sayTk; G.sayTk = q => q.tk40 ? st0(q).replace('보급 트럭', '보급 트럭 ' + q.tk40) : st0(q);
const w0 = G.words; G.words = (r, W) => { if (r?.free && W?.trucks?.length && !W.learn && !M.isC && /트럭|보급\s*차/.test(r.free)) try { const t = r.free.replace(/[.,!?…·]+(?=\s|$)/g, ' ').replace(/(보급)\s*(?:트럭|투럭|트렁|트럼|드럭)/g, '$1 트럭').replace(/\s+/g, ' ').trim(), q = pick(t, W); if (q) { const a = w0({ ...r, free: q.t, words: [] }, W); if (a && !a.none && a.text) { if (!multi(W)) return a; const x = /보급\s*트럭/.test(a.text) ? a.text.replace(/보급\s*트럭/, '보급 트럭 ' + q.n) : /트럭/.test(a.text) ? a.text.replace(/트럭/, '보급 트럭 ' + q.n) : a.text; return { ...a, text: x }; } } } catch (e) { G.err40s = e; } return w0(r, W); };
})(window);
