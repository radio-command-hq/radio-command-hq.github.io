// 11.30 아군 차량: 로미오의 장갑 보강과 연막 후퇴, 전진기지 보급, K2 기관총 탄, 차량 정보 칸, 부대 이름표 자리. main.js 바로 앞에 온다
(function (G) {
const S = G.Sim.prototype, M = G.M, SP = G.Spec, V = SP.V, TX = G.TX, hyp = Math.hypot, { clamp } = M, near = (a, b) => hyp(a.x - b.x, a.z - b.z), rnd = (a, b) => a + Math.random() * (b - a), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), isV = s => !!s && !s.side && (s.id === 'ap' || s.id === 'kt');
// hit 장갑 보강 뒤 한 발의 피해(로켓, 드론 상부, 드론 측면), sl 연막탄 발사 횟수, back 물러나는 거리, hold 물러난 뒤 기다리는 초, need 보급에 걸리는 초, mg K2 한 대의 기관총 탄
const B = G.VEH30J = { hit: { rk: .5, top: 1 / 3, side: .25 }, sl: 2, low: .7, back: 34, v: 5, hold: 14, need: 22, mg: 1600, crew: .72 };
const T = TX.veh30j = {
  nm: { ap: 'K808 장갑차', kt: 'K2 전차' }, hp: '체력', sh: '포탄', mg: '기관총 탄', sl: '연막탄 발사', weak: '약한 쪽', no: '없음', wk: { ap: ['옆, 뒤, 위', '뒤, 위'], kt: '옆, 뒤, 위' },
  st: { dead: '파괴됨', fill: n => `보급 중 ${n}초`, back: '연막 치고 후퇴 중', mv: '이동 중', bad: '손상, 기동 가능', ok: '기동 가능', wait: '출동 대기' }, see: '보기',
  smoke: '피격. 연막을 치고 잠시 물러나겠습니다.', smokeM: '피격. 연막을 치고 부상자 후송을 계속하겠습니다.', again: '다시 임무를 이어가겠습니다.', walk: '병력은 태우지 않습니다. 보병은 걸어서 이동하고, 저희가 함께 가며 엄호하겠습니다.', no30: '저희는 병력을 태우지 않습니다. 기관총 엄호와 부상자 후송을 맡습니다.', no30x: '로미오는 병력을 태우지 않습니다',
  far: '전진기지까지 가지 못했습니다.', fill: { ap: '기관총 탄과 연막탄', kt: '포탄, 기관총 탄, 방호장치' }, full: '탄약이 이미 가득 차 있습니다.', sh0: ['1호차 포탄이 떨어졌습니다. 전진기지에서 보급해야 합니다.', '2호차 포탄이 떨어졌습니다. 전진기지에서 보급해야 합니다.'], mg0: ['1호차 기관총 탄이 떨어졌습니다. 전진기지에서 보급해야 합니다.', '2호차 기관총 탄이 떨어졌습니다. 전진기지에서 보급해야 합니다.']
};
// 무전으로 말하는 글. 화면 글과 녹음이 같은 문장을 쓴다
const LN = { v30smoke: T.smoke, v30smokem: T.smokeM, v30again: T.again, v30walk: T.walk, v30no: T.no30, v30far: T.far, v30full: T.full, v30sh0: T.sh0[0], v30sh1: T.sh0[1], v30mg0: T.mg0[0], v30mg1: T.mg0[1] }, ln0 = G.line, hl0 = G.hasLine; G.hasLine = k => !!LN[k] || hl0(k); G.line = (key, k, a) => LN[key] || ln0(key, k, a);
const fl0 = S.fail; S.fail = function (s, text, g) { const a = this.byId.ap; if (text === T.no30x && a?.hw && a.hw.st !== 'dead') return this.say(a, ['v30no'], 1); return fl0.call(this, s, text, g); };
// 탄이 이미 가득하면 "보급받고 오겠습니다"라고 답하지 않는다
const sy0 = S.say; S.say = function (s, L, ...a) { if (isV(s) && L?.[0] === 'resup' && !s.wait9) { s.sim30j = this; if (full(s)) { s.fl30j = this.t; L = ['v30full']; } } return sy0.call(this, s, L, ...a); };
// ---------- 로미오: 승무원의 솜씨는 정해 둔다. 숙련도는 차량의 능력으로만 나타난다 ----------
const hi0 = S.hvInit; S.hvInit = function (s) { hi0.call(this, s); if (s.hv !== 'ap') return; const k = B.crew; s.skill = k; s.men.forEach((m, i) => { m.role = ['차장', '사수', '조종수'][i] || m.role; m.rank = [4, 2, 1][i] ?? 1; m.aim = .8 * k + .12; m.nerve = .7 * k + .2; m.eye = .7 * k + .25; m.fit = .6 + k * .25; m.vet = true; }); s.hw.sl30j = M.isC ? 0 : (G.Co.lv19?.('ap') || 0) > 2 ? B.sl : 0; };
const hd = s => s.t19 > 1; // 장갑 보강
const gu0 = S.apGun; S.apGun = function (s, by, how) { const g = s.hw; if (g && g.st !== 'dead' && hd(s) && this.arFace({ x: g.x, z: g.z, dir: g.dir }, by.x, by.z) === 'side') { if (Math.random() < .4) this.fx.push({ k: 'ping', x: g.x, z: g.z, y: M.h(g.x, g.z) + 1.4 }); return; } return gu0.call(this, s, by, how); };
const ah0 = S.apHit; S.apHit = function (s, n, by, how) {
  const g = s.hw; if (!g || g.st === 'dead' || this.over) return; how = String(how); if (hd(s)) { if (/로켓/.test(how)) n = B.hit.rk; else if (/자폭 드론/.test(how)) n = /상부/.test(how) ? B.hit.top : B.hit.side; }
  if (g.hp - n < .005) n = g.hp + .01; /* 열 번에 나눠 맞아도 셈이 어긋나지 않게 */ ah0.call(this, s, n, by, how); if (g.st === 'dead') return; if (n > .2 && n <= .3) this.rec(s, '피해', `${how}에 맞음. 차체 손상`);
  g.hitT = this.t; if (s.t19 > 2 && g.sl30j > 0 && !g.bk30j && !M.isC && (n > .2 || g.hp < B.low)) this.apSmk30j(s, by);
};
// 정예: 연막을 치고 적을 바라본 채 뒤로 물러났다가, 받은 명령을 이어 간다
S.apSmk30j = function (s, by) {
  const g = s.hw, t = this.t, a = by?.x === undefined ? g.dir : Math.atan2(by.x - g.x, by.z - g.z); g.sl30j--; for (const k of [-.5, 0, .5]) { const x = clamp(g.x + Math.sin(a + k) * 13, 3, M.MW - 3), z = clamp(g.z + Math.cos(a + k) * 13, 3, M.MD - 3); M.smokes.push({ x, z, r: 7, end: t + 26 }); this.fx.push({ k: 'smoke', x, z, r: 7, sec: 26 }); }
  const md = s.step?.act === 'medevac'; this.rec(s, '자체 판단', md ? '연막을 치고 후송을 계속함' : '연막을 치고 물러남'); this.say(s, [md ? 'v30smokem' : 'v30smoke'], 2); if (md) return; /* 부상자를 두고 떠나지 않는다 */ g.bk30j = { a, t, d: 0, end: t + 12, to: g.to }; g.to = g.path = null;
};
const ad0 = S.apDrive; S.apDrive = function (s, g, dt) {
  ad0.call(this, s, g, dt); const q = g.bk30j; if (!q || g.st === 'dead' || this.over) return; const t = this.t; g.to = null; g.dir += clamp(wrap(q.a - g.dir), -1.2 * dt, 1.2 * dt);
  if (!q.w) { const d = B.v * dt * Math.max(0, Math.cos(wrap(q.a - g.dir))), x = g.x - Math.sin(g.dir) * d, z = g.z - Math.cos(g.dir) * d, X = g.x - Math.sin(g.dir) * 4.6, Z = g.z - Math.cos(g.dir) * 4.6, k = M.ci(X, Z), bad = X < 5 || Z < 5 || X > M.MW - 5 || Z > M.MD - 5 || !M.walk[k] || M.bld[k] >= 0 || M.wet[k] || M.trenchG[k] || Math.abs(M.h(X, Z) - M.h(g.x, g.z)) > 2.4 || this.men.some(m => m.state !== 'ride' && m.state !== 'off' && m.state !== 'dead' && hyp(m.x - X, m.z - Z) < 2.4) || this.armor.some(o => near(o, { x: X, z: Z }) < 5) || (this.tks || []).some(o => near(o, { x: X, z: Z }) < 5) || (this.trucks || []).some(o => near(o, { x: X, z: Z }) < 4);
    if (!bad) { g.x = x; g.z = z; q.d += d; g.v = 0; g.roll = (g.roll || 0) - d; for (const m of s.men) if (m.state === 'ride') { m.x = x; m.z = z; } } if (q.d > B.back || t > q.end || bad && t > q.t + 1.5) q.w = t; }
  else if (t - q.w > B.hold) { g.bk30j = null; g.path = null; if (s.step) s.step.t0 = t; if (s.step || s.steps.length) { this.rec(s, '자체 판단', '원래 명령을 이어 감'); this.say(s, ['v30again'], 1); } }
};
// ---------- 전진기지에서 탄약을 채운다 ----------
const full = s => s.id === 'ap' ? s.hw.am >= s.hw.am0 * .98 && !(s.t19 > 2 && s.hw.sl30j < B.sl) : !s.sim30j.tkOk().some(k => k.shells < V.kt.shells || mgOf(k) < B.mg * .98 || G.aps12?.low(k)), mgOf = k => k.mg30j ?? B.mg;
S.vFill30j = function (s, K) {
  const t = this.t, q = s.step, b = this.base0, hot = t - s.contactT < 6 && (s.avg || 0) > .2; if (!q.t1) { if (K.every(k => hyp(k.x - b[0], k.z - b[1]) < 20 || !k.to && hyp(k.x - b[0], k.z - b[1]) < 30)) { q.t1 = t; q.need = B.need; this.rec(s, '시작', `전진기지에서 보급 중. ${q.need}초`); } else if (t - q.t0 > 200) { s.step = null; this.rec(s, '실패', T.far); this.say(s, ['v30far'], 1); } return; }
  for (const k of K) { k.to = null; k.path = null; } if (t - q.t1 < q.need) return; if (s.id === 'ap') { s.hw.am = s.hw.am0; s.hw.dry = 0; if (s.t19 > 2) s.hw.sl30j = B.sl; } else for (const k of K) { k.shells = V.kt.shells; k.mg30j = B.mg; k.sh0j = k.mg0j = 0; G.aps12?.fill(k); }
  this.stats.sup = (this.stats.sup || 0) + 1; this.fx.push({ k: 'filled', s, tk: false }); this.rec(s, '완료', `전진기지 보급: ${G.josa(T.fill[s.id], '을', '를')} 처음 양까지 채움`); this.say(s, ['filled'], 1); s.step = null; if (s.hw) s.hw.path = null;
};
const ab0 = S.apBrain; S.apBrain = function (s) {
  const g = s.hw; if (g.bk30j && g.st !== 'dead') return; if (g.st !== 'dead' && !s.step && s.steps[0]?.act === 'resup') { s.step = s.steps.shift(); s.step.t0 = this.t; g.path = null; } const q = s.step; if (q?.act !== 'resup' || g.st === 'dead') return ab0.call(this, s);
  if (!q.t1 && !g.to && hyp(g.x - this.base0[0], g.z - this.base0[1]) > 12 && !(q.tr > 3)) { q.tr = (q.tr || 0) + 1; g.to = { x: this.base0[0], z: this.base0[1] }; g.near = 9; } this.vFill30j(s, [g]);
};
const kb0 = S.ktBrain; S.ktBrain = function (s) {
  if (!s.step && s.steps[0]?.act === 'resup') { s.step = s.steps.shift(); s.step.t0 = this.t; for (const k of this.tkOk()) { k.to = k.path = null; } } const q = s.step; if (q?.act !== 'resup') return kb0.call(this, s); const K = this.tkOk(), b = this.base0; if (!q.t1) K.forEach((k, i) => { if (!k.to && hyp(k.x - b[0], k.z - b[1]) > 16 && !(q['r' + i] > 3)) { q['r' + i] = (q['r' + i] || 0) + 1; const w = this.flatV(b[0] + (i ? 7 : 0), b[1] + (i ? 4 : 0)); k.to = { x: w[0], z: w[1] }; k.path = null; k.near = 9; } }); this.vFill30j(s, K);
};
const as0 = S.assign; S.assign = function (s, st, app, fc) {
  if (isV(s) && st?.length) {
    const g = s.hw, hard = st.some(q => !G.SOFT.has(q.act)); if (g?.bk30j && hard) { g.bk30j = null; g.path = null; } /* 새 명령이 오면 물러나던 것을 멈추고 바로 따른다 */
    const n = st.find(q => q.no30j); if (n) this.say(s, ['v30walk'], 1); if (s.wait9) return as0.call(this, s, st, app, fc);
    if (st.some(q => q.act === 'resup')) { s.sim30j = this; if (full(s)) { if (!(this.t - s.fl30j < 20)) this.say(s, ['v30full'], 1); st = st.filter(q => q.act !== 'resup'); return st.length ? as0.call(this, s, st, app, fc) : undefined; } const i = st.findIndex(q => q.act === 'resup'), a = st.slice(0, i), b = st.slice(i + 1); if (a.length) as0.call(this, s, a, app, fc); else if (!app) { s.steps = []; s.step = null; s.supp = null; if (g) g.to = g.path = null; for (const k of s.id === 'kt' ? this.tkOk() : []) { k.to = k.path = null; } } s.steps.push({ act: 'resup', x: this.base0[0], z: this.base0[1], name: '전진기지' }); this.rec(s, '적용', '탄약 보급, 전진기지로 이동'); if (b.length) as0.call(this, s, b, 1, fc); return; }
  }
  return as0.call(this, s, st, app, fc);
};
// K2: 포탄이나 기관총 탄이 떨어지면 한 번 알린다
const tt0 = S.tkTick; S.tkTick = function (dt) { tt0.call(this, dt); if (this.over) return; for (const k of this.tks) if (k.st === 'ok') { if (k.shells <= 0 && !k.sh0j) { k.sh0j = 1; this.say(k.s, ['v30sh' + k.i], 1); } if (mgOf(k) <= 0 && !k.mg0j) { k.mg0j = 1; this.say(k.s, ['v30mg' + k.i], 1); } } };
// ---------- 병력을 태우라는 명령: 로미오는 태우지 않는다. 갈 곳을 함께 말했으면 보병은 걸어서 간다 ----------
const U = '(?:[1-4]\\s*분대|수색조)', J = '(?:은|는|이|가|을|를|도|와|과|랑|하고)?', CARRY = '(?:태우|태워|싣|실어|수송|탑승|데리|데려)';
G.ride30j = (t, k, W) => {
  if (/부상|중상|환자|다친/.test(t)) return null; const of = x => ({ 1: 'p1', 2: 'p2', 3: 'p3', 4: 'p4' })[x.trim()[0]] || 'rc', no = [{ ids: [], steps: [], need: { w: G.UFULL.ap, why: T.no30x } }];
  const m = new RegExp(`${U}${J}[^.]*?${k}(?:에|로|에다)?\\s*(?:타|올라|${CARRY})`).exec(t) || new RegExp(`${k}[^.]*?(?:${U}|병력|분대|보병|병사|대원)${J}\\s*${CARRY}`).exec(t) || (M.op === 'port' ? null : new RegExp(`${k}[^.]*?(?:탑승|하차|내려(?!가|와|오)|내리)`).exec(t)); if (!m) return null;
  const ids = [...new Set((m[0].match(new RegExp(U, 'g')) || []).map(of))].filter(i => W?.byId?.[i] && W.ok(W.byId[i]).length); if (!ids.length) return no; const r = t.slice(m.index + m[0].length), P = s => G.placesOf(s, W).filter(p => !p.rel).pop(), p = P(r) || P(t); if (!p) return no;
  return [{ ids, steps: [{ act: 'move', place: p }], force: 0 }, { ids: ['ap'], steps: [{ act: 'follow', unit: ids[0], place: null, no30j: 1 }], force: 0 }];
};
const po0 = G.parseOrder; G.parseOrder = (text, W, last) => (W?.byId?.ap && G.ride30j(G.canon(text), '(?:기갑조|로미오)', W)) || po0(text, W, last);
// ---------- 차량 정보 칸 ----------
const pick = {}, list = (s, sim) => s.id === 'ap' ? [{ o: s.hw, n: T.nm.ap, hp: s.hw.st === 'dead' ? 0 : s.hw.hp, L: [[T.mg, s.hw.am, s.hw.am0], ...(s.t19 > 2 ? [[T.sl, s.hw.sl30j || 0, B.sl]] : [])], w: T.wk.ap[hd(s) ? 1 : 0] }] : sim.tks.length ? sim.tks.map(k => ({ o: k, n: `${T.nm.kt} ${k.nm}`, hp: k.st === 'ok' ? k.hp : 0, L: [[T.sh, k.shells, V.kt.shells], [T.mg, Math.max(0, mgOf(k)), B.mg], ...(G.aps12?.row(k) || [])], w: T.wk.kt })) : Array.from({ length: V.kt.n }, (_, i) => ({ o: null, n: `${T.nm.kt} ${i + 1}호차`, hp: 1, L: [[T.sh, V.kt.shells, V.kt.shells], [T.mg, B.mg, B.mg], ...(G.aps12?.row() || [])], w: T.wk.kt }));
const stat = (v, s, sim) => { const o = v.o, q = s.step; return !o ? T.st.wait : o.st === 'dead' ? T.st.dead : q?.act === 'resup' && q.t1 ? T.st.fill(Math.max(0, Math.ceil(q.need - sim.t + q.t1))) : o.bk30j ? T.st.back : v.hp < .5 ? T.st.bad : o.v > .5 ? T.st.mv : T.st.ok; };
const bar = (n, v, m, tx) => `<div class="vb"><span>${n}</span><i><s class="${v / m < .34 ? 'lo' : ''}" style="width:${clamp(v / m, 0, 1) * 100}%"></s></i><em>${tx}</em></div>`, pc = v => Math.max(v > 0 ? 1 : 0, Math.round(v * 100)) + '%';
const html = (s, sim) => {
  const A = list(s, sim), f = Math.min(pick[s.id] || 0, A.length - 1), v = A[f], dead = v.o?.st === 'dead'; return `<div class="v30j${dead ? ' x' : ''}"><img src="img/card/${s.id}.webp" alt="" draggable="false"><h4>${v.n}<em class="${dead || v.hp < .5 ? 'lo' : ''}">${stat(v, s, sim)}</em></h4>${bar(T.hp, v.hp, 1, pc(v.hp))}${dead ? '' : v.L.map(([n, a, m, x]) => bar(n, a, m, x || `${a}/${m}`)).join('') + `<p><span>${T.weak}</span><b>${v.w}</b></p>`}${v.o ? G.veh40u?.row(s, v.o) || '' : ''}</div>${A.map((o, i) => i === f ? '' : `<button data-v30j="${s.id}:${i}" class="v30k${o.o?.st === 'dead' ? ' x' : ''}"><b>${o.n}</b><em>${o.o?.st === 'dead' ? T.st.dead : `${T.hp} ${pc(o.hp)}, ${T.sh} ${o.L[0][1]}/${o.L[0][2]}`}</em></button>`).join('')}`;
};
G.veh30j = {
  is: isV, list, html, pips: (s, sim) => list(s, sim).map(v => `<s class="${v.o?.st === 'dead' ? 'x' : v.hp < .5 ? 'w' : ''}"></s>`).join(''),
  num: (s, sim) => { if (!isV(s)) return ''; const A = list(s, sim); return s.id === 'ap' ? pc(A[0].hp) : `${A.filter(v => v.o?.st !== 'dead').length}/${A.length}대`; },
  draw(box, s, sim) { const h = html(s, sim); if (box && box._h30j !== h) { const o = box.firstElementChild, im = o?.querySelector?.('img'); box._h30j = h; box.innerHTML = h; const n = box.querySelector('img'); if (im && im.getAttribute('src') === n.getAttribute('src')) n.replaceWith(im); } },
  tap(d, sim) { const [u, i] = d.split(':'); pick[u] = +i; return sim.tks[+i] || null; },
  // 차체의 어느 곳을 눌러도 고른다. 차체 상자의 여덟 모서리를 화면에 옮겨 그 안인지 본다
  hit(x, y, sim, proj) {
    let b = null, bd = 1e9; const C = []; const ap = sim.byId.ap; if (ap) C.push([ap, ap.hw, 0, 3.7, 1.4, 2.7]); sim.tks.forEach((k, i) => C.push([sim.byId.kt, k, i, 4, 1.9, 2.5]));
    for (const [s, o, i, l, w, h] of C) { const y0 = M.h(o.x, o.z), c = Math.cos(o.dir), n = Math.sin(o.dir), P = []; for (const a of [-l, l]) for (const q of [-w, w]) for (const e of [0, h]) { const p = proj(o.x + n * a + c * q, y0 + e, o.z + c * a - n * q); if (p) P.push(p); } if (P.length < 8) continue; const X = P.map(p => p[0]), Z = P.map(p => p[1]), pad = Math.max(3, 15 - (Math.max(...X) - Math.min(...X)) / 2), cx = (Math.min(...X) + Math.max(...X)) / 2, cy = (Math.min(...Z) + Math.max(...Z)) / 2; if (!inHull(P, x, y, pad)) continue; const d = hyp(x - cx, y - cy); if (d < bd) { bd = d; b = { s, i, o }; } }
    if (b) pick[b.s.id] = b.i; return b;
  }
};
const inHull = (P, x, y, pad) => { const A = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = L => { const H = []; for (const p of L) { while (H.length > 1 && cr(H[H.length - 2], H[H.length - 1], p) <= 0) H.pop(); H.push(p); } H.pop(); return H; }, H = [...half(A), ...half(A.reverse())]; return H.every((a, i) => { const b = H[(i + 1) % H.length], l = hyp(b[0] - a[0], b[1] - a[1]) || 1; return cr(a, b, [x, y]) / l > -pad; }); };
{ const e = document.createElement('style'); e.textContent = `
.v30j{padding:8px 11px 9px;border-bottom:1px solid rgba(226,214,178,.14);font-size:13px}.v30j img{display:block;width:100%;height:84px;object-fit:cover;border-radius:2px;margin:0 0 7px}.v30j.x img,.v30k.x{filter:grayscale(1);opacity:.6}
.v30j h4{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin:0 0 6px;font-size:15px;white-space:nowrap}#squads .v30j h4 em{font-style:normal;font-size:12.5px;font-weight:600;color:#a9cf86;white-space:nowrap}#squads .v30j h4 em.lo{color:#ff9a84}
.v30j .vb{display:grid;grid-template-columns:74px 1fr 68px;align-items:center;gap:7px;margin:4px 0}.v30j .vb span,.v30j p span{color:var(--dim)}#squads .v30j .vb i{grid-column:2;grid-row:1;height:7px;margin:0;background:rgba(255,255,255,.14)}#squads .v30j .vb i s{display:block;height:7px;background:#b9ad84}#squads .v30j .vb i s.lo{background:#e0664a}#squads .v30j .vb em{grid-column:3!important;font-style:normal;text-align:right;color:var(--ink);font-variant-numeric:tabular-nums;white-space:nowrap;overflow:visible}
.v30j p{display:grid;grid-template-columns:74px 1fr;gap:7px;margin:5px 0 0}.v30j p b{font-weight:600}
#squads .ros>button.v30k{display:flex;justify-content:space-between;gap:8px}#squads .ros>button.v30k em{max-width:none;color:var(--dim)}#labels .sq.kt{display:block}#labels .sq.kt b{display:inline}`; document.head.append(e); }
// ---------- 부대 이름표: 병사가 가장 많이 모인 곳 위에 붙인다 ----------
const R = 11; G.lab30j = (s, sim, l) => {
  const t = performance.now(), o = s.lb30j ||= { t: -1e9 }; if (t - o.t > 300 || !o.L?.some(m => l.includes(m))) { let b = null, n = -1; for (const a of l) { const L = l.filter(m => near(m, a) < R), k = L.length + (o.a === a ? .6 : 0) + (o.L?.includes(a) ? .5 : 0); if (k > n) { n = k; b = [a, L]; } } o.t = t; o.a = b[0]; o.L = b[1]; }
  const L = o.L.filter(m => l.includes(m)), x = L.reduce((a, m) => a + m.x, 0) / L.length, z = L.reduce((a, m) => a + m.z, 0) / L.length, k = o.x === undefined || hyp(o.x - x, o.z - z) > 30 ? 1 : Math.min(1, (t - o.f) / 250); o.f = t; o.x += (x - o.x) * k || 0; o.z += (z - o.z) * k || 0; if (k === 1 || Number.isNaN(o.x)) { o.x = x; o.z = z; } return { x: o.x, z: o.z, l: L };
};
// 겹치면 위아래와 옆의 빈자리 가운데 가장 가까운 곳으로 비킨다
const SH = []; for (const dx of [0, -.56, .56, -1.06, 1.06]) for (const dy of [0, -26, 28, -52, 54, -78, -104]) SH.push([dx, dy]);
G.at30j = (x, y, w, h, bx, uz, Q) => { let b = null, bs = 1e9; for (const [a, d] of SH) { const X = x + a * w, Y = y + d * uz; if (X - w / 2 < Q[0] + 6 && Y - h < Q[1] && a < 0) continue; const ov = bx.reduce((s, q) => s + Math.max(0, (q[2] + w) / 2 - Math.abs(q[0] - X)) * Math.max(0, (q[3] + h) / 2 - Math.abs(q[1] - Y + h / 2)), 0), v = hyp(a * w, d * uz * 1.15) + (ov > 0 ? 400 + ov : 0); if (v < bs) { bs = v; b = [X, Y, a]; } } return b; };
})(window);
