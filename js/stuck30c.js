// 11.30 끝나지 않는 전투: 싸움이 멈추면 까닭과 남은 방법을 알리고, 이길 방법이 전혀 없으면 철수로 끝낸다 (main.js 바로 앞에서 읽는다)
// 적의 수나 능력, 점령 규칙은 바꾸지 않는다. 대상은 목표를 점령하는 작전뿐이다
(function (G) {
const M = G.M, S = G.Sim.prototype, hyp = Math.hypot, X = G.TX.st30c, OP = M.op;
const B = G.STUCK30 = { quiet: 45, slow: 100, duel: 150, again: 90, seek: 15, out: 60, few: 300, ord: 120, max: 600, r: 34, k9: 46 }; // 초: 조용해진 뒤 알리기까지, 움직이기만 하고 달라진 것이 없을 때 알리기까지, 서로 쏘기만 하고 피해가 없을 때 알리기까지, 다시 알리기, 방법 없음을 확인, 철수까지, 병력이 적을 때 끝내기, 명령한 뒤 기다리기, 그래도 끝내기 / m: 목표 반경, K9 안전거리
const ON = !M.isC && !G.SO9 && !M.isR && !G.FB28?.U[OP] && ['town', 'field', 'mount', 'junc', 'city', 'valley'].includes(OP), LITE = OP === 'valley'; /* 조종사 구출은 점령이 아니어서 공격이 멈췄다는 것만 알린다 */ if (!ON) return;
const foot = s => !s.side && s.id !== 'mt' && !s.hv, live = a => a.state === 'ok' && a.side !== 0 && !a.dummy && !a.bk, dO = (sim, p) => hyp(p.x - sim.T.objective.x, p.z - sim.T.objective.y);
const sig = (sim, F, E) => [F.length, E.length, sim.armor.filter(a => a.state === 'ok').length, Math.floor(sim.holdT || 0), sim.fl17?.ph, sim.fl17?.w, sim.fl17?.lost, sim.ms?.ph, sim.ms?.st, sim.ms?.w, sim.arty1, sim.squads.reduce((n, s) => n + (s.side ? 0 : (s.c4 || 0) + (s.dr || 0) + (s.he || 0) + s.men.reduce((a, m) => a + (m.state === 'ok' ? m.pz || 0 : 0), 0)), 0)].join('|');
const flying = sim => sim.rockets.length || sim.shells.length || sim.zone && sim.t < sim.zone.end + 3 || sim.drones.some(d => !d.foe && d.kind === 'strike'), noT = k => k.st === 'dead' || k.st === 'burn';

// ---------- 장갑차를 부술 남은 방법. 앞에 있을수록 먼저 권한다 ----------
S.ways30c = function (a, e) {
  const t = this.t, L = [], Q = this.squads.filter(s => !s.side && this.ok(s).length), tg = `표적 ${e.n}`, AT = ['pz', 'c4', 'dr'], W = X.way;
  for (const s of Q.filter(foot)) {
    const l = this.ok(s), n = s.name, pz = l.some(m => m.pz > 0), c4 = s.c4 > 0, dr = s.dr > 0 && s.dr >= this.drNeed(a), tried = t - (s.pzF ?? -99) < 45;
    if (pz) L.push({ p: tried ? 3 : 9, k: 'pz', text: W.pz(n), cmd: `${n} ${tg}에 판처파우스트` }); if (c4) L.push({ p: 7, k: 'c4', text: W.c4(n), cmd: `${n} ${tg}에 C4 투척` }); if (dr) L.push({ p: 10, k: 'dr', text: W.dr(n), cmd: `${n} 공격 드론으로 ${tg} 공격` });
    if (!a.tank && l.some(m => m.w.am)) L.push({ p: 6, k: 'am', text: W.gun(n), cmd: `${n} ${tg} 저격` });
    if (!pz && !c4 && !dr && s.sp0 && (s.sp0.pz > 0 || s.sp0.c4 > 0 || s.sp0.dr > 0)) { const k = this.trucks.find(k => !noT(k) && this.lackT(s).some(q => AT.includes(q) && (k.sp.includes(q) || k.hf29?.[q]))); L.push({ p: s.step?.act === 'resup' ? 5 : 4, k: 'sup', text: W.sup(n), cmd: k ? `${n} 보급 트럭 불러` : `${n} 전진기지에서 보급` }); }
    if (!pz && /^p/.test(s.id) && l.length > 1 && this.men.some(v => v.side && (v.state === 'dead' || v.state === 'down') && v.rpg > 0 && l.some(m => hyp(m.x - v.x, m.z - v.z) < G.LOOT29.far))) L.push({ p: 2, k: 'loot', text: W.loot, cmd: `${n} 무기 노획` });
  }
  for (const s of Q) if (s.hv && s.hw && s.hw.st !== 'dead' && s.hw.am > 0 && !a.tank) L.push({ p: 6, k: 'gun', text: W.gun(s.name), cmd: `${s.name} ${tg} 공격` });
  if (this.tkOk?.().length && this.byId.kt) L.push({ p: 8, k: 'tank', text: W.gun(this.byId.kt.name), cmd: `${this.byId.kt.name} ${tg} 공격` });
  if (this.arty1 && !this.noK9) {
    const N = this.men.filter(m => !m.side && m.state !== 'dead' && hyp(m.x - a.x, m.z - a.z) < [78, 50, 46][this.obsAt(a.x, a.z, 1)]), ob = this.obsAt(a.x, a.z) > 0, eye = Q.find(s => s.id === 'rc') || Q.find(foot), up = N.find(m => m.state === 'ok'), free = Q.find(foot);
    if (!N.length) { const c = t >= (this.k9T || 0) ? `킬로 ${tg}에 포격` : null; if (ob || !eye) L.push({ p: 8, k: 'k9', text: W.k9, cmd: c }); else L.push({ p: 8, k: 'k9s', text: W.eye(eye.name), cmd: `${eye.name} ${this.T.objective.name} 정찰` }, { p: 7.9, k: 'k9', text: W.k9, cmd: c }); /* 보는 사람이 없으면 탄착이 넓게 흩어진다 */ } else if (up) L.push({ p: 2, k: 'k9', text: W.near, cmd: `${up.s.name} 후퇴` }); else if (free && ((this.q30c?.hn || 0) < 2 || t - this.q30c.at < 45)) L.push({ p: 2, k: 'k9h', /* 두 번 알려도 옮기지 못했으면 쏠 수 없는 것으로 본다 */ text: W.hurt, cmd: `${free.name} 부상자 조치` });
  }
  return L.sort((a, b) => b.p - a.p);
};

// ---------- 왜 멈췄는지와 할 일. 보고된 적만 말한다 ----------
S.why30c = function () {
  if (LITE && this.ms?.pil?.some(p => p.st === 'with' || p.st === 'seen')) return null;
  const O = this.T.objective, F = this.men.filter(m => !m.side && m.state === 'ok' && !m.pl && foot(m.s)), a = this.armor.find(a => live(a) && dO(this, a) < B.r), U = this.squads.filter(s => foot(s) && this.ok(s).length).sort((a, b) => this.ok(b).length - this.ok(a).length); if (!U.length) return null;
  if (a && !LITE) {
    const e = this.view.enemies.find(e => e.ar === a && !e.gone); if (!e) { const s = U.find(s => s.id === 'rc') || U[0], k9 = this.arty1 && !this.noK9 && this.t >= (this.k9T || 0) && !this.men.some(m => !m.side && m.state !== 'dead' && dO(this, m) < B.k9), g = (this.q30c?.sk || 0) > 1 && k9; /* 아무도 못 본 장갑차는 있다고 말하지 않는다 */ return { k: g ? 'k9' : 'seek', text: [g ? X.k9(O.name) : X.seek], cmds: [...(g ? [`킬로 ${O.name}에 포격`] : []), `${s.name} ${O.name} 정찰`, ...U.filter(u => u !== s).slice(0, 1).map(u => `${u.name} ${O.name} 공격`)] }; }
    const L = this.ways30c(a, e); return L.length ? { k: 'ar' + L[0].k, text: [X.ar, L[0].text], cmds: L.map(o => o.cmd).filter(Boolean) } : { k: 'none', cmds: [X.cmd] };
  }
  const foe = this.men.some(m => m.side && m.state === 'ok' && dO(this, m) < B.r), on = this.men.filter(m => !m.side && m.state === 'ok' && dO(this, m) < B.r).length, need = this.ms?.ph === 2 ? 3 : this.need || 5, far = U.filter(s => dO(this, this.mid(s)) >= B.r);
  if (!LITE && !foe && on && on < need && far.length) return { k: 'need', text: [X.need(O.name, need - on)], cmds: far.slice(0, 2).map(s => `${s.name} ${O.name} 이동`) };
  const c = this.view.enemies.filter(e => !e.gone && !e.ar && hyp(e.x - O.x, e.y - O.y) < B.k9).reduce((n, e) => n + e.cnt, 0), clear = !this.men.some(m => !m.side && m.state !== 'dead' && dO(this, m) < B.k9), R = far.filter(s => s.id !== 'rc'), A = (R.length ? R : far).slice(0, 2).map(s => `${s.name} ${O.name} 공격`);
  if (this.arty1 && !this.noK9 && this.t >= (this.k9T || 0) && c >= 3 && clear) return { k: 'k9', text: [X.k9(O.name)], cmds: [`킬로 ${O.name}에 포격`, ...A] };
  return A.length ? { k: 'atk', text: [X.atk(O.name)], cmds: A } : null;
};
const leave = (sim, text, why) => { sim.why20 = why; sim.end(false, text); };
const cmd0 = S.command; S.command = function () {
  this.low20 = null; /* up20.js의 5분 규칙은 아래에서 이어받는다 */ cmd0.call(this); if (this.over || this.learn || this.won17) return;
  const t = this.t, q = this.q30c ||= { t, sg: '', n: 0, sT: t }, F = this.men.filter(m => !m.side && m.state === 'ok' && foot(m.s)), E = this.men.filter(m => m.side && m.state === 'ok'), sg = sig(this, F, E);
  if (sg !== q.sg) { q.hit = q.sg !== ''; q.sg = sg; q.sT = q.t = t; q.n = 0; }
  // 쏘고 있거나, 부대가 가고 있거나, 적의 역습을 기다리는 동안은 멈춘 것이 아니다
  let busy = flying(this), hot = busy; for (const s of this.squads) { if (!foot(s) || !this.ok(s).length) continue; const c = this.mid(s), p = s.p30c ||= { x: c.x, z: c.z, t: -99 }; if (hyp(c.x - p.x, c.z - p.z) > 6) { p.x = c.x; p.z = c.z; p.t = t; } if (t - s.contactT < 12) hot = 1; if (t - p.t < 20 || s.step?.act === 'resup' && t - q.sT < 150) busy = 1; }
  const f = this.fl17, c = this.ms, wait = f?.ph === 'rest' || f?.ph === 'ctr' && t - f.t < 215 || c?.rest > t || c?.ph === 2 && !(c.w > 2 && t - c.wT > 175); if (wait) q.wt = t; if (hot || wait) q.t = q.sl = t; else if (busy) q.t = t;
  // 적 보병이 없어도 걸어서 싸울 사람이 한 명도 없으면 진 것이다. 지금까지는 적 보병이 남아 있을 때만 끝났다
  if (!F.length && !flying(this)) return this.end(false, X.endLost);
  const calm = Math.max(t - q.t, t - Math.max(q.sl || 0, q.sT) - B.slow + B.quiet, t - Math.max(q.wt || 0, q.sT) - B.duel + B.quiet), calm0 = t - q.t, w = (calm > B.quiet || calm0 > B.seek) && (q.hit || q.nw) ? this.why30c() : null;
  // 이길 방법이 전혀 없다: 알리고 1분 뒤 철수한다. 그 사이에 방법이 생기면 취소한다
  if (w || q.nw) this.idleT = t; /* "다음 명령을 기다린다"와 겹치지 않게 */
  if (w?.k === 'none') { if (!q.nw) { q.nw = t; q.tip = w; this.hq(this.arty1 && !this.noK9 ? X.noneK : X.none); this.rec(null, '상황', X.rec); G.big17?.(X.big, X.bigS(B.out), 8); this.fx.push({ k: 'idle' }); } }
  else if (q.nw && !hot) { const a = this.armor.some(a => live(a) && dO(this, a) < B.r); q.nw = 0; q.tip = null; if (w || !a) { this.hq(X.off); G.big17?.(X.offB, '', 4); } }
  if (q.nw) { if (t - q.nw > B.out && !flying(this)) return leave(this, X.endAr, 'ar30c'); return; }
  q.tip = w && calm > B.quiet ? w : null; if (q.tip && (w.k !== q.k && !(t - q.at < 45) || t - q.at > B.again * Math.min(3, q.n))) { q.k = w.k; q.at = t; q.n++; if (w.k === 'seek') q.sk = (q.sk || 0) + 1; if (w.k === 'ark9h') q.hn = (q.hn || 0) + 1; this.hq(w.text.flat()); this.fx.push({ k: 'idle' }); }
  const own = this.men.reduce((a, m) => a + !m.side, 0), still = t - q.sT, g = q.g42 ||= { t, p: '', F: 1e9, E: 1e9, A: 1e9, H: 0 }, g1 = { p: [f?.ph, f?.w, c?.ph, c?.st, c?.w].join(), F: F.length, E: E.length, A: this.armor.filter(a => a.state === 'ok').length, H: Math.floor(this.holdT || 0) }; if (g1.p !== g.p) { Object.assign(g, g1); g.t = t; } else { for (const k of ['F', 'E', 'A']) if (g1[k] < g[k]) { g[k] = g1[k]; g.t = t; } if (g1.H > g.H) { g.H = g1.H; g.t = t; } } if (wait) g.t = Math.max(g.t, t - B.few); const s2 = t - g.t; if (!LITE && F.length && F.length <= Math.max(6, own * .28) && !wait && !flying(this) && (s2 > B.max || s2 > B.few && t - (this.ord30c ?? -999) > B.ord)) return leave(this, X.endFew, 'few'); if (!LITE && q.n > 1 && F.length <= Math.max(6, own * .28) && !wait && (still > B.max || still > B.few && t - (this.ord30c ?? -999) > B.ord)) leave(this, X.endFew, 'few');
};
// 대대가 권한 장갑차 포격에는 "적이 한 명뿐"이라고 되묻지 않는다. 말로 한 명령과 보존 시설 근처는 지금처럼 묻는다
const ar0 = S.arty; S.arty = function (g) { const k = this.q30c?.tip?.k, p = g.steps?.[0]?.place, R = g.R; if (/^ark9/.test(k || '') && p && !g.ok1 && R?.via !== '음성' && !this.keepNear?.(p.x, p.y, 24) && !this.inDanger(p.x, p.y, 78).length && this.armor.some(a => live(a) && hyp(a.x - p.x, a.z - p.y) < 25)) g = { ...g, ok1: 1 }; return ar0.call(this, g); };
// 중대장이 새로 움직이게 한 때를 적어 둔다. 보고만 받은 것은 세지 않는다
const as0 = S.assign; S.assign = function (s, st, ...a) { if (!s.side && !st.every(q => G.SOFT.has(q.act))) this.ord30c = this.t; return as0.call(this, s, st, ...a); };
// 철수 명령이 나온 동안에는 "전 부대 철수", "작전 중지"로 바로 끝낸다
const sd0 = S.send; S.send = function (text, via, H9) { if (this.q30c?.nw && !this.over && /(?:전\s*부대|모두|전원|전부|다\s*같이)\s*.{0,4}(?:철수|후퇴|물러)|작전\s*(?:을\s*)?(?:중지|포기|종료)/.test(String(text)) && !/않|말고|지\s*마/.test(text)) { this.log('CO', '중대장', text); this.hist.push(this.cR = { n: this.hist.length + 1, t: this.t, text: String(text), via, raw: H9?.raw, kind: 'ans', g: [], log: [] }); leave(this, X.endAr, 'ar30c'); return true; } return sd0.call(this, text, via, H9); };
// 위쪽 띠: 철수까지 남은 시간
const hd0 = G.hud17; if (hd0) G.hud17 = (sim, $, set, dome) => {
  const w = sim.q30c?.nw; if (!w || sim.over) return hd0(sim, $, set, dome); const n = Math.max(0, Math.ceil(B.out - (sim.t - w))), C = $('cap'); C.classList.remove('hide'); set(C, 'className', 'no so'); set($('capt'), 'textContent', X.big); set($('caps'), 'textContent', X.left(n)); set($('capn'), 'textContent', ''); $('capb').style.width = n / B.out * 100 + '%'; dome.material.uniforms.p.value = 0; dome.material.uniforms.m.value = 2; return true;
};
// 추천 명령: 멈춘 동안에는 막힌 것을 푸는 명령이 먼저 나온다
const bd0 = G.Advisor.prototype.build; G.Advisor.prototype.build = function () {
  const s = this.sim, L = bd0.call(this) || this.list || [], q = s.q30c?.tip; if (!q || s.over) return L; const C = q.cmds.filter(c => q.k === 'none' || !(s.t - (this.sent.get(c) ?? -99) < 30)).slice(0, 3).map((text, i) => ({ p: (s.prop && s.t - s.prop.t < 60 ? 140 : 190) - i, text, why: '' }));
  return this.list = [...C, ...L.filter(o => !C.some(c => c.text === o.text) && (q.k !== 'none' || /후퇴|물러|부상자/.test(o.text)))].sort((a, b) => b.p - a.p).slice(0, 3); /* 칸은 셋이고 먼저 나온 추천이 자리를 지키므로, 셋만 남겨 막힌 것을 푸는 명령이 꼭 보이게 한다 */
};
})(window);
