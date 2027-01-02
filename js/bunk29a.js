// 11.29 벙커: 무엇으로 부술지 묻기, 잘못 들린 "벙커"와 "C4", 시에라가 벙커 앞에 나가지 않기 (orders29a.js 다음에서 불러온다)
(function (G) {
const M = G.M, S = G.Sim.prototype, hyp = Math.hypot, O9 = G.orders29a, clamp = M.clamp;
const WN = { c4: 'C4', nd: '수류탄', pz: '판처파우스트' }, CMD = { c4: n => `표적 ${n} C4 폭파`, nd: n => `표적 ${n}에 수류탄 투척`, pz: n => `표적 ${n}에 판처` };
const WA = { c4: /C\s*-?\s*4|씨\s*포|폭약/i, nd: /수류탄|수류|수루탄/, pz: /판처|판척|판쳐|판저|파우스트/ }, UN = /알파|브라보|찰리|델타|시에라|빅터|마이크|골프|로미오/g;
const HIT = /공격|파괴|부숴|부수|부셔|폭파|제거|날려|없애|박살|격파|처리|제압|쏴|때려|C4|수류탄|판처/i;
// ---------- 1. 잘못 들린 낱말. 음성에만 쓴다 ----------
const C4W = /(^|\s|로\s*)(?:세|쎄|시|씨|쌔|새|제)\s*(?:퍼|포|파|프|뻐|법)(?=\s|$|로|를|을|으로|공격|폭파|해)/g;
const fix = (raw, ans) => {
  let t = ' ' + String(raw || '').replace(/[.,!?…·]+/g, ' ').replace(/\s+/g, ' ').trim(), soft = 0;
  t = t.replace(/(^|\s)(?:빵|뻥|뻔|벙)\s*(?:겁|컵|껍)\s*(?:하게|하개|화게|파게|하기|해게)\s*$/, (_, a) => { soft = 1; return a + '벙커 파괴'; });
  t = t.replace(/(^|\s)(?:뻔|뻥|빵|벤|번|펑|벙|붕|뱅|밴|범)\s*(?:커|거|꺼|카|컥)(?=\s|$|를|을|에|의|와|는|로|공격|파괴|폭파|부숴)/g, '$1벙커');
  if (ans || /벙커/.test(t)) t = t.replace(C4W, '$1C4').replace(/(으로|로)\s*제\s*앞에\s*$/, '$1 제압해');
  return [t.trim(), soft];
};
const bunks = W => W.view.enemies.filter(e => !e.gone && e.ar?.bk && e.ar.known && e.ar.state === 'ok');
// 물음에 대한 짧은 대답: "C4", "세퍼로 해", "수류탄"
const reply = (text, P) => { const k = P?.bk29a; if (!k) return -1; const t = fix(text, 1)[0].replace(/\S+\s*말고/g, ''), U = (G.nick(t).match(UN) || []).filter(u => u !== G.nick(k.s.name)); if (t.length > 22 || U.length || /표적|참호|초소|이동|후퇴|방어/.test(t)) return -1; const L = k.O.map((w, i) => WA[w].test(t) ? i : -1).filter(i => i >= 0); return L.length === 1 ? L[0] : -1; };
const full = P => P?.length && P.every(g => !g.need && !g.why && g.ids?.length && g.steps?.length);
const w0 = G.words; G.words = (r, sim) => {
  if (!r?.free || !sim?.read9 || sim.learn || M.isC) return w0(r, sim);
  try {
    const i = reply(r.free, sim.prop), out = (text, fz = 0) => ({ text, fz, ok: true, none: false, off: 0, K: [{ c: 'U', id: '' }] }); if (i >= 0) return out(sim.prop.alts[i].n); if (sim.prop?.bk29a && /^(?:알파|브라보|찰리|델타)?\s*(?:취소|아니|됐|그만|하지\s*마)/.test(r.free.trim())) return out('취소');
    const [f, soft] = fix(r.free); if (/벙커/.test(f) && HIT.test(f)) { const t = O9.units(O9.fixed(f), sim)[0], P = sim.read9(t); if (full(P) || P?.[0]?.bk19no || P?.[0]?.bk29no) return out(t, soft); }
    if (f !== r.free.trim() && /벙커/.test(f) && !soft) return w0({ ...r, free: f, words: [] }, sim);
  } catch (e) { G.err29a = e; }
  return w0(r, sim);
};
// 아직 찾지 못한 벙커를 부수라고 하면 까닭을 말한다
const p0 = G.parseOrder; G.parseOrder = (text, W, last) => {
  const P = p0(text, W, last); if (!W?.armor || !W.view || W.learn || M.isC) return P; const t = String(text || '');
  if (/벙커/.test(t) && HIT.test(t) && !/\?|있나|어디|몇|지\s*(?:마|말)/.test(t) && !bunks(W).length && W.armor.some(a => a.bk) && (!P || P.some(g => g.need || !g.steps?.length && !g.report && !g.why || g.steps?.some(q => ['attack', 'cover', 'c4', 'nade', 'pzf', 'move'].includes(q.act) && !q.place)))) return [{ ids: [], steps: [], spread: null, report: false, bk29no: 1, why: 'ans28', a: W.armor.some(a => a.bk && a.state === 'ok') ? '확인된 벙커가 없습니다. 위치부터 찾아야 합니다.' : '남은 벙커가 없습니다.' }];
  return P;
};
// ---------- 2. 벙커 총안에서 보이는 자리 ----------
const slit = (a, x, z, up = 1) => { const v = Math.atan2(x - a.x, z - a.z) - a.dir; if (Math.abs(Math.atan2(Math.sin(v), Math.cos(v))) > 1 || hyp(x - a.x, z - a.z) > 185) return false; const L = M.los(a.x + Math.sin(a.dir) * 3, M.h(a.x, a.z) + 1.35, a.z + Math.cos(a.dir) * 3, x, M.h(x, z) + up, z); return L >= 0 && L <= 2; };
G.orders29a.slit = slit;
const open = (W, s, A) => W.ok(s).some(m => A.some(a => slit(a, m.x, m.z)));
// 가장 가까운, 총안에서 안 보이는 자리
const nook = (c, A, r = 60) => { let b = null, bs = -1e9; for (let z = -r; z <= r; z += 4) for (let x = -r; x <= r; x += 4) { const D = hyp(x, z), X = c.x + x, Z = c.z + z; if (D > r || X < 5 || Z < 5 || X > M.MW - 5 || Z > M.MD - 5) continue; const k = M.ci(X, Z); if (!M.walk[k] || M.bld[k] >= 0 || M.wet[k]) continue; const v = M.coverAt(X, Z, A[0].x, A[0].z) * 10 - D - (A.some(a => hyp(a.x - X, a.z - Z) < 16) ? 30 : 0); if (v <= bs || A.some(a => slit(a, X, Z) || slit(a, X + 3, Z) || slit(a, X - 3, Z) || slit(a, X, Z + 3) || slit(a, X, Z - 3))) continue; bs = v; b = [X, Z]; } return b; };
const shelter = (W, s, A) => {
  const c = W.mid(s); s.hold = 1; s.wait = 0; if (!open(W, s, A)) { W.post(s, c.x, c.z, 8, 0); return false; } const p = nook(c, A); if (!p) { W.post(s, c.x, c.z, 9, 0); return false; }
  // 대형을 짜지 않고 한 사람씩 가장 가까운 가려진 자리로 뛴다
  const L = []; for (let z = -12; z <= 12; z += 2) for (let x = -12; x <= 12; x += 2) { const X = p[0] + x, Z = p[1] + z, k = M.ci(X, Z); if (hyp(x, z) > 12 || !M.walk[k] || M.bld[k] >= 0 || M.wet[k] || A.some(a => slit(a, X, Z, 1.5))) continue; L.push([X, Z]); }
  s.steps = []; s.step = s.path = null; s.gar = null; for (const m of W.ok(s)) { if (m.panic || m.task || !L.length) continue; let b = 0, bd = 1e9; L.forEach((q, i) => { const d = hyp(q[0] - m.x, q[1] - m.z) + hyp(q[0] - p[0], q[1] - p[1]) * .5; if (d < bd) { bd = d; b = i; } }); const [q] = L.splice(b, 1); m.hold = 0; m.win = null; W.go(m, q[0], q[1], 2, '벙커 사격 피하기'); }
  s.ax = p[0]; s.az = p[1]; s.pt = W.t; W.rec(s, '자체 판단', '벙커 사격이 닿지 않는 곳으로 몸을 숨김'); return true;
};
// ---------- 3. 무엇으로 부술지 묻기 ----------
const have = (W, s) => { const l = W.ok(s); return [s.c4 > 0 && 'c4', l.some(m => m.nade > 0) && 'nd', l.some(m => m.pz > 0) && 'pz'].filter(Boolean); };
const LN = G.LN29a; Object.assign(LN, { bk29a: 'C4로 합니까, 수류탄으로 합니까?', bp29a: 'C4로 합니까, 판처로 합니까?', ba29a: 'C4, 판처, 수류탄 가운데 무엇으로 합니까?', sb29a: '벙커 때문에 쏠 자리가 없습니다. 보이면 바로 쏘겠습니다.' });
const go = (W, s, e, k) => { const q = W.read9(`${s.name} ${CMD[k](e.n)}`)?.[0]?.steps; s.bw29a = null; if (!q?.length) return W.fail(s, '벙커가 이미 멈췄습니다'); q[0].bk19 = k; q[0].bn19 = e.n; s.hold = 0; W.give(s, q); /* 40o: 함께 부른 부대도 같은 벙커를 친다. C4는 한 부대만 쓰고 나머지는 판처로 치거나 그 부대를 엄호 */ const B = s.bg40 || []; s.bg40 = null; for (const i of B) { const o = W.byId[i], H = o && W.ok(o).length ? have(W, o) : [], w = k !== 'c4' && H.includes(k) ? k : H.includes('pz') ? 'pz' : 0, r = o && W.read9(w ? `${o.name} ${CMD[w](e.n)}` : `${o.name} ${s.name} 엄호`)?.[0]?.steps; if (!r?.length) continue; if (w) { r[0].bk19 = w; r[0].bn19 = e.n; } o.hold = 0; W.give(o, r); } };
const ask = (W, s, e, O, B) => {
  const old = B?.old || [s.step, ...s.steps].filter(Boolean), key = O.length > 2 ? 'ba29a' : O.includes('nd') ? 'bk29a' : 'bp29a'; s.kp29a = null; s.bko = null;
  if (!B) { s.step = s.path = null; s.steps = []; }
  W.propose(s, LN[key], [...O.map(k => ({ n: WN[k], f: () => go(W, s, e, k) })), { n: '이 명령 취소', no: 1, d9: '벙커 공격을 거둬들임', f9: () => { s.bw29a = null; s.hold = 0; if (!s.step || s.step.sub) { s.steps = old.filter(k => !k.sub); s.step = s.path = null; } } }], key, () => e.ar.state === 'ok' && W.ok(s).length > 0, { nc: 1, cf: 1 });
  W.prop.bk29a = { s, O }; s.bw29a = { e, O, old, P: W.prop, t: W.t, n: (B?.n || 0) + 1 }; if (!B) shelter(W, s, [e.ar]); s.wait = 0;
};
const tk0 = S.take; S.take = function (text, v, fz, lost) {
  if (!this.learn && !M.isC && !/\?[1-6]/.test(text)) { const t = G.nick(G.canon(text)), P = HIT.test(t) && /벙커|토치카|총안|표적/.test(t) && this.read9(text), g = (P?.length === 1 || P?.length > 1 && P.every(o => o.ids?.length === 1 && o.steps?.length === 1 && o.steps[0].bk19 && o.steps[0].bn19 === P[0].steps[0].bn19)) && P[0], q = g && g.steps?.length === 1 && g.steps[0];
    if (q?.bk19 && !(v && !t.match(UN) && !this.last?.length)) { const s = this.byId[g.ids[0]], e = this.view.enemies.find(e => e.n === q.bn19), O = s && e?.ar ? have(this, s) : []; if (O[0] === 'c4' && O.length > 1) { this.last = P.map(o => o.ids[0]); s.bg40 = this.last.slice(1); if (this.cR) this.cR.qz = 1; return ask(this, s, e, O); } } }
  return tk0.call(this, text, v, fz, lost);
};
const an0 = S.answer; S.answer = function (text, via) { const i = reply(text, this.prop); return i >= 0 && this.t - this.prop.t <= 75 ? this.choose(i, text, via) : an0.call(this, text, via); };
const as0 = S.assign; S.assign = function (s, ...a) { if (s.bw29a && !a[1]) { if (this.prop === s.bw29a.P) this.prop = null; s.bw29a = null; } return as0.call(this, s, ...a); };
// ---------- 4. 시에라: 벙커 사격이 닿는 자리에서는 저격하지 않는다 ----------
const rc = (W, s) => s.id === 'rc' && !s.side && !W.over && !W.learn && !M.isC, bad = (A, p) => A.some(a => slit(a, p[0], p[1]) || [[5, 0], [-5, 0], [0, 5], [0, -5]].filter(o => slit(a, p[0] + o[0], p[1] + o[1])).length > 1);
const sp0 = S.snSpot; S.snSpot = function (s, q, g, c) {
  let p = sp0.call(this, s, q, g, c); if (!p || !rc(this, s) || q.car) return p; const A = bunks(this).map(e => e.ar); if (!A.length) return p;
  for (let i = 0; i < 6 && p && bad(A, p); i++) { (q.oldP ||= []).push(p); p = sp0.call(this, s, q, g, c); } if (!p || bad(A, p)) { q.nb29a = 1; return null; } return p;
};
const am0 = S.aimed; S.aimed = function (s, q, l, c) {
  if (q.act === 'snipe' && q.ph === undefined && rc(this, s) && !q.car && !q.sp22) { const g = l.find(m => m.w.g === 'sr'), A = g && bunks(this); if (A?.length) { q.nb29a = 0; const p = this.snSpot(s, q, g, c); if (p) q.sp22 = p; else if (q.nb29a) { s.wS29a = this.t; this.say(s, ['sb29a'], 1); O9.wait(this, s, '벙커 사격이 닿지 않는 저격 자리가 없음. 숨어서 살피다 보이는 대로 저격'); shelter(this, s, A.map(e => e.ar)); return; } } }
  return am0.call(this, s, q, l, c);
};
const br0 = S.brain; S.brain = function (s) {
  const t = this.t, B = s.bw29a;
  if (B && this.prop !== B.P) { if (B.e.ar.state !== 'ok') s.bw29a = null; else if (!this.prop && !this.sup9 && t - B.t > 6) { if (B.n < 3) ask(this, s, B.e, have(this, s).length > 1 ? have(this, s) : B.O, B); else { s.bw29a = null; this.rec(s, '보고', '대답이 없어 숨은 채 대기'); } } }
  if (rc(this, s) && t > (s.sh29a || 0)) { s.sh29a = t + 1; if (!s.step && !s.steps.some(k => !k.sub)) { const A = bunks(this).map(e => e.ar); if (A.length && open(this, s, A) && shelter(this, s, A)) s.sh29a = t + 12; } }
  return br0.call(this, s);
};
})(window);
