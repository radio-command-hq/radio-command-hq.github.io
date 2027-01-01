// 11.17 작전 흐름과 전투 규칙 (ear1117.js 다음, main.js 앞에서 불러온다)
(function (G) {
const M = G.M, OP = M.op, S = G.Sim.prototype, X = G.TX.x17, hyp = Math.hypot, near = (a, b) => hyp(a.x - b.x, a.z - b.z);
// ---------- 아군이 가까울 때: 어느 분대가 몇 미터에 있는지 무전으로도 말한다 ----------
const say0 = S.say; S.say = function (s, parts, ...a) { const L = this.near17; if (L && s?.id === 'mt' && parts.includes('mclose')) { this.near17 = null; const o = L.filter(o => o.n).sort((a, b) => a.d - b.d)[0]; if (o) parts = [['name', o.s.name], ['x7m', Math.max(5, Math.min(30, Math.round(o.d / 5) * 5))], ...parts]; } return say0.call(this, s, parts, ...a); };
// ---------- 저격총 사거리: K14는 140m, 시에라를 강화할 때마다 늘어 170m까지. 대물저격총은 170m ----------
const gu0 = S.gearUp; S.gearUp = function (...a) { const r = gu0.apply(this, a), lv = M.isC ? 0 : G.Co?.lv?.('rc') || 0; if (lv) for (const m of this.byId.rc?.men || []) if (m.w?.g === 'sr' && !m.w.am) m.w = { ...m.w, rg: 140 + lv * 7.5 }; return r; };
// 방금 내린 명령의 목적지를 화면에 잠깐 표시한다
{ const l0 = G.msLab; G.msLab = (label, rig, sim) => { l0?.(label, rig, sim); if (sim.over) return; for (const s of sim.squads) { const q = s.step; if (s.side || !q || q.sub || sim.mark8?.end > sim.t && sim.mark8.name === q.name || q.x === undefined || !q.name || !['move', 'attack', 'clear', 'defend', 'recon'].includes(q.act) || !sim.ok(s).length) continue; if (s.dq9 !== q) { s.dq9 = q; s.dq9T = sim.t; } if (sim.t - s.dq9T > 12) continue; const c = sim.mid(s); if (Math.hypot(c.x - q.x, c.z - q.z) < 9) continue; label('sq tk', `<b>${s.name} 목적지</b><small>${q.name}</small>`, q.x, G.M.h(q.x, q.z) + 1.5 + rig.d * .008, q.z); } }; }
// "교회 남쪽에 도착": 방향이나 거리를 붙여 보낸 부대는 실제로 닿은 곳을 알린다
{ const a0 = S.assign; S.assign = function (s, st, app, force) { const p = !s.side && st[0]?.act === 'move' && st[0].place; if (!s.side && !app && !st.every(q => G.SOFT.has(q.act))) s.at17 = p && p.name && (p.nm8 || p.dx !== undefined || p.mod) ? { n: p.name, t: this.t } : null; const r = a0.call(this, s, st, app, force); if (s.at17) { const q = s.steps[0] || s.step; if (q) { s.at17.x = q.x; s.at17.z = q.z; } } return r; };
  const c0 = S.command; S.command = function () { c0.call(this); if (this.over) return; for (const s of this.squads) { const q = s.at17; if (!q || q.x === undefined || s.step || s.steps.length || this.t - q.t < 3) continue; s.at17 = null; const c = this.mid(s); if (s.id !== 'mt' && Math.hypot(c.x - q.x, c.z - q.z) < 16) this.info(s, `${q.n}에 도착했습니다.`); } }; }
// ---------- 작전 흐름: 점령을 마치면 60초 재정비, 그 뒤 역습. 읍내, 샛말, 221고지는 한 번, 솔재는 두 번 ----------
const H = X.hq, HOLD = 60, FL = G.FL17 = { len: 60, n: OP === 'junc' ? 2 : 1, aim: .5 }, FLOW = !M.isC && !G.SO9 && ['town', 'field', 'mount', 'junc'].includes(OP);
if (FLOW) {
  const gu = S.gearUp; S.gearUp = function (...a) { this.fl17 = { ph: 'cap', w: 0 }; return gu.apply(this, a); };
  // 남은 적은 물러났다가 역습 때 다시 온다
  const pull = (sim, first) => { const O = sim.T.objective; sim.ca = undefined; for (const s of sim.squads) { if (!s.side || s.x16 || !sim.ok(s).length) continue; const c = sim.mid(s), d = hyp(c.x - O.x, c.z - O.y) || 1; s.caT = 0; if (d > 150) continue; const k = Math.max(0, 125 - d) / d, w = M.nearWalk(M.clamp(c.x + (c.x - O.x) * k, 8, M.MW - 8), M.clamp(c.z + (c.z - O.y) * k, 8, M.MD - 8)); s.loop = false; s.gar = null; s.steps = [{ act: 'move', x: w[0], z: w[1], fast: 1 }, { act: 'defend', x: w[0], z: w[1], r: 10 }]; s.step = null; s.path = null; for (const m of s.men) { m.hold = 0; m.lock = null; if (first) m.aim *= FL.aim; } } };
  const rest = (sim, q, line, first) => { q.ph = 'rest'; q.t = sim.t; q.ten = 0; pull(sim, first); sim.hq(line); sim.rec(null, '상황', '재정비 60초'); };
  S.flow17 = function (beat, f, e, AR) {
    const q = this.fl17, t = this.t; if (q.ph === 'cap') { if (this.holdT >= HOLD) rest(this, q, H.rest, 1); return false; } this.holdT = HOLD;
    if (q.ph === 'rest') { const left = FL.len - (t - q.t); if (left <= 11 && !q.ten) { q.ten = 1; this.hq(H.ten); } if (left > 0) return false; q.ph = 'ctr'; q.w++; q.t = t; q.lost = q.out = 0; if (q.w > 1) this.rf2 = q.w - 1; this.caS = 0; this.reinforce(); this.ca = t - 1; if (FL.n > 1 && q.w === FL.n) this.hq(H.last); return false; }
    // 빼앗기면 다시 들어가 10초를 버텨야 되찾는다
    if (!f && e) { if (++q.out > 5 && !q.lost) { q.lost = 1; q.bk = 0; this.hq(H.lost); } } else q.out = 0; if (q.lost) { q.bk = f >= 2 && !e ? (q.bk || 0) + 1 : 0; if (q.bk < 10) return false; q.lost = 0; this.hq(H.back); }
    if (t - q.t < 15 || !beat || e || AR || !f) return false; if (q.w < FL.n) { rest(this, q, H.rest2); return false; } return true;
  };
}
// ---------- 이겼는데 추가 목표가 남았을 때: 끝낼지 계속할지 고른다. 계속해도 승리는 그대로다 ----------
const EN = [4, 6, 8], end0 = S.end; S.end = function (win, text, abort) {
  const w = this.won17, g = this.op16; if (w) { if (w.fin) return end0.call(this, win, text, abort); return this.fin17(); }
  if (!win || abort || M.isC || G.SO9 || this.over || g?.st !== 'on' || window.auto17 || M.op === 'city' && this.ms?.ph === 1 /* 시청을 차지한 뒤 역습까지 막아야 본 임무가 끝난다. 여기서 물으면 역습이 시작되지 않는다 */) return end0.call(this, win, text, abort);
  this.won17 = { t: this.t, text, ph: 'ask', lose: G.HQ.lose }; this.zone = null; for (const s of this.squads) if (s.side && !s.x16) s.x17 = 1; this.hq(H.ask); this.rec(null, '상황', '본 임무 완수. 추가 목표를 계속할지 묻는 중');
};
S.fin17 = function () { const w = this.won17; if (!w || w.fin || this.over) return; w.fin = 1; this.end(true, w.text); };
S.go17 = function () { const w = this.won17; if (w?.ph !== 'ask') return; w.ph = 'go'; w.t1 = this.t; this.hq(H.go); };
S.hold17 = function () {
  const w = this.won17, g = this.op16, t = this.t; this.nin = [0, 0]; this.stale(); if (this.over) return; const F = this.men.filter(m => !m.side && m.state === 'ok' && !m.pl && m.s.id !== 'mt' && !m.s.hv); if (F.length <= 4) return this.fin17();
  if (g.st === 'done') { w.dn ||= t; if (t - w.dn > 9) this.fin17(); return; }
  // 증원은 딱 한 번. 추가 목표 뒤쪽 보이지 않는 곳에서 온다
  if (w.ph === 'go' && !w.rf && t - w.t1 > 35) { w.rf = 1; const Q = { x: M.OP.hq[0], z: M.OP.hq[1] }, n = EN[{ easy: 0, normal: 1, hard: 2 }[this.diff] ?? 1]; let b = null, bs = -1e9; for (let i = 0; i < 160; i++) { const a = Math.random() * 6.283, r = 75 + Math.random() * 60, x = g.x + Math.sin(a) * r, z = g.z + Math.cos(a) * r; if (x < 8 || z < 8 || x > M.MW - 8 || z > M.MD - 8) continue; const p = M.nearWalk(x, z), o = { x: p[0], z: p[1] }, d = Math.min(...F.map(m => near(m, o))); if (d < 60 || near(o, Q) < 70 || M.wet?.[M.ci(...p)] || !M.path(p[0], p[1], g.p.x, g.p.z, false)) continue; const v = -Math.abs(r - 95) * .3 + near(o, Q) * .15 - (F.some(m => M.los(m.x, M.h(m.x, m.z) + 1.6, m.z, o.x, M.h(o.x, o.z) + 1.5, o.z) >= 0) ? 40 : 0); if (v > bs) { bs = v; b = p; } }
    if (b) { const s = this.add('rw', 1, .5 + (this.eK || 0), n, b[0], b[1]); s.sent = true; s.caT = t; for (const m of s.men) { const p = M.nearWalk(m.x, m.z); m.x = p[0]; m.z = p[1]; m.i = this.men.indexOf(m); } s.steps = [{ act: 'attack', x: g.p.x, z: g.p.z, fast: 1 }, { act: 'defend', x: g.p.x, z: g.p.z, r: 12 }]; (this.rip17 ||= []).push({ x: b[0], z: b[1], t: performance.now() }); this.hq(H.rein); } }
};
const rf9 = S.reinforce; S.reinforce = function () { if (!this.won17) return rf9.call(this); };
const hq9 = S.hq; S.hq = function (L, w) { const O = G.TX.x16?.hq; return hq9.call(this, this.won17 && !this.over && O && [O.doc, O.boom, O.kill].includes(L) ? H.done : L, w); };
// 말이나 글로도 고른다
const FIN = /작전\s*(?:을\s*|은\s*)?(?:종료|끝|마치|마쳐|마무리)|^\s*(?:종료|끝내|그만)/, MORE = /추가\s*(?:목표|임무|목푯)?.*(?:계속|수행|진행|하겠|한다|하자|해|가자)|^\s*계속|추가\s*(?:목표|임무)\s*$/;
const sd9 = S.send; S.send = function (text, via, H9) { const w = this.won17; if (w && !this.over) { const x = String(text); if (FIN.test(x) && !/않|말고|지\s*마/.test(x)) { this.log('CO', '중대장', text); this.ordT = this.t; this.fin17(); return true; } if (w.ph === 'ask') { if (MORE.test(x) && !/않|안\s*한|거절|포기/.test(x)) { this.log('CO', '중대장', text); this.ordT = this.t; this.go17(); return true; } if (/않|안\s*한|거절|포기/.test(x) && /추가/.test(x)) { this.log('CO', '중대장', text); this.fin17(); return true; } if (/문서|폭파|관측|지휘소|통신|탄약|암호|통제소/.test(x)) this.go17(); } } return sd9.call(this, text, via, H9); };
{ const w0 = G.words; if (w0) G.words = (r, sim) => { const x = r?.free?.trim(); if (sim?.won17 && !sim.over && x) { const y = x.replace(/(?:작정|잔전|적전|작 전)\s*/g, '작전 ').replace(/(?:종\s?뇨|종\s?요|존료|종류|정류)/g, '종료').replace(/추\s?가\s?(?:목포|목표|못표|목 표)/g, '추가 목표'); if (FIN.test(y) || sim.won17.ph === 'ask' && MORE.test(y)) return { text: FIN.test(y) ? '작전 종료' : '추가 목표 계속', fz: 0, ok: true, none: false, off: 0, K: [{ c: 'A', id: '' }] }; } return w0(r, sim); };
  const l0 = G.lexicon, k0 = G.lexKey, W = (id, ...say) => ({ cls: 'A', id, say: [id, ...say].map(s => s.replace(/\s/g, '')) }), A = [W('작전 종료', '작전종료해', '작전끝내', '작전종료하라'), W('추가 목표 계속', '추가목표계속해', '추가임무계속', '추가목표계속하겠다')]; if (k0) G.lexKey = sim => k0(sim) + (sim?.won17 ? '|w17' : ''); if (l0) G.lexicon = sim => { const Q = l0(sim); return sim?.won17 ? { ...Q, words: [...A, ...Q.words] } : Q; }; }
// ---------- 화면 위 띠 ----------
let box; G.hud17 = (sim, $, set, dome) => {
  const w = sim.won17, C = $('cap'), T = X.fl, V = X.won, show = (cls, a, b, k) => { C.classList.toggle('hide', !!sim.over); set(C, 'className', (sim.over ? 'hide ' : '') + cls + ' so'); set($('capt'), 'textContent', a); set($('caps'), 'textContent', b); set($('capn'), 'textContent', ''); $('capb').style.width = Math.max(0, Math.min(100, k * 100)) + '%'; dome.material.uniforms.p.value = Math.max(0, Math.min(1, k)); dome.material.uniforms.m.value = cls === 'go' ? 1 : 2; return true; };
  if (w && !box) { box = document.createElement('div'); box.id = 'won17'; for (const [k, t] of [['go17', V.more], ['fin17', V.end]]) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.dataset.k = k; b.onclick = e => { e.stopPropagation(); b.blur(); sim.log('CO', '중대장', t); sim[k](); }; box.append(b); } C.after(box); }
  if (box) { set(box, 'className', !w || sim.over ? 'hide' : w.ph); }
  if (w) return show('go', V.h, w.ph === 'ask' ? V.ask : V.go(sim.op16.n), 1);
  const q = sim.fl17; if (!q || q.ph === 'cap' || sim.over) return false; if (q.ph === 'rest') { const n = Math.max(0, Math.ceil(FL.len - (sim.t - q.t))); return show('go', `${T.rest}, ${T.ctr(q.w + 1, FL.n)}`, T.restS(n), 1 - n / FL.len); }
  if (q.lost) return show('no', T.lost, q.bk ? T.back(10 - q.bk) : T.lostS, (q.bk || 0) / 10); return show(sim.nin?.[0] ? 'go' : 'few', T.ctr(q.w, FL.n), sim.nin?.[0] ? T.left(sim.rfL || 0) : T.empty, 1);
};
// ---------- 화면 가운데 큰 안내 ----------
{ let B, T; G.big17 = (a, b, sec = 6) => { if (!B) { B = document.createElement('div'); B.id = 'big17'; B.setAttribute('role', 'alert'); B.innerHTML = '<b></b><span></span>'; document.body.append(B); } B.children[0].textContent = a; B.children[1].textContent = b; B.classList.add('on'); clearTimeout(T); T = setTimeout(() => B.classList.remove('on'), sec * 1000); }; }
// ---------- 갈매포: 처음에는 적이 없다. 추가 목표의 관측조는 대대가 알릴 때 들어온다 ----------
if (OP === 'port' && !G.SO9) {
  const g0 = S.gearUp; S.gearUp = function (...a) { const r = g0.apply(this, a); this.squads = this.squads.filter(s => { if (!s.side || s.x16) return true; delete this.byId[s.id]; return false; }); this.men = this.men.filter(m => !m.side || m.s.x16); this.men.forEach((m, i) => { m.i = i; }); this.res = this.res2 = null; if (this.atgm) this.atgm = []; if (this.ms) this.ms.cars = this.armor.filter(o => !o.dummy); this.armor = this.armor.filter(o => o.dummy); for (const m of this.op16?.s.men || []) m.state = 'ride'; return r; };
  const c0 = S.command; S.command = function () { c0.call(this); const g = this.op16; if (g && g.st !== 'hid' && !g.in17) { g.in17 = 1; for (const m of g.s.men) if (m.state === 'ride') m.state = 'ok'; } };
  // 탑승 지점: 땅의 고리, 화면 이름표, 지도 표시
  const SP = M.N9.SP, W = M.nearWalk(...SP.gang), on = sim => sim.ms?.cm && !sim.over, l0 = G.msLab, m0 = G.msMap, d0 = G.clayDraw; let ring;
  G.msLab = (label, rig, sim) => { l0?.(label, rig, sim); if (on(sim)) label('sq tk', `<b>${X.port.gate}</b><small>${X.port.gateS}</small>`, W[0], M.h(...W) + 2.4 + rig.d * .012, W[1]); }; G.msMap = (sim, box) => { m0?.(sim, box); if (on(sim)) box(W[0], W[1], '#4aa8ff', 0, X.port.gate); };
  G.clayDraw = (sim, scene) => { d0?.(sim, scene); if (!on(sim)) { if (ring) ring.visible = false; return; } if (!ring) { const T = G.THREE; ring = new T.Mesh(new T.RingGeometry(2.6, 3.2, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x4aa8ff, transparent: true, opacity: .85, depthWrite: false })); ring.position.set(W[0], M.h(...W) + .12, W[1]); ring.renderOrder = 3; scene.add(ring); } ring.visible = true; const k = 1 + .12 * Math.sin(performance.now() * .004); ring.scale.set(k, 1, k); };
}
})(window);
