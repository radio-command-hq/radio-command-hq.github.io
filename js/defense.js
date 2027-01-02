// 방어 작전(강변 다리 방어)의 공세와 재정비, 크레모아, 대기갑 무기가 떨어졌을 때의 행정보급관 무전
(function (G) {
const S = G.Sim.prototype, M = G.M, hyp = Math.hypot, { clamp } = M, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), near = (a, b) => hyp(a.x - b.x, a.z - b.z), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), P4 = s => !s.side && /^p/.test(s.id);
// ---------- 크레모아 ----------
let REACH = 24; const HALF = .6, BACK = 4.5; G.CLAY19 = k => { REACH = 24 * k; }; // 장비 강화로 살상 범위가 넓어진다
const inArc = (c, m, r, h) => { const d = hyp(m.x - c.x, m.z - c.z); return d < r && (d < 1.5 || Math.abs(wrap(Math.atan2(m.x - c.x, m.z - c.z) - c.dir)) < h) ? d : -1; };
const killP = (c, e, d) => { const L = M.los(c.x, M.h(c.x, c.z) + .5, c.z, e.x, M.h(e.x, e.z) + (e.up || 0) + [1.1, .8, .35][e.st], e.z); return L < 0 || L > 1.6 ? 0 : (d < REACH * .375 ? .95 : d < REACH * .667 ? .78 : .5) * [1, .85, .55][e.st] * (1 - M.coverAt(e.x, e.z, c.x, c.z) * .5); };
const settled = (sim, s) => { const l = sim.ok(s); return l.length > 1 && (!s.step || s.step.act === 'defend') && !s.steps.length && l.filter(m => m.goal).length <= 1 && sim.t - s.contactT > 6; };
const gear0 = S.gearUp; S.gearUp = function () { gear0.call(this); this.clays = []; for (const s of this.squads) if (P4(s)) s.cl = s.cl0 = G.Co.clay(s.id, !!M.isC); if (M.isR) { this.k9T = 120; this.df = { ph: 'take', w: 0, loseT: 0, heldT: 0, held: 0, restT: 0, wT: 0 }; } };
// 적이 올 쪽: 알고 있는 적, 방어전이면 다리의 아군 쪽 끝, 없으면 전장의 앞쪽
S.clayDir = function (s) {
  const c = this.mid(s), e = this.view.enemies.filter(e => !e.gone && hyp(e.x - c.x, e.y - c.z) < 120).sort((a, b) => hyp(a.x - c.x, a.y - c.z) - hyp(b.x - c.x, b.y - c.z))[0]; if (e) return Math.atan2(e.x - c.x, e.y - c.z);
  if (this.df) { const O = this.T.objective, d = hyp(O.x + 16 - c.x, O.y + 3 - c.z); return hyp(O.x - c.x, O.y - c.z) > 24 && d < 75 ? M.hdg + clamp(wrap(Math.atan2(O.x + 16 - c.x, O.y + 3 - c.z) - M.hdg), -.75, .75) : M.hdg; } return s.thr ? Math.atan2(s.thr.x - c.x, s.thr.z - c.z) : M.hdg;
};
// 다리 가까이에 배치한 분대는 다리에서 내려오는 길목을 겨눈다
const EXIT = M.isR && M.bridge ? (b => { const u = [Math.cos(b.r), -Math.sin(b.r)]; return { x: b.x + u[0] * b.l, z: b.z + u[1] * b.l, u }; })(M.bridge) : null;
S.clayExit = function (s, n, c) {
  const O = this.T.objective, u = EXIT.u, sd = (c.x - EXIT.x) * -u[1] + (c.z - EXIT.z) * u[0] < 0 ? -1 : 1, L = []; for (const [a, k] of [[5, 6], [1, 9], [9, 7], [4, 11], [12, 5], [8, 11]]) { const x = EXIT.x + u[0] * a - u[1] * k * sd, z = EXIT.z + u[1] * a + u[0] * k * sd, i = M.ci(x, z); if (L.length >= n) break; if (!M.walk[i] || M.wet[i] || M.bld[i] >= 0 || M.trenchG[i] || this.clays.concat(L).some(q => hyp(q.x - x, q.z - z) < 4)) continue; L.push({ x, z, dir: Math.atan2(O.x + u[0] * 8 - x, O.y + u[1] * 8 - z) }); } return L;
};
S.claySpots = function (s, n) {
  if (EXIT && this.df) { const c = this.mid(s), D = hyp(c.x - EXIT.x, c.z - EXIT.z); if (D < 42 && hyp(c.x - this.T.objective.x, c.z - this.T.objective.y) > 24) { const L = this.clayExit(s, n, c); if (L.length) return L; } }
  const c = this.mid(s), a = this.clayDir(s), F = this.men.filter(m => !m.side && m.state === 'ok'), L = []; for (let i = 0; i < n; i++) { let b = null, bs = -1e9; for (const r of [9, 11, 13, 7]) for (const k of n > 1 ? [[-7, -9, -5], [7, 9, 5], [0, 2, -2], [14, -14, 16, -16]][i] || [0] : [0, 5, -5]) { const x = c.x + Math.sin(a) * r + Math.cos(a) * k, z = c.z + Math.cos(a) * r - Math.sin(a) * k, i9 = M.ci(x, z); if (x < 6 || z < 6 || x > (M.MW - 6) || z > (M.MD - 6) || !M.walk[i9] || M.wet[i9] || M.bld[i9] >= 0 || M.trenchG[i9]) continue; const q = { x, z, dir: a }; let v = -Math.abs(r - 10) * .3; for (const f of F) if (inArc(q, f, REACH, HALF + .1) >= 0) v -= 3; for (const d of [8, 15, 22]) { const X = x + Math.sin(a) * d, Z = z + Math.cos(a) * d; if (M.los(x, M.h(x, z) + .5, z, X, M.h(X, Z) + 1, Z) >= 0) v += 1; } if (v > bs) { bs = v; b = q; } } if (b) L.push(b); } return L;
};
S.clayLay = function (s) {
  const l = this.ok(s).filter(m => !m.task && !m.panic && !m.lead && !m.mg && m.state === 'ok'), n = Math.min(s.cl || 0, 4), Q = n ? this.claySpots(s, n) : []; if (!Q.length || !l.length) return 0; let k = 0; for (const q of Q) { const m = l.filter(m => !m.task).sort((a, b) => near(a, q) - near(b, q))[0]; if (!m) break; m.task = { k: 'clay', v: m, q, st: 0, t: this.t }; m.hold = 0; k++; } return k;
};
// 병사가 걸어가 땅에 꽂고 돌아온다
S.clayPut = function (m) {
  const k = m.task, q = k.q, t = this.t, s = m.s, stop = () => { m.task = m.anim = null; }; m.tgt = null; if (t - s.contactT < 2.5 && !k.hot || t - k.t > 40 || !(s.cl > 0)) { stop(); return; }
  if (!k.st) { m.st = 0; m.act = '크레모아 설치하러 가는 중'; if (near(m, q) > 1.4) { if (!m.goal) { if ((k.tr = (k.tr || 0) + 1) > 10) { stop(); return; } this.go(m, q.x - Math.sin(q.dir) * .7, q.z - Math.cos(q.dir) * .7, 2, m.act); } return; } m.goal = m.path = null; k.st = 1; k.t1 = t; return; }
  m.st = 1; m.anim = 'loot'; m.animT = t; m.face = q.dir; m.act = '크레모아 설치 중'; if (t - k.t1 < 4) return; s.cl--; this.clays.push({ ...q, s, t }); stop(); this.note(m, '크레모아를 설치했다'); if (s.ax !== undefined) this.go(m, s.ax, s.az, 2, '제자리로'); const w = this.clays.filter(c => c.s === s && !c.x9).length; if (!s.cl || w > 1 && !s.men.some(o => o.task?.k === 'clay')) { s.clW = 0; this.rec(s, '완료', `크레모아 ${w}개 설치`); this.say(s, ['clayset'], 1, 'clayset', 25); }
};
// 폭발: 앞쪽 부채꼴로 쇠구슬이 퍼진다
S.clayBoom = function (c, by, how) {
  if (c.x9) return 0; c.x9 = 1; this.clays = this.clays.filter(q => q !== c); let n = 0; const E = this.men.filter(e => (e.state === 'ok' || e.state === 'down') && e !== by).map(e => [e, inArc(c, e, REACH + 4, HALF + .1)]).filter(q => q[1] >= 0); this.fx.push({ k: 'boom', x: c.x, z: c.z, s: 1, by }); if (this.stats) this.stats.clay = (this.stats.clay || 0) + 1;
  this.bw = '크레모아'; for (const [e, d] of E) { e.sup = Math.min(1, e.sup + .7); e.shock = this.t + 2; if (Math.random() < killP(c, e, d) * (d > REACH ? .3 : 1)) { const w = e.state === 'ok'; this.hurt(e, by, true); if (w && e.state !== 'ok' && e.side) n++; } } this.bw = ''; this.rec(c.s, '결과', `크레모아 격발 (${how}), ${n}명 쓰러뜨림`); return n;
};
const friendIn = (sim, c) => sim.men.some(m => !m.side && (m.state === 'ok' || m.state === 'down') && (inArc(c, m, REACH + 4, HALF + .15) >= 0 || hyp(m.x - c.x, m.z - c.z) < BACK));
const oper = (sim, c) => (c.a40t ? sim.men.filter(m => m.state === 'ok' && P4(m.s)) : sim.ok(c.s)).filter(m => !m.panic && hyp(m.x - c.x, m.z - c.z) < 50).sort((a, b) => near(a, c) - near(b, c))[0];
S.clayOk = function (s) { return this.clays.some(c => c.s === s && !friendIn(this, c) && oper(this, c)); };
S.clayTick = function () {
  const t = this.t; if (this.over) return;
  for (const c of this.clays.slice()) {
    if (t < (c.s.clT || 0)) continue; const E = this.men.filter(e => e.side && e.state === 'ok').map(e => [e, inArc(c, e, REACH, HALF)]).filter(q => q[1] >= 0); if (!E.length || !E.some(q => q[0].seen || q[1] < 12)) continue;
    // 지금 터뜨리면 쓰러질 만한 수를 어림한다. 적이 코앞까지 오면 적은 수라도 터뜨린다
    const v = E.reduce((a, [e, d]) => a + killP(c, e, d), 0), close = E.some(q => q[1] < (c.a40t ? 12 : 6)), more = E.length < 3 && this.men.some(e => e.side && e.state === 'ok' && e.goal && !E.some(q => q[0] === e) && hyp(e.x - c.x, e.z - c.z) < REACH + 14); if (!(v >= 1.6 || v >= 1.15 && !more || close && v > .5)) continue; if (friendIn(this, c)) continue; const by = oper(this, c); if (!by) continue;
    c.s.clT = t + 1.6; this.shout(by, '크레모아!', 1); this.clayBoom(c, by, '분대 판단'); this.say(c.s, ['clayfire'], 1, 'clayfire', 8);
  }
  for (const s of this.squads) {
    if (!P4(s) || !s.cl0) continue; const d = this.df, dep = d && d.ph === 'rest', c = this.mid(s);
    // 배치와 재정비 때는 자리를 옮기면 거두어 새 자리에 다시 설치한다
    if (dep) { const far = this.clays.filter(q => q.s === s && hyp(q.x - c.x, q.z - c.z) > 46); if (far.length && settled(this, s)) { this.clays = this.clays.filter(q => !far.includes(q)); s.cl += far.length; } /* 12.1 새 자리에 설치하는 것은 mine40t.js */ }
    if (s.clW && s.cl > 0 && !s.men.some(m => m.task?.k === 'clay') && settled(this, s)) { s.clS = (s.clS || 0) + 1; if (s.clS > 6) { s.clS = 0; if (!this.clayLay(s) && (s.clN = (s.clN || 0) + 1) > 3) { s.clN = 0; s.clW = 0; if (!dep) this.fail(s, G.TX.clay.far); } } } else s.clS = 0;
  }
};
const AT = /크레모아|클레이모어|크레모어|크래모아/, FIRE = /터뜨|터트|터쳐|격발|폭파|눌러|발사|쏴|사용해|써\s*$/;
const base = G.parseOrder; G.parseOrder = (text, W, last) => {
  const t = G.canon(text); if (!AT.test(t)) return base(text, W, last); const all = W.squads.filter(s => P4(s) && W.ok(s).length), I = all.filter(s => t.includes(s.kn) || t.includes(s.name)).map(s => s.id), fire = FIRE.test(t), x = t.replace(AT, ' ').replace(/[1-4]\s*분대/g, ' '), P = fire ? null : G.placesOf(x, W)[0];
  const def = fire ? all.filter(s => W.clays?.some(c => c.s === s)).map(s => s.id) : [], ids = I.length ? I : /전\s*(?:분대|부대|원)/.test(t) || !last && !W.last ? all.map(s => s.id) : def.length ? def : [].concat(last || W.last).filter(i => /^p/.test(i)); return [{ ids: ids.length ? ids : all.map(s => s.id), steps: [{ act: fire ? 'clayfire' : 'clay', place: P || null }], spread: null, report: false }];
};
const say0 = G.sayStep; G.sayStep = (s, W) => s.act === 'clay' ? (s.place ? s.place.name + '에 ' : '') + '크레모아 설치' : s.act === 'clayfire' ? '크레모아 격발' : say0(s, W);
const asg0 = S.assign; S.assign = function (s, st, app, force) {
  const a = st[0]?.act; if (a !== 'clay' && a !== 'clayfire') return asg0.call(this, s, st, app, force); const T = G.TX.clay;
  if (a === 'clay') { if (!P4(s) || !(s.cl > 0)) return this.fail(s, T.no); s.clW = this.t; const p = st[0].place; if (p) asg0.call(this, s, [{ act: 'defend', place: p }], app, force); return; }
  const L = this.clays.filter(c => c.s === s); if (!L.length) return this.fail(s, T.none); const ok = L.filter(c => !friendIn(this, c)), by = ok.map(c => [c, oper(this, c)]).filter(q => q[1]); if (!by.length) return this.fail(s, ok.length ? T.none : T.fr); by.forEach(([c, m], i) => this.later(i * .7, () => { if (!friendIn(this, c)) this.clayBoom(c, m, '명령'); }));
};
const fill0 = S.filledUp; S.filledUp = function (s, L, k) { if (s.cl0) s.cl = Math.max(0, s.cl0 - this.clays.filter(c => c.s === s).length); return fill0.call(this, s, L, k); };
const lack0 = S.lack; S.lack = function (s) { return lack0.call(this, s) || !!s.cl0 && (s.cl || 0) + this.clays.filter(c => c.s === s).length < s.cl0; };
// ---------- 대기갑 무기가 없을 때 ----------
S.atLeft = function () { return this.squads.some(s => !s.side && (s.dr > 0 || s.c4 > 0) && this.ok(s).length) || this.men.some(m => !m.side && m.state === 'ok' && m.pz > 0) || this.drones.some(d => !d.foe && d.kind === 'strike'); };
S.atTick = function () { if (M.isC || this.over) return; const c = this.armor.some(a => a.state === 'ok' && a.known && !a.bk && !a.dummy); if (!c || this.atLeft()) { if (this.atLeft()) this.noAT = 0; return; } if (this.noAT) return; this.noAT = 1; if (this.trucks.some(k => k.st !== 'dead')) this.later(2.5, () => { if (!this.atLeft()) this.ser('tknoat'); }); };
const arm0 = S.armorTick; S.armorTick = function (dt) { arm0.call(this, dt); if (this.t >= (this.cl9 || 0)) { this.cl9 = this.t + .3; this.clayTick(); } if (this.t >= (this.at9 || 0)) { this.at9 = this.t + 1; this.atTick(); } };
// ---------- 다리 작전: 진행은 bridge.js에 있다 ----------
if (M.isR) { const cmd0 = S.command; S.command = function () { return this.won17 ? this.hold17() : this.df ? this.dfCommand() : cmd0.call(this); }; }
// ---------- 땅에 꽂힌 크레모아 그림 ----------
let set9 = null;
G.clayDraw = (sim, scene) => {
  if (!sim.clays?.length && !set9) return; const T = THREE; if (!set9) { set9 = []; const od = new T.MeshStandardMaterial({ color: 0x4b5433, roughness: .85 }), st = new T.MeshStandardMaterial({ color: 0x22241f, roughness: .7 }), body = new T.CylinderGeometry(.3, .3, .13, 12, 1, false, -.52, 1.04), leg = new T.CylinderGeometry(.008, .008, .16, 5); set9.mk = () => { const g0 = G.GearFit?.prop('clay', 1.5); if (g0) { scene.add(g0); return g0; } const g = new T.Group(), b = new T.Mesh(body, od); b.position.set(0, .2, -.23); g.add(b); for (const s of [-1, 1]) for (const k of [-1, 1]) { const l = new T.Mesh(leg, st); l.position.set(s * .08, .06, .04 + k * .035); l.rotation.x = k * .4; g.add(l); } const f = new T.Mesh(new T.CylinderGeometry(.012, .012, .05, 6), st); f.position.set(.06, .285, .03); g.add(f); g.scale.setScalar(1.35); g.traverse(o => { o.castShadow = true; }); scene.add(g); return g; }; }
  sim.clays.forEach((c, i) => { const g = set9[i] ||= set9.mk(); g.visible = true; g.position.set(c.x, M.h(c.x, c.z), c.z); g.rotation.y = c.dir; }); for (let i = sim.clays.length; i < set9.length; i++) set9[i].visible = false;
};
})(window);
