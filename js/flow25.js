// 11.25 흐름: 온 길로 되돌리거나 지키라고 한 부대를 바로 내보내는 추천을 막고, 할 일이 비면 다음 할 일을 알려 준다. 적이 없는 길은 뛰어서 간다
// up22.js 뒤, main.js 앞에서 읽는다
(function (G) {
const M = G.M, S = G.Sim.prototype, hyp = Math.hypot, REPORT = /보고$/, INF = /^p[1-4]$/;
// 급한 일(후퇴, 치료, 보급, 임무 물건)은 막지 않는다
const MUST = /후퇴|보급|부상자|재정비|열상|드론|복귀|탑승|차량|판처|C4|폭파|회수|구출|저격|취소|진행해|투항|데리고/;
const mid = (s, q) => s.mid(q), last = s => [s.step, ...s.steps].filter(k => k && !k.sub).pop();
const goal = (s, text) => { let P = null; try { P = s.read9(text); } catch { } const g = P?.[0], k = g?.steps?.[g.steps.length - 1]; if (!k) return null; if (k.place && k.place.x !== undefined) return { act: k.act, x: k.place.x, z: k.place.y }; const u = k.unit && s.byId[k.unit]; if (u) { const c = mid(s, u); return { act: k.act, u, x: c.x, z: c.z }; } return { act: k.act }; };
const STAY = ['defend', 'ambush', 'halt', 'clear', 'climb'];
const stay25 = (s, q) => STAY.includes(q.ordAct) && s.t - (q.ordT ?? -99) < 60;
G.bad25 = (s, o) => {
  const task = /폭파|문서|구출/.test(o.text) && !/표적/.test(o.text); if (o.p >= 95 || MUST.test(o.text) && !task) return ''; const q = s.squads.find(q => !q.side && q.id !== 'mt' && o.text.startsWith(q.name + ' ')); if (!q || !s.ok(q).length) return ''; const t = s.t, c = mid(s, q), G6 = s.op16 && !s.op16.dead && task && !/통신 장비 \d|미사일/.test(o.text) ? s.op16 : null, g = G6 ? { act: 'demo', x: G6.x, z: G6.z } : goal(s, o.text); if (!g || g.x === undefined) return '';
  const d = hyp(g.x - c.x, g.z - c.z);
  // 서로 엄호하라고 번갈아 시키지 않는다
  if (g.u && [g.u.step, ...g.u.steps].some(k => k?.act === 'follow' && k.u === q.id)) return '맞엄호';
  // 물러나거나 남을 따라가는 분대를 엄호하라고 하면 아무도 앞으로 가지 않는다
  if (g.u && ['retreat', 'refit', 'follow'].includes(g.u.step?.act)) return '따라갈 곳 없음';
  // 지키거나 숨으라고 한 지 1분이 안 된 부대는 그 자리에 둔다
  if (stay25(s, q) && !STAY.includes(g.act) && g.act !== 'cover' && g.act !== 'suppress') return '지키는 중';
  // 가고 있는 쪽과 반대로 돌려세우지 않는다
  const k = last(q); if (k && k.x !== undefined && ['move', 'attack', 'recon', 'defend'].includes(k.act) && t - (q.ordT ?? -99) < 75) { const a = k.x - c.x, b = k.z - c.z, D = hyp(a, b); if (D > 25 && d > 35 && (a * (g.x - c.x) + b * (g.z - c.z)) / (D * d) < -.35) return '되돌아감'; }
  // 이미 그 자리에 있다
  if (d < 9 && ['move', 'defend'].includes(g.act) && (!q.step || q.step.act === 'defend')) return '이미 있음';
  return '';
};
// 아무 분대도 움직이지 않고 교전도 없는데 추천이 비었을 때: 아는 적 가운데 가까운 적, 없으면 목표
const WAITS = s => s.fl17?.ph === 'rest' || s.df && ['rest', 'dep'].includes(s.df.ph) || M.op === 'port' && !G.SO9 || s.so && (G.SO9?.k === 'ambush' || G.SO9?.k === 'post' && s.so.ph > 1);
// 멀리 있는 분대에게 시킨 추가 임무는, 훨씬 가까이 있고 손이 빈 분대가 있으면 그 분대로 바꾼다
const TASK = /폭파|문서|관측조 공격|구출|회수/;
const near25 = (s, o) => {
  if (o.p >= 95 || !TASK.test(o.text) || /표적|판처|드론/.test(o.text)) return o; const q = s.squads.find(q => INF.test(q.id) && o.text.startsWith(q.name + ' ')), g = q && goal(s, o.text), G9 = g?.x !== undefined ? g : s.op16 && !s.op16.dead && !/통신 장비 \d|미사일/.test(o.text) ? s.op16 : null; if (!G9 || !q) return o; /* 11.30: 줄루에게 하는 추천 명령에서 멈추던 것 */
  const d = u => { const c = mid(s, u); return hyp(G9.x - c.x, G9.z - c.z); }, d0 = d(q); if (d0 < 90) return o;
  const u = s.squads.filter(u => u !== q && !stay25(s, u) && INF.test(u.id) && s.ok(u).length > 4 && s.t - u.contactT > 8 && !u.dm && !u.dm16 && !u.pb && (!u.step || u.step.act === 'defend') && s.t - (u.ordT ?? -99) > 20 && d(u) < d0 * .6 && d(u) < d0 - 50).sort((a, b) => d(a) - d(b))[0];
  return u ? { ...o, text: u.name + o.text.slice(q.name.length) } : o;
};
// 방금 안 된다고 한 명령은 한동안 다시 추천하지 않는다
const n0 = G.Advisor.prototype.note; G.Advisor.prototype.note = function (x) { this.sim.nt25 = [x, this.sim.t]; return n0.call(this, x); };
const fail9 = (sim, s) => { const n = sim.nt25; if (n && s && !s.side && sim.t - n[1] < 45 && (n[0].startsWith(s.name + ' ') || /^빅터/.test(n[0]) && s.id === 'mt')) (sim.no25 ||= {})[n[0]] = sim.t; };
const push = (A, s) => {
  const t = s.t; if (t < 75 || WAITS(s) || s.won17) return null; const I0 = s.squads.filter(q => INF.test(q.id) && s.ok(q).length), I3 = I0.filter(q => s.ok(q).length > 2), inf = I3.length ? I3 : I0 /* 모두 두어 명만 남았어도 끝낼 수 있게 */, O = s.T.objective; if (!inf.length || s.squads.some(q => !q.side && t - q.contactT < 12)) return null;
  // 목표 안을 지키며 점령이 차오르는 중이면 기다리는 것이 맞다
  if (s.holdT > 0 && s.nin?.[0] >= (s.need || 5) && !s.nin[1]) return null;
  const go = q => q.step && ['attack', 'clear', 'move', 'recon', 'resup', 'refit', 'retreat'].includes(q.step.act) && q.men.some(m => m.state === 'ok' && m.goal); if (inf.some(go)) return null;
  const F = inf.filter(q => t - (q.ordT ?? -99) > 14 && !(STAY.includes(q.ordAct) && t - q.ordT < 60) && !q.pb && !q.dm).sort((a, b) => s.ok(b).length - s.ok(a).length); if (!F.length) return null;
  const E = s.view.enemies.filter(e => !e.gone && t - e.lt < 240), sent = x => { const k = A.sent.get(x); return k !== undefined && t - k < 40; };
  for (const q of F) { const c = mid(s, q), e = E.slice().sort((a, b) => hyp(a.x - c.x, a.y - c.z) - hyp(b.x - c.x, b.y - c.z))[0]; if (e && !sent(`${q.name} 표적 ${e.n} 공격`)) return { p: 64, text: `${q.name} 표적 ${e.n} 공격`, why: '' }; if (!s.ms && hyp(O.x - c.x, O.y - c.z) > 22 && !sent(`${q.name} ${O.name} 공격`)) return { p: 64, text: `${q.name} ${O.name} 공격`, why: '' }; }
  return null;
};
const b0 = G.Advisor.prototype.build; G.Advisor.prototype.build = function () {
  const L = b0.call(this) || this.list || [], s = this.sim, tu = G.tutor; if (s.over || M.isC || tu && !tu.end && s.learn) return this.list = L;
  let R = L.filter(o => !(s.t - (s.no25?.[o.text] ?? -999) < 90) && !G.bad25(s, o)).map(o => near25(s, o)); R = R.filter((o, i) => R.findIndex(k => k.text.split(' ')[0] === o.text.split(' ')[0]) === i); if (!R.some(o => !REPORT.test(o.text))) { const o = push(this, s); if (o) R = [o, ...R]; }
  return this.list = R.slice(0, 3);
};
// ---------- 이동: 가까이에 아는 적이 없고 한동안 조용했으면 뛰어서 간다. 은밀히 가는 부대와 중화기는 그대로다 ----------
const SAFE = 125, QUIET = 10;
S.safe25 = function (s) {
  const t = this.t; if (t < (s.sfT || 0)) return s.sf25; s.sfT = t + 1; const k = s.step; if (!k || !['move', 'attack', 'follow', 'resup', 'clear'].includes(k.act) || k.quiet || s.hv || s.id === 'mt' || s.id === 'rc' || s.roe === 'stealth' || this.so && G.SO9?.k === 'comms' || s.roe === 'ambush' || t - s.contactT < QUIET) return s.sf25 = false;
  const c = this.mid(s); return s.sf25 = !this.view.enemies.some(e => !e.gone && hyp(e.x - c.x, e.y - c.z) < SAFE) && !this.squads.some(o => !o.side && o !== s && t - o.contactT < QUIET && hyp(this.mid(o).x - c.x, this.mid(o).z - c.z) < 60);
};
const mv0 = S.move; S.move = function (m, dt) {
  const g = m.goal; if (g && !m.side && m.state === 'ok') { if (g.run === 1) { if (this.safe25(m.s)) { g.run = 1.5; g.r25 = 1; } } else if (g.r25 && g.run === 1.5 && !this.safe25(m.s)) { g.run = 1; g.r25 = 0; } }
  return mv0.call(this, m, dt);
};
// ---------- 같은 자리에 겹쳐 선 병사는 한 사람이 옆으로 비켜선다. 시작할 때 물이나 막힌 칸에 놓인 적은 가까운 땅으로 옮긴다 ----------
const still = m => m.state === 'ok' && !m.goal && !m.task && !m.cb && !m.lock && !m.win && !m.up && !m.cl;
S.apart25 = function () {
  const first = !this.ap25; this.ap25 = this.t + 1.5; const L = this.men.filter(m => m.state === 'ok' && !m.up);
  if (first) for (const m of L) if (m.side && (!M.walk[M.ci(m.x, m.z)] || M.wet?.[M.ci(m.x, m.z)])) { let b = null; for (let r = 1; r < 9 && !b; r++) for (let a = 0; a < 6.2; a += .5) { const x = m.x + Math.sin(a) * r, z = m.z + Math.cos(a) * r, c = M.ci(x, z); if (M.walk[c] && !M.wet?.[c]) { b = [x, z]; break; } } if (b) { m.x = b[0]; m.z = b[1]; } }
  for (let i = 0; i < L.length; i++) { const a = L[i]; if (!still(a)) continue; for (let j = 0; j < L.length; j++) { const b = L[j]; if (a === b || b.goal || hyp(a.x - b.x, a.z - b.z) > .5 || still(b) && j > i) continue;
    const t0 = M.trenchG?.[M.ci(a.x, a.z)], i0 = this.inb(a); let w = null; for (let k = 0; k < 24 && !w; k++) { const r = .9 + (k / 8 | 0) * .5, q = a.i + k * .785, x = a.x + Math.sin(q) * r, z = a.z + Math.cos(q) * r, c = M.ci(x, z); if (M.walk[c] && !M.wet?.[c] && !!M.trenchG?.[c] === !!t0 && M.bld[c] === i0 && !L.some(o => o !== a && hyp(o.x - x, o.z - z) < .75)) w = [x, z]; }
    if (w) { if (first) { a.x = w[0]; a.z = w[1]; } else this.go(a, w[0], w[1], 1, '자리 벌림'); } break; } }
};
// ---------- 점령 지역 안에 숨어 버틴 적이 있는데 조용하면, 그 자리에 있는 병사 몇이 주변을 뒤져 찾는다. 보이지 않는 한 명 때문에 점령이 멈추지 않게 ----------
S.comb25 = function () {
  this.cb25 = this.t + 1; const O = this.T?.objective, df = this.df, n = df ? [df.f, df.ph === 'take' || df.broke ? 1 : 0] /* 대천교는 다리 둘레에 적이 남으면 다음으로 안 넘어간다 */ : this.nin; if (!O || !n || !n[0] || !n[1] || this.learn) { this.cq25 = 0; return; }
  const at = m => hyp(m.x - O.x, m.z - O.y) < 36, E = this.men.filter(m => m.side && m.state === 'ok' && at(m)), F = this.men.filter(m => !m.side && m.state === 'ok' && INF.test(m.s.id) && at(m)); if (!E.length || !F.length) { this.cq25 = 0; return; }
  for (const e of E) if (!e.seen) for (const m of F) { const d = hyp(m.x - e.x, m.z - e.z); if (d < 3.5 || d < 10 && M.los(m.x, M.h(m.x, m.z) + 1.5, m.z, e.x, M.h(e.x, e.z) + (e.up || 0) + .6, e.z) >= 0) { e.seen = true; e.spotT = this.t; break; } }
  if (E.some(e => e.seen) || F.some(m => this.t - m.s.contactT < 12)) { this.cq25 = 0; return; } this.cq25 = (this.cq25 || 0) + 1; if (this.cq25 < 12) return;
  const L = F.filter(m => !m.task && !m.panic && !m.lock && !m.cl && !m.up && !['hold', 'ambush', 'stealth'].includes(m.s.roe) && (!m.s.step || ['defend', 'attack', 'clear'].includes(m.s.step.act))); if (!L.length) return;
  const e = E.sort((a, b) => Math.min(...L.map(m => hyp(a.x - m.x, a.z - m.z))) - Math.min(...L.map(m => hyp(b.x - m.x, b.z - m.z))))[0];
  L.sort((a, b) => hyp(a.x - e.x, a.z - e.z) - hyp(b.x - e.x, b.z - e.z)).slice(0, 3).forEach((m, i) => { const w = M.nearWalk(e.x + Math.sin(i * 2.1) * 2.5, e.z + Math.cos(i * 2.1) * 2.5); m.hold = 0; this.go(m, w[0], w[1], 1, '남은 적 수색'); });
};
const st25 = S.step; S.step = function (dt) { if (!this.over && this.t >= (this.cb25 || 0)) this.comb25(); if (!this.over && this.t >= (this.ap25 || 0)) this.apart25(); return st25.call(this, dt); };
// ---------- 다른 명령을 받은 뒤에 앞 명령의 실패를 알리지 않는다 ----------
// 안 된다고만 하지 않고, 대신 무엇을 하면 되는지 함께 알린다
const NEXT = { '건물에 다가가지 못했습니다': '먼저 근처로 이동시키거나 연막을 쳐 주십시오', '건물 안의 적을 몰아내지 못했습니다': '다른 분대를 함께 보내거나 C4, 판처파우스트로 부숴 주십시오', '길이 막혀 나아가지 못하고 있습니다': '가까운 다른 곳을 불러 주시면 돌아서 가겠습니다', '건물이 무너져 올라갈 수 없습니다': '가까운 다른 건물을 불러 주십시오', '근처에 들어갈 건물이 없습니다': '건물 이름을 불러 주십시오', 'C4를 가진 분대가 아닙니다': () => K9('c4', 'C4를 가진'), '이 부대는 C4를 설치할 수 없습니다': () => K9('c4', 'C4를 가진'), '이 부대는 폭약을 설치할 수 없습니다': () => K9('c4', 'C4를 가진'), '남은 드론이 없습니다': '정찰은 시에라가, 공격은 판처파우스트나 박격포가 대신할 수 있습니다', '떠 있는 드론이 없습니다': '정찰할 곳을 부르면 새로 띄우겠습니다', '응답이 없습니다': '가까운 분대를 보내 확인하십시오', '응답이 없습니다. 싸울 수 있는 인원이 없습니다': '다른 분대에 명령하십시오', '연막탄이 없습니다': '박격포반에 연막을 요청하십시오', '열상 장비를 다 썼습니다': '드론이나 시에라 정찰로 찾아야 합니다', '이 부대는 조종사를 데려올 수 없습니다': '소총 분대에 명령하십시오', '이 부대는 차량을 따라갈 수 없습니다': '소총 분대에 명령하십시오', '박격포 사거리 안에 확인된 적이 없습니다': '정찰로 적을 찾거나 포를 앞으로 옮겨 주십시오', '박격포를 옮기는 중이라 쏠 수 없습니다': '방열을 마치면 보고하겠습니다', '움직일 수 있는 보급 트럭이 없습니다': '본부로 돌아와 보급을 받으십시오', '남은 통신 장비가 없습니다': '본부로 복귀하십시오', '합칠 분대가 없습니다': '이 분대로 계속 싸워야 합니다', '투항을 권고할 적이 보이지 않습니다': '적 가까이 다가간 뒤 다시 명령하십시오', '표적이 보이지 않아 판처파우스트를 쏘지 않았습니다': '표적이 보이는 곳으로 옮겨 주십시오', '사격이 거세서 판처파우스트를 쏘지 못했습니다': '연막이나 엄호가 필요합니다', '그 표적이 닿는 안전한 진지가 없습니다': '가까운 적부터 몰아내야 합니다', '가까이에 설치한 C4가 없습니다': 'C4를 먼저 설치하십시오', '연막탄을 던질 자리가 아닙니다': '던질 곳을 불러 주십시오' };
let sim9 = null; const K9 = (k, n) => { const L = sim9 ? sim9.squads.filter(q => !q.side && q.kit === k && sim9.ok(q).length).map(q => q.name) : []; return L.length ? `${n} 부대는 ${L.join(', ')}입니다` : '드론이나 판처파우스트를 쓰십시오'; };
const f0 = S.fail; S.fail = function (s, text, g) { { sim9 = this; const n = NEXT[text]; if (n && !s?.side) text = text + '. ' + (typeof n === 'function' ? n() : n); } fail9(this, s); if (s && !s.side && /판처파우스트를 쏘지/.test(text)) { const k = [s.step, ...(s.steps || [])].some(k => k?.act === 'pzf'); if (!k && s.ordStp25 && s.ordStp25 !== 'pzf') return; } return f0.call(this, s, text, g); };
const a0 = S.assign; S.assign = function (s, st, app, fc) { if (s && !s.side && !st.every(q => G.SOFT.has(q.act))) s.ordStp25 = st[0].act; return a0.call(this, s, st, app, fc); };
// ---------- 역습의 끝: 몇 명 안 남은 적이 한동안 나타나지 않으면 물러난 것으로 본다. 숨은 한두 명을 찾아 헤매지 않는다 ----------
const fl0 = S.flow17; if (fl0) S.flow17 = function (beat, f, e, AR) {
  const q = this.fl17, t = this.t; if (!beat && q?.ph === 'ctr' && f && !e && !AR && t - q.t > 45) { const n = this.men.filter(m => m.side && m.state === 'ok' && m.s.rf).length; if (n <= 3 && !this.squads.some(s => !s.side && t - s.contactT < 20)) beat = true; }
  return fl0.call(this, beat, f, e, AR);
};
})(window);
