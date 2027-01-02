// 12.2 적 차량 공격: 대전차 무기를 가진 부대가 모두 나서고, 나머지는 숨고, 무기를 차량 몫으로 남긴다 (move41n.js 다음, main.js 앞)
// 전에 총만 쏘다 당하던 까닭: (1) "폭파"라고 하면 C4를 가진 분대만 움직여 트인 곳을 달려가다 쓰러지고, 판처와 드론을 가진 분대는 서 있었다
// (2) 함께 명령하면 C4 분대가 먼저 달려 나가 판처 사선을 막았다 (3) 특수무기 자동 사용이 벙커와 보병에게 먼저 써서 차량이 올 때 남지 않았다
// 밖에서 쓰는 것: G.keep41n(W) 적 차량이 남아 있어 대전차 무기를 아껴야 하면 true. 재량 사용(s.po)에는 여기서 저절로 적용된다
// 붙이는 값: 명령 단계 vh32o의 gh41n, 분대 s.sh41n
(function (G) {
const S = G.Sim.prototype, M = G.M, hyp = Math.hypot, near = (a, b) => hyp(a.x - b.x, a.z - b.z);
const N = G.AR41N = {
  wait: 60,   // 판처나 드론을 가진 다른 부대가 쏘는 동안 C4 부대가 숨어 기다리는 한도(초)
  far: 60, ask: 12, // C4뿐인 부대가 이보다 멀면(m) 다른 부대를 권하고, 이만큼(초) 답을 기다린다
  gun: 25,    // 쓰러진 사수의 발사관을 넘겨받기를 기다리는 한도(초)
  hide: 45,   // 숨을 곳을 찾는 거리(m)
  cell: 6, ex: 3.5 // 차량에 보이지 않는 길 찾기: 칸 크기(m), 보이는 칸을 몇 배 멀게 칠지
};
const INF = /^(?:p[1-4]|sf)$/, off = W => W.learn || M.isC, lives = a => a && a.state === 'ok', veh = a => lives(a) && !a.bk && !a.dummy && a.side !== 0, kn = a => a.tank ? '전차' : '장갑차';
const pzN = s => s.men.reduce((n, m) => n + (m.state === 'ok' ? m.pz || 0 : 0), 0), any = s => pzN(s) + (s.dr || 0) + (s.c4 || 0) > 0;
const keep = G.keep41n = W => !!W && !off(W) && W.armor.some(veh), task = (s, a) => [s.step, ...s.steps].find(k => k?.act === 'vh32o' && (!a || k.a === a));
const sees = (a, x, z) => { const L = M.los(a.x, M.h(a.x, a.z) + 2, a.z, x, M.h(x, z) + 1.1, z); return L >= 0 && L < 1.8; };
// ---------- 1. 말: 차량을 "폭파", "부숴"라고 하면 가진 무기를 모두 쓰는 공격이다. C4라고 말하면 C4만 쓴다 ----------
const VB = /(폭파|파괴|격파|제거|처리|박살|부숴|부셔|부수|터뜨|터트|날려|없애|잡아)[가-힣]*(?:\s*(?:줘|버려|봐|내|놔|해)[가-힣]*)?\s*$/, WP = /C4|씨포|판처|드론|RPG|발사관|지뢰|포격|박격포|K9|미사일/i, CAR = /(?:표적\s*(\d+))|장갑차|전차|탱크/;
const p0 = G.parseOrder; G.parseOrder = function (x, W, ...r) {
  if (W?.byId && W.armor && !off(W) && typeof x === 'string') { let t = x; try { t = G.canon(x); } catch { } const k = CAR.exec(t); if (k && VB.test(t) && !WP.test(t)) { const e = k[1] && W.view.enemies.find(e => e.n === +k[1]); if (k[1] ? e && !e.gone && veh(e.ar) : W.armor.some(a => veh(a) && a.known)) return p0.call(this, t.replace(VB, '공격'), W, ...r); } }
  return p0.call(this, x, W, ...r);
};
// ---------- 2. 차량에 보이지 않는 길과 숨을 곳 ----------
const route = (a, x, z, X, Z) => {
  const C = N.cell, w = Math.ceil(M.MW / C), h = Math.ceil(M.MD / C), id = (i, j) => j * w + i, pt = k => [(k % w + .5) * C, ((k / w | 0) + .5) * C], open = k => { const [u, v] = pt(k), c = M.ci(u, v); return M.walk[c] && M.bld[c] < 0 && !M.wet[c]; }, at = (u, v) => id(M.clamp(u / C | 0, 0, w - 1), M.clamp(v / C | 0, 0, h - 1));
  const s = at(x, z), g = at(X, Z), D = new Float32Array(w * h).fill(1e9), P = new Int32Array(w * h).fill(-1), E = new Int8Array(w * h), H = [[0, s]]; D[s] = 0; let n = 0;
  const push = q => { let i = H.push(q) - 1; while (i) { const p = i - 1 >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } }, pop = () => { const r = H[0], l = H.pop(); if (H.length) { H[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[i][0] <= H[c][0]) break; [H[i], H[c]] = [H[c], H[i]]; i = c; } } return r; };
  while (H.length && n++ < 4000) { const k = pop()[1]; if (k === g) break; const i = k % w, j = k / w | 0; for (let dj = -1; dj < 2; dj++) for (let di = -1; di < 2; di++) { const u = i + di, v = j + dj, o = id(u, v); if (!di && !dj || u < 0 || v < 0 || u >= w || v >= h || o !== g && !open(o)) continue; const e = E[o] ||= sees(a, ...pt(o)) ? 2 : 1, d = D[k] + (di && dj ? 1.414 : 1) * (e === 2 ? N.ex : 1); if (d < D[o]) { D[o] = d; P[o] = k; push([d + hyp(u - g % w, v - (g / w | 0)), o]); } } }
  if (P[g] < 0) return null; const L = []; for (let k = P[g]; k >= 0 && k !== s; k = P[k]) L.unshift(pt(k)); return L.filter((p, i) => i % 3 === 2);
};
const shelter = (W, s, a) => {
  const t = W.t, l = W.ok(s); if (!l.length || s.gar != null || t - (s.sh41n ?? -99) < 12) return false; s.sh41n = t; const c = W.mid(s), d = near(c, a); if (d > 280 || l.filter(m => sees(a, m.x, m.z)).length < Math.max(2, l.length * .34)) return false;
  let b = null, bs = -1e9; for (let i = 0; i < 160; i++) { const A = Math.random() * 6.283, r = 4 + Math.sqrt(Math.random()) * N.hide, p = M.nearWalk(M.clamp(c.x + Math.sin(A) * r, 5, M.MW - 5), M.clamp(c.z + Math.cos(A) * r, 5, M.MD - 5)), D = hyp(p[0] - c.x, p[1] - c.z), k = M.ci(...p); if (M.bld[k] >= 0 || M.wet[k] || hyp(p[0] - a.x, p[1] - a.z) < Math.min(d - 6, 40) || sees(a, ...p)) continue; let n = 0; for (const [u, v] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) if (!sees(a, p[0] + u, p[1] + v)) n++; const q = n * 6 - D - (W.view.enemies.some(e => !e.gone && hyp(e.x - p[0], e.y - p[1]) < 35) ? 40 : 0); if (q > bs) { bs = q; b = p; } }
  if (!b) return false; W.rec(s, '자체 판단', `${kn(a)}에 보이지 않는 곳으로 숨음. ${Math.round(hyp(b[0] - c.x, b[1] - c.z))}m`); return { sub: 1, act: 'move', x: b[0], z: b[1], ch: 0, fast: 1, name: '숨을 곳', h41n: 1 };
};
// ---------- 3. 여러 부대가 함께 공격할 때의 차례 ----------
const hold = (W, s, q, w = 1) => { if (s.step === q) { s.step = null; s.steps.unshift(q); } s.wait = W.t + w; };
const turn = (W, s, q) => {
  const t = W.t, a = q.a, l = W.ok(s); if (!veh(a) || !l.length) return;
  // 사수가 쓰러졌으면 가까운 병사가 발사관을 넘겨받는다
  if (!pzN(s)) { const v = s.men.find(v => v.pz > 0 && (v.state === 'down' || v.state === 'dead') && l.some(m => near(m, v) < 45)); if (v && t - (q.gh41n ??= t) < N.gun) { if (!l.some(m => m.task?.k === 'gun' && m.task.v === v)) { const m = l.filter(m => !m.task && !m.panic && !m.cl && !m.lock && m.w.g !== 'mg').sort((x, y) => near(x, v) - near(y, v))[0]; if (m) { m.hold = 0; m.goal = m.path = null; m.task = { k: 'gun', v, st: 0 }; } } return hold(W, s, q); } }
  // C4뿐인 부대가 멀리서 혼자 명령을 받으면, 판처나 드론을 가진 부대를 권하고 답이 없으면 그대로 간다
  if (!pzN(s) && !(s.dr > 0) && s.c4 > 0 && !q.ak41n && near(W.mid(s), a) > N.far) {
    q.ak41n = t; const u = W.squads.filter(u => !u.side && u !== s && !u.wait9 && INF.test(u.id) && W.ok(u).length > 2 && (pzN(u) || u.dr >= W.drNeed(a)) && !task(u) && u.step?.act !== 'retreat').sort((x, y) => near(W.mid(x), a) - near(W.mid(y), a))[0];
    if (u && !W.prop) { const e = W.view.enemies.find(e => e.ar === a), nm = e ? '표적 ' + e.n : '적 ' + kn(a), d = Math.round(near(W.mid(s), a)); W.propose(s, `C4뿐이라 ${d}m를 달려가 붙어야 합니다. ${u.name}에 ${pzN(u) ? '판처파우스트가' : '공격 드론이'} 있습니다.`, [{ n: u.name + ' 공격', v: 'yes', f: () => { s.steps = s.steps.filter(k => k !== q); if (s.step === q) s.step = null; W.give(u, [{ act: 'attack', place: { x: a.x, y: a.z, name: nm } }]); } }, { n: '그대로 접근', re: /그대로|접근|계속|가라/, nx: 1, v: 'yes', f: () => { s.wait = 0; } }], ['c441n'], () => veh(a)); q.hw41n = t + N.ask; }
  }
  if (q.hw41n && W.prop?.s === s && t < q.hw41n) { const h = shelter(W, s, a); hold(W, s, q); if (h) { s.steps.unshift(h); s.wait = 0; } return; } if (q.hw41n) { if (W.prop?.s === s) W.prop = null; q.hw41n = 0; }
  // C4는 가까이 가야 하니, 멀리서 쏠 수 있는 부대가 먼저 쏜다
  if (!pzN(s) && !(s.dr > 0) && s.c4 > 0 && t - (q.t0 ?? t) < N.wait && (W.squads.some(u => { if (u.side || u === s || !INF.test(u.id) || !W.ok(u).length) return false; const k = task(u, a) || u.step?.v32o === a; return k && !(k.ng > 3) && (pzN(u) || u.dr > 0); }) || W.drones.some(d => !d.foe && d.ar === a) || W.rockets.some(r => !r.by?.side))) { const h = shelter(W, s, a); if (!q.w41n) { q.w41n = 1; W.rec(s, '자체 판단', '다른 부대의 판처파우스트와 드론이 먼저 공격. C4는 그다음'); } hold(W, s, q); if (h) { s.steps.unshift(h); s.wait = 0; } }
};
const br0 = S.brain; S.brain = function (s) {
  if (s.side || !INF.test(s.id) || off(this) || this.over || s.wait9) return br0.call(this, s);
  const t = this.t, q = s.step?.act === 'vh32o' ? s.step : !s.step && s.steps[0]?.act === 'vh32o' && !(s.wait > t) ? s.steps[0] : null; if (q) turn(this, s, q);
  const k = s.step, a = k?.act === 'move' && !s.path && (k.v32o || k.c27?.T?.a); if (!a || !veh(a)) { const had = task(s)?.a; br0.call(this, s); if (had && lives(had) && !s.step && !s.steps.length && !any(s)) { const h = shelter(this, s, had); if (h) { s.step = h; s.path = null; s.hold = 0; } } return; }
  // 차량 쪽으로 다가갈 때는 차량에 보이지 않는 길로 간다
  k.st28 = 3; /* 길목에서 만난 적 때문에 멈추지 않는다 */ const mp = M.path; let n = 0; M.path = function (x, z, X, Z, ...r) { if (!n && hyp(X - x, Z - z) > 28) { n = 1; const L = route(a, x, z, X, Z); if (L?.length) { const R = []; let o = [x, z]; for (const p of [...L, [X, Z]]) { R.push(...mp.call(M, o[0], o[1], p[0], p[1])); o = p; } return R; } } return mp.call(M, x, z, X, Z, ...r); }; try { return br0.call(this, s); } finally { M.path = mp; }
};
// 대전차 무기가 없는 부대는 다가가지 않고 보고한 뒤 숨는다. 모두에게 내린 명령이면 다른 부대가 이미 가니 다시 묻지 않는다
const pp0 = S.propose; S.propose = function (s, x, alts, say, ...r) {
  if (s && !s.side && !off(this) && typeof say?.[0] === 'string' && /^no32/.test(say[0]) && (/전\s*부대|전원|모두|모든|전체|다\s*같이/.test(s.pR?.text || s.R?.text || '') || this.squads.some(u => u !== s && !u.side && task(u)))) { this.say(s, say, 1); return; }
  return pp0.call(this, s, x, alts, say, ...r);
};
const as0 = S.assign; S.assign = function (s, st, ...r) {
  const v = !s.side && INF.test(s.id) && !off(this) && Array.isArray(st) && !any(s) && st.map(q => { if (!['attack', 'clear'].includes(q.act) || !q.place) return null; const n = /^표적\s*(\d+)$/.exec(q.place.name || ''), e = n && this.view.enemies.find(e => e.n === +n[1]); return e ? e.ar : /장갑차|전차/.test(q.place.name || '') ? this.armor.find(a => veh(a) && a.known && hyp(a.x - q.place.x, a.z - q.place.y) < 14) : null; }).find(veh), o = as0.call(this, s, st, ...r);
  if (v && !s.step && !s.steps.length) { s.sh41n = -99; const h = shelter(this, s, v); if (h) { s.step = h; s.path = null; s.hold = 0; } } return o;
};
// ---------- 4. 적 차량이 남아 있으면 스스로 쓰는 대전차 무기는 차량 몫으로 남긴다 ----------
const sp0 = S.special; S.special = function (s, ...r) {
  if (s.side || !keep(this) || !['pz', 'dr', 'c4'].some(k => this.pol(s, k) > 1)) return sp0.call(this, s, ...r);
  const A = this.armor, w = s.pw9, po = s.po, f = k => w?.[k] === 'mg' ? 'mg' : 'ar'; this.armor = A.filter(a => !a.bk); s.pw9 = { ...w, pz: f('pz'), dr: f('dr') }; if (s.c4 < 2) s.po = { ...po, c4: 0 };
  try { return sp0.call(this, s, ...r); } finally { this.armor = A; s.pw9 = w; s.po = po; }
};
const sl0 = S.setPol; S.setPol = function (s, q, on) { const r = sl0.call(this, s, q, on); if (on && !q.only && (q.w || []).some(k => k === 'pz' || k === 'dr') && !off(this) && (pzN(s) || s.dr > 0) && this.armor.some(a => veh(a) && a.known)) this.rec(s, '적용', '적 차량이 남아 있는 동안 판처파우스트와 드론은 차량에만 사용'); return r; };
// ---------- 5. 판처파우스트: 움직이는 차량을 따라 겨눈다. 전에는 처음 본 자리를 그대로 쏴서 빗나갔다 ----------
const tb0 = S.tube; S.tube = function (m) {
  const k = m.task, go = !m.side && m.pz > 0 && k && !off(this); if (!go) return tb0.call(this, m); let a = k.a41n || veh(m.s.step?.v32o) && m.s.step.v32o; if (a) k.a41n = a; else { a = this.armor.filter(a => veh(a) && hyp(a.x - k.x, a.z - k.z) < 14).sort((p, q) => hyp(p.x - k.x, p.z - k.z) - hyp(q.x - k.x, q.z - k.z))[0]; /* 겨누는 사이 차량이 멀리 갔으면 그 차량을 찾는다 */ if (!a && m.s.step?.act === 'pzf' && m.s.step.name === '적 장갑차') a = this.armor.filter(a => veh(a) && a.known && hyp(a.x - k.x, a.z - k.z) < 70).sort((p, q) => hyp(p.x - k.x, p.z - k.z) - hyp(q.x - k.x, q.z - k.z))[0]; if (a) k.a41n = a; }
  if (!a || !veh(a)) return tb0.call(this, m); const f = this.armorFace(a, m.x, m.z); k.x = f[0]; k.z = f[1];
  // 둔덕이나 벽에 가리면 헛쏘지 않고 보이는 자리로 옮겨 다시 겨눈다
  const y = M.h(m.x, m.z) + (m.up || 0) * 2.6 + 1.15; if (M.los(m.x, y, m.z, f[0], M.h(...f) + 1.6, f[1]) < 0) { k.t1 = 0; k.bl41n ??= this.t; const q = m.s.step; if (this.t - k.bl41n > 1.2) { m.task = m.anim = null; if (q?.act === 'pzf') { if ((q.bl41n = (q.bl41n || 0) + 1) > 4) { m.s.step = m.s.path = null; } else { q.ph = undefined; q.sh = 0; } } } return; }
  k.bl41n = undefined; const n = this.rockets.length, r = tb0.call(this, m), R = this.rockets[n]; if (R && R.by === m && hyp(R.tx - k.x, R.tz - k.z) < .01) R.a41n = a; return r;
};
const fl0 = S.fly; S.fly = function (dt) { for (const r of this.rockets) if (r.a41n && lives(r.a41n)) { const f = this.armorFace(r.a41n, r.x, r.z); r.tx = f[0]; r.tz = f[1]; } return fl0.call(this, dt); };
// 추천 명령도 같은 규칙: 적 차량이 남아 있으면 판처파우스트와 공격 드론을 벙커나 보병에게 쓰라고 권하지 않는다
if (G.Advisor) { const A = G.Advisor.prototype, ab0 = A.build; A.build = function (...a) {
  const r = ab0.apply(this, a), W = this.sim; if (!W || W.learn || M.isC || !G.keep41n(W)) return r; /* 차량 수보다 대전차 무기가 넉넉하면 벙커에도 권한다 */ const at = W.squads.reduce((n, s) => n + (!s.side && INF.test(s.id) && W.ok(s).length ? pzN(s) + (s.c4 || 0) : 0), 0); if (at > W.armor.filter(veh).length) return r; const bad = o => { const x = o?.text || ''; if (!/판처|공격 드론/.test(x)) return false; const n = /표적\s*(\d+)/.exec(x)?.[1]; return n ? !W.view.enemies.some(e => e.n === +n && e.ar && !W.armor.some(a => a.bk && hyp(a.x - e.x, a.z - e.y) < 9)) : !/장갑차|전차|차량|방사포/.test(x); };
  const cut = L => { for (let i = L.length - 1; i >= 0; i--) if (bad(L[i])) L.splice(i, 1); }; for (const L of new Set([r, this.list])) if (Array.isArray(L)) cut(L); return r; }; }
const LN = { c441n: 'C4뿐이라 바짝 붙어야 합니다. 다른 분대에 맡기시겠습니까?' }, ln0 = G.line, hl0 = G.hasLine; G.hasLine = k => !!LN[k] || hl0(k); G.line = (k, ...a) => LN[k] || ln0(k, ...a); G.LN41N = Object.assign(G.LN41N || {}, LN);
})(window);
