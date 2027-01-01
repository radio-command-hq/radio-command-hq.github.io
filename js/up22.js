// 11.22 전투: 자리 지키기와 부상자 구조, 특수무기 자유 사용, 시에라 저격 자리 (ear22.js 다음, main.js 앞에서 불러온다)
(function (G) {
const M = G.M, S = G.Sim.prototype, hyp = Math.hypot, near = (a, b) => hyp(a.x - b.x, a.z - b.z), Y = m => M.h(m.x, m.z) + (m.up || 0);
// r 저격 자리를 찾는 거리, help 구조를 건의하는 거리, own 자리를 지키며 스스로 돌보는 거리
// c4 C4를 들고 다가가는 거리, pzr 판처 사수가 쏠 자리로 옮기는 거리
const N = G.UP22 = { r: 45, help: 90, own: 20, c4: 60, pzr: 30 };
// ---------- 자리 지키기: 숨기, 대기, 방어를 명령받았거나 건물에 들어가 있는 부대 ----------
S.pin22 = s => !s.side && s.id !== 'mt' && !M.isC && !!(s.def9 || s.na22 || s.gar != null);
const lp0 = S.lootPlan; S.lootPlan = function (s, l, R) { return lp0.call(this, s, l, this.pin22(s) && !(s.lootO > this.t) ? Math.min(R ?? 32, 12) : R); };
const hurt = v => !v.side && v.state === 'down' && !v.stable, busy = (sim, v) => v.help?.state === 'ok' && v.help.task?.v === v;
// 새 대사. 녹음은 voice1122.js가 찾는다
const F = { hp22: '부상자가 있습니다. 구하러 가도 되겠습니까?' }, l0 = G.line, h0 = G.hasLine; G.hasLine = k => !!F[k] || h0(k); G.line = (key, k, a) => F[key] || l0(key, k, a);
// 자리를 지키는 부대는 다른 분대를 구하러 스스로 나가지 않고 건의한다. 승인하면 간다
const ask = (sim, s) => {
  const t = sim.t; if (sim.over || sim.learn || sim.prop || s.id === 'rc' || s.na22 || t < (s.ak22 || 0) || t - s.contactT < 14 || s.step && !(s.step.act === 'defend' && s.step.done) && !['halt', 'cover', 'ambush'].includes(s.step.act) || s.steps.length) return; s.ak22 = t + 3; const c = sim.mid(s), l = sim.ok(s); if (l.length < 3 || l.some(m => m.task)) return;
  const V = sim.men.filter(v => hurt(v) && !busy(sim, v) && !v.ak22 && hyp(v.x - c.x, v.z - c.z) < N.help && (v.s !== s || !l.some(m => near(m, v) < N.own)) && !sim.ok(v.s).some(m => v.s !== s && near(m, v) < 25)).sort((a, b) => hyp(a.x - c.x, a.z - c.z) - hyp(b.x - c.x, b.z - c.z)), v = V[0]; if (!v) return; const L = V.filter(o => o.s === v.s); for (const o of L) o.ak22 = 1;
  const d = Math.round(hyp(v.x - c.x, v.z - c.z)), who = v.s === s ? '우리 분대' : v.s.name; s.ak22 = t + 40;
  sim.propose(s, `${who} 부상자 ${L.length}명이 ${d}m 떨어진 곳에 있습니다. 구하러 가도 되겠습니까?`, [{ n: '구하러 가라', re: /구해|구하|가라|가서|치료|승인|그래|가도/, v: 'aidgo', f: () => { s.na22 = 0; sim.give(s, [{ act: 'aid', place: null, man: L.find(hurt) || v, unit: v.s === s ? undefined : v.s.id }]); } }, { n: '자리 지켜', re: /지켜|대기|있어|가지\s*마/, v: 'yes', f: () => sim.rec(s, '적용', '구하러 가지 않고 자리를 지킴') }], 'hp22', () => L.some(o => hurt(o) && !busy(sim, o)));
};
// 부상자가 있는 자리를 말하면 그 자리로 가서 구한다
const as0 = S.assign; S.assign = function (s, st, ...a) {
  if (!s.side && st.some(q => !G.SOFT.has(q.act))) s.av22 = null; const q = st.find(q => q.act === 'aid' && q.at22); if (!q || s.side) return as0.call(this, s, st, ...a);
  const p = q.at22, c = this.mid(s), v = this.men.filter(v => hurt(v) && hyp(v.x - p.x, v.z - p.z) < 45).sort((a, b) => hyp(a.x - p.x, a.z - p.z) - hyp(b.x - p.x, b.z - p.z))[0]; if (!v) { this.info(s, `${p.name} 쪽에는 치료할 부상자가 없습니다.`); return as0.call(this, s, st.map(k => k === q ? { ...q, at22: null } : k), ...a); }
  const d = hyp(v.x - c.x, v.z - c.z), k = { ...q, at22: null, man: v, unit: v.s === s ? undefined : v.s.id }; if (d < 45) return as0.call(this, s, st.map(o => o === q ? k : o), ...a);
  const w = M.nearWalk(v.x + (c.x - v.x) / d * 7, v.z + (c.z - v.z) / d * 7), r = as0.call(this, s, st.map(o => o === q ? { act: 'move', place: { name: p.name + ' 부상자', x: w[0], y: w[1], r: 7 }, fast: 1 } : o), ...a); s.av22 = { k, v, t: this.t }; this.rec(s, '적용', `${p.name} 쪽에 쓰러진 ${v.s.name} ${v.name}에게 감. ${Math.round(d)}m`); return r;
};
const br0 = S.brain; S.brain = function (s) {
  if (!s.side && !this.over) { const o = s.av22; if (o) { if (!hurt(o.v)) s.av22 = null; else if (near(this.mid(s), o.v) < 30 || !s.step && !s.steps.length || this.t - o.t > 150) { s.av22 = null; s.aidT = this.t + 100; s.aidF = o.v.s === s ? null : o.v.s.id; s.aidV = o.v; o.v.skip = 0; this.rec(s, '시작', `${o.v.name} 치료`); } } if (this.pin22(s)) ask(this, s); }
  return br0.call(this, s);
};
// ---------- 특수무기 자유 사용: 벙커, 기관총 진지, 적이 숨은 건물에도 쓴다 ----------
const far = (sim, x, z, r) => !sim.men.some(m => !m.side && m.state !== 'dead' && hyp(m.x - x, m.z - z) < r), fresh = (sim, e, k) => e.side && e.state === 'ok' && e.known && sim.t - (e.spotT ?? -99) < k;
const spotOf = (sim, e) => { const b = sim.inb(e); return b >= 0 ? { k: 'b' + b, b, n: '건물' } : M.nests.some(n => !n.gone && hyp(n.x - e.x, n.z - e.z) < 4) ? { k: 'n', b: -1, n: '진지' } : M.trenchG[M.ci(e.x, e.z)] ? { k: 't', b: -1, n: '참호' } : null; };
// 적이 버티는 곳: 최근에 확인한 적만 센다
const posts = (sim, k) => { const E = sim.men.filter(e => fresh(sim, e, k)).map(e => [e, spotOf(sim, e)]).filter(q => q[1]), R = []; for (const [e, p] of E) { const L = E.filter(([o, q]) => p.b >= 0 ? q.b === p.b : near(o, e) < 8).map(q => q[0]); R.push({ e, ...p, c: L.length, mg: L.some(o => o.mg), v: L.length + (L.some(o => o.mg) ? 2.5 : 0) + (L.some(o => o.rpg) ? 1 : 0) }); } return R.sort((a, b) => b.v - a.v); };
const seeP = (m, x, y, z) => { const L = M.los(m.x, Y(m) + 1.05, m.z, x, y, z); return L >= 0 && L < 1.8; };
const pz22 = (sim, s, l, hot) => {
  const t = sim.t, only = s.pw9?.pz, K = l.filter(m => m.pz > 0 && !m.task && !m.panic && m.sup < .6 && t > (m.pzT || 0)); if (!K.length || l.some(m => m.task?.k === 'pz') || s.step?.act === 'pzf') return false; const RG = s.u9.rg ? 240 : 200, use = (x, z) => sim.sw.push({ x, z, t }), pin = sim.pin22(s), c = sim.mid(s);
  const shoot = (m, x, z, n) => { use(x, z); m.goal = m.path = null; m.task = { k: 'pz', v: m, x, z }; s.p22 = t + 10; sim.rec(s, '자체 판단', '판처파우스트 사용: ' + n); return true; };
  const A = only === 'mg' ? [] : sim.armor.filter(a => a.side !== 0 && a.state === 'ok' && !a.dummy && a.known && hyp(a.x - c.x, a.z - c.z) < RG + 20 && !sim.claimed(a.x, a.z) && far(sim, a.x, a.z, 12)).sort((a, b) => hyp(a.x - c.x, a.z - c.z) - hyp(b.x - c.x, b.z - c.z));
  for (const a of A) for (const m of K) { const f = sim.armorFace(a, m.x, m.z), d = hyp(f[0] - m.x, f[1] - m.z); if (d > 24 && d < RG && seeP(m, f[0], M.h(...f) + 1.3, f[1])) return shoot(m, f[0], f[1], a.bk ? '적 벙커' : '적 장갑차'); }
  // 한 발 남았으면 기관총이나 셋 이상 모인 곳에만 쓴다
  const tot = K.reduce((q, m) => q + m.pz, 0), need = tot > 1 ? 2 : 3, B = only === 'ar' ? [] : posts(sim, 12).filter(p => (only !== 'mg' || p.mg) && p.v >= need && !sim.claimed(p.e.x, p.e.z) && far(sim, p.e.x, p.e.z, 15));
  for (const p of B.slice(0, 5)) for (const m of K) { const d = near(m, p.e); if (d > 28 && d < 180 && seeP(m, p.e.x, Y(p.e) + 1.2, p.e.z)) return shoot(m, p.e.x, p.e.z, (p.mg ? '적 기관총 ' : '적이 숨은 ') + p.n); }
  // 지금 자리에서 각이 안 나오면 사수만 가까운 자리로 옮겨 쏜다. 자리를 지키는 부대는 옮기지 않는다
  if (pin || !N.pzr || t < (s.pm22 || 0) || sim.avgSup(s) > .45 || s.step && !['attack', 'clear', 'defend', 'cover'].includes(s.step.act)) return false; const T = A[0] ? { x: A[0].x, z: A[0].z, n: A[0].bk ? '적 벙커' : '적 장갑차' } : B[0] && { x: B[0].e.x, z: B[0].e.z, n: (B[0].mg ? '적 기관총 ' : '적이 숨은 ') + B[0].n }; if (!T) return false; s.pm22 = t + 8; const g = K[0], d = hyp(T.x - g.x, T.z - g.z); if (d < 28 || d > 150) return false;
  let x = T.x, z = T.z; if (A[0]) [x, z] = sim.armorFace(A[0], g.x, g.z); const p = sim.pzSpot(s, l, g, x, z, N.pzr); if (!p) return false; s.pm22 = t + 45; use(T.x, T.z); if (s.step) s.steps.unshift(s.step); s.step = { act: 'pzf', x: T.x, z: T.z, name: T.n, a22: 1 }; s.path = null; sim.rec(s, '자체 판단', '판처파우스트 사용: ' + T.n + ', 쏠 자리로 옮김'); return true;
};
const c422 = (sim, s, l) => {
  if (!(s.c4 > 0) || l.length < 4 || sim.avgSup(s) > .4 || sim.t < (s.c22 || 0) || s.step && !['attack', 'clear', 'defend', 'cover'].includes(s.step.act)) return false; const c = sim.mid(s), t = sim.t, ok = (x, z) => { const d = hyp(x - c.x, z - c.z); return d > 11 && d < N.c4 && !sim.claimed(x, z) && !sim.inDanger(x, z, (G.AT29?.cr || 10.4) + 4.6).some(o => o.s !== s); };
  let b = null; const a = sim.armor.find(a => a.bk && a.known && a.state === 'ok' && ok(a.x, a.z)); if (a) { const e = sim.view.enemies.find(e => e.ar === a); b = { x: a.x, z: a.z, b: -1, name: e ? '표적 ' + e.n : '적 벙커', w: '적 벙커' }; } else { const p = posts(sim, 20).find(p => p.v >= 2 && ok(p.e.x, p.e.z)); if (p) b = { x: p.e.x, z: p.e.z, b: p.b, name: '적이 버티는 ' + p.n, w: (p.mg ? '적 기관총 ' : '적이 숨은 ') + p.n }; }
  if (!b) return false; s.c22 = t + 25; sim.sw.push({ x: b.x, z: b.z, t }); if (s.step) s.steps.unshift(s.step); s.step = { act: 'c4', x: b.x, z: b.z, b: b.b, name: b.name }; s.path = null; sim.rec(s, '자체 판단', 'C4 사용: ' + b.w); return true;
};
const sp0 = S.special; S.special = function (s, l, hot) {
  if (s.side || s.id === 'mt' || this.over || s.roe === 'hold' || s.roe === 'avoid' || s.step?.act === 'retreat' || !l.length) return sp0.call(this, s, l, hot);
  if (this.t >= (s.sp22 || 0) && !(s.step?.quiet && !hot)) { s.sp22 = this.t + 1.5; this.sw ||= []; if (this.pol(s, 'pz') > 1 && this.t > (s.p22 || 0) && pz22(this, s, l, hot)) return; if (this.pol(s, 'c4') > 1 && !this.pin22(s) && c422(this, s, l)) return; }
  if (!this.pin22(s) || !(this.pol(s, 'c4') > 1)) return sp0.call(this, s, l, hot); const k = s.po; s.po = { ...k, c4: 0 }; try { return sp0.call(this, s, l, hot); } finally { s.po = k; } // 자리를 지키는 부대는 C4를 들고 나가지 않는다
};
// 스스로 쓴 특수무기를 짧은 기록에 남긴다
const rc0 = S.rec; S.rec = function (s, k, x, ...a) { if (s && !s.side && k === '자체 판단' && /^(?:판처파우스트|C4|드론) 사용/.test(x)) (this.au22 ||= []).push([this.t, s.name, x]); return rc0.call(this, s, k, x, ...a); };
const bf0 = S.brief; S.brief = function (...a) { const L = this.au22 || [], T = t => `${String(t / 60 | 0).padStart(2, '0')}:${String(t % 60 | 0).padStart(2, '0')}`; return bf0.apply(this, a) + '\n\n[스스로 쓴 특수무기]\n' + (L.length ? L.slice(0, 20).map(([t, n, x]) => `${T(t)} ${n} ${x}`).join('\n') : '없음'); };
// ---------- 시에라: 쏠 자리는 가까운 곳에서만 찾고, 없으면 그 자리에서 까닭을 보고한다 ----------
const am0 = S.aimed; S.aimed = function (s, q, l, c) {
  if (q.act === 'snipe' && s.id === 'rc' && !s.side && (!M.isC || M.war27) && !q.car && q.ph === undefined && !(q.mv9 >= 2)) { const g = l.find(m => m.w.g === 'sr'); if (g) { const e = this.snNow?.(s, q, g); if (!e && hyp(q.x - g.x, q.z - g.z) <= g.w.rg - 8) { q.an22 ||= [c.x, c.z]; if (!(q.sp22 = this.snSpot(s, q, g, c))) q.mv9 = 9; } } }
  return am0.call(this, s, q, l, c);
};
// 이동을 명령받은 곳으로 간다. 오래전에 본 적 때문에 말없이 다른 자리로 바꾸지 않고, 지금 적이 있어 못 가면 까닭을 말한다
const sc0 = S.scoutPlan, cv0 = S.covert; S.scoutPlan = function (s, q, c, foes) {
  if (q.act !== 'move' || q.sub || q.op || M.isC) return sc0.call(this, s, q, c, foes); const X = q.x, Z = q.z, t = this.t, now = [...foes].some(e => hyp(e.x - X, e.z - Z) < 40) || this.view.enemies.some(e => !e.gone && t - e.lt < 45 && hyp(e.x - X, e.y - Z) < 40);
  if (!now) { this.covert = (a, b, E) => cv0.call(this, a, b, E.filter(e => hyp(e.x - X, e.z - Z) >= 55)); try { return sc0.call(this, s, q, c, foes); } finally { delete this.covert; } }
  const r = sc0.call(this, s, q, c, foes); if (q.op) this.info(s, `${q.name || '그곳'} 가까이에 적이 있어 ${Math.round(hyp(q.x - X, q.z - Z))}m 떨어진 곳에서 멈추겠습니다.`); return r;
};
// "남쪽으로 10미터": 도착한 뒤 둘레 20m까지 흩어져 자리를 잡으면 안 간 것처럼 보인다. 거리를 말한 이동은 그 자리 가까이에만 자리를 잡는다
const at22 = (s, x, z) => !s.side && s.rl22 && hyp(s.rl22.x - x, s.rl22.z - z) < 5;
const as1 = S.assign; S.assign = function (s, st, ...a) { const q = st[st.length - 1], r = as1.call(this, s, st, ...a); if (!s.side && q && !G.SOFT.has(q.act)) { const k = q.act === 'move' && q.place?.rel ? s.steps[s.steps.length - 1] || s.step : null; s.rl22 = k ? { x: k.x, z: k.z } : null; } return r; };
const po0 = S.post, pe0 = S.perch; S.post = function (s, x, z, r, init) { if (init || !at22(s, x, z)) return po0.call(this, s, x, z, r, init); const T = M.trAt; M.trAt = (x, z, k) => T.call(M, x, z, Math.min(k, 2)); try { return po0.call(this, s, x, z, Math.min(r, 5), init); } finally { M.trAt = T; } };
if (pe0) S.perch = function (s, g, x, z, r, thr) { return pe0.call(this, s, g, x, z, at22(s, x, z) ? Math.min(r, 4) : r, thr); };
// ---------- 분대 연막탄: "알파 연막탄 던져". 가지고 있으면 던지고 없으면 없다고 말한다 ----------
const smen = (sim, s) => sim.ok(s).filter(m => m.smk > 0 && !m.panic && !m.task && m.anim !== 'throw' && sim.inb(m) < 0);
const toss = (sim, s, p) => { // 27m까지 던진다. 멀면 던질 자리까지 간다
  const L = smen(sim, s).sort((a, b) => hyp(a.x - p.x, a.z - p.z) - hyp(b.x - p.x, b.z - p.z)), g = L[0]; if (!g || hyp(g.x - p.x, g.z - p.z) > 27) return false; sim.flashes ||= []; const d = hyp(p.x - g.x, p.z - g.z) || 1, ux = (p.x - g.x) / d, uz = (p.z - g.z) / d, h = L.find(m => m !== g && hyp(m.x - p.x, m.z - p.z) < 30), two = h && sim.ok(s).reduce((a, m) => a + (m.smk || 0), 0) > 2, w = two ? 4.5 : 0;
  sim.toss9(g, p.x - uz * w, p.z + ux * w, 'pin'); if (two) sim.toss9(h, p.x + uz * w, p.z - ux * w); s.skT = sim.t + 24; sim.rec(s, '결과', `연막탄 ${two ? 2 : 1}발을 던짐. ${sim.ok(s).reduce((a, m) => a + (m.smk || 0), 0)}발 남음`); return true;
};
const as2 = S.assign; S.assign = function (s, st, ...a) {
  if (s.side || s.id === 'mt' || s.id === 'sf' || !st.some(q => q.act === 'smoke')) { if (!s.side && st.some(q => !G.SOFT.has(q.act))) s.sm22 = null; return as2.call(this, s, st, ...a); }
  const q = st.find(q => q.act === 'smoke'), R = st.filter(k => k.act !== 'smoke'), c = this.mid(s); s.sm22 = null; let r; if (!this.ok(s).some(m => m.smk > 0)) { this.fail(s, '연막탄이 없습니다'); return R.length ? as2.call(this, s, R, ...a) : r; }
  let p = q.place && { x: q.place.x, z: q.place.y ?? q.place.z, name: q.place.name }; if (!p) { const T = s.thr && this.t - s.contactT < 60 ? s.thr : { x: c.x + Math.sin(M.hdg) * 60, z: c.z + Math.cos(M.hdg) * 60 }, d = hyp(T.x - c.x, T.z - c.z) || 1, k = Math.min(17, d * .45) / d; p = { x: c.x + (T.x - c.x) * k, z: c.z + (T.z - c.z) * k }; }
  const d = hyp(p.x - c.x, p.z - c.z); if (d < 30) { if (R.length) r = as2.call(this, s, R, ...a); s.sm22 = { p, t: this.t }; return r; }
  const k = 21 / d, w = M.nearWalk(p.x + (c.x - p.x) * k, p.z + (c.z - p.z) * k); r = as2.call(this, s, [{ act: 'move', place: { name: p.name + ' 앞', x: w[0], y: w[1], r: 6 }, fast: 1 }, ...R], ...a); s.sm22 = { p, t: this.t, w }; return r;
};
const br2 = S.brain; S.brain = function (s) { const o = s.sm22; if (o && !this.over && (!o.w || near(this.mid(s), { x: o.w[0], z: o.w[1] }) < 14 || !s.step)) { if (toss(this, s, o.p)) s.sm22 = null; else if (!s.step && this.t - o.t > 12 || this.t - o.t > 150) { s.sm22 = null; this.fail(s, '연막탄을 던질 자리가 아닙니다'); } } return br2.call(this, s); };
const ss0 = S.snSpot; S.snSpot = function (s, q, g, c) { const p = q.sp22; if (p) { q.sp22 = null; return p; } return ss0.call(this, s, q, g, c); };
})(window);
