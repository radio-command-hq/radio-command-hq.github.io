// 11.7 전투: 수류탄 명령, 트럭 상태와 적재, 급한 피해 때 스스로 물러나기
(function (G) {
const S = G.Sim.prototype, M = G.M, hyp = Math.hypot, near = (a, b) => hyp(a.x - b.x, a.z - b.z), KN = { pz: '판처파우스트', dr: '공격 드론', c4: 'C4', he: '고폭탄', sm: '연막탄' }, un = { pz: '발', dr: '대', c4: '개', he: '0발', sm: '0발' };
const SUP9 = { id: 'hq', sup: 1, name: '보급 트럭', men: [], steps: [], said: {}, n0: 0, skill: 1 };
const cargo = L => { const c = {}; for (const k of L) c[k] = (c[k] || 0) + (G.TK.PK29[k] || 1); return Object.entries(c).map(([k, n]) => `${KN[k]} ${n}${un[k]}`).join(', ') || '특수무기 없음'; };
// ---------- 수류탄 던지기 ----------
S.nadeAt = function (s, q, c) {
  if (s.hv || s.id === 'mt') { this.fail(s, '수류탄을 던질 수 있는 부대가 아닙니다. 소총 분대에 명령해 주십시오'); return null; } if (!this.ok(s).some(m => m.nade > 0)) { this.fail(s, `남은 수류탄이 없습니다. ${this.tk29d() ? '보급 트럭을 부르면' : '전진기지로 가면'} 채울 수 있습니다`); return null; }
  let p = q.place && { x: q.place.x, z: q.place.y, name: q.place.name, no: 0 }; const E = this.view.enemies.filter(e => !e.gone && !e.ar);
  if (p) { const e = E.filter(e => hyp(e.x - p.x, e.y - p.z) < (q.place.r || 10) + 8).sort((a, b) => hyp(a.x - c.x, a.y - c.z) - hyp(b.x - c.x, b.y - c.z))[0]; if (e) { p.e = e.n; p.x = e.x; p.z = e.y; } }
  else { const e = E.filter(e => this.t - e.lt < 60 && hyp(e.x - c.x, e.y - c.z) < 90).sort((a, b) => hyp(a.x - c.x, a.y - c.z) - hyp(b.x - c.x, b.y - c.z))[0]; if (e) p = { x: e.x, z: e.y, name: '표적 ' + e.n, e: e.n }; }
  if (!p) { this.fail(s, '던질 만한 거리에 확인된 적이 없습니다. 던질 곳을 불러 주십시오. 예: 알파 2번 참호에 수류탄'); return null; } return { act: 'nade', ...p };
};
S.nadeStep = function (s, q, l, c) {
  const t = this.t, stop = why => { s.step = null; s.path = null; s.hold = 1; this.post(s, c.x, c.z, 10); if (why) this.fail(s, why); }; q.t0 ??= t;
  if (q.ph) { if (t < q.end) return; if (!s.steps.length) { this.post(s, c.x, c.z, 10); s.hold = 1; } s.step = null; s.path = null; return this.rec(s, '완료', `${G.josa(q.name || '표적', '에', '에')} 수류탄 ${q.n}발 던짐`); }
  if (q.e) { const z = this.fixOn('표적 ' + q.e); if (z) { q.x = z.x; q.z = z.y; } } const H = l.filter(m => m.nade > 0 && !m.task && !m.panic).sort((a, b) => near(a, q) - near(b, q)); if (!H.length) { if (t - q.t0 < 12 && l.some(m => m.nade > 0)) return; return stop('지금 수류탄을 던질 수 있는 인원이 없습니다'); }
  const d = near(H[0], q); if (d > 25) { if ((q.tr = (q.tr || 0) + 1) > 5 || t - q.t0 > 75) return stop('사격이 거세 수류탄을 던질 거리까지 다가가지 못했습니다'); const D = hyp(c.x - q.x, c.z - q.z) || 1, k = Math.min(1, 20 / D), w = M.nearWalk(q.x + (c.x - q.x) * k, q.z + (c.z - q.z) * k); if (q.tr === 1) this.rec(s, '자체 판단', `던질 거리까지 다가감. 표적까지 ${Math.round(d)}m`); s.steps.unshift(q); s.step = { act: 'move', x: w[0], z: w[1], fast: D > 60, sub: 1, ch: t }; s.path = null; return; }
  if (this.men.some(m => !m.side && m.state !== 'dead' && this.nearGo(m, q, 11.5))) { if (t - q.t0 < 14) { for (const m of l) if (near(m, q) < 13 && !m.goal) { const a = Math.atan2(m.x - q.x, m.z - q.z) || 0, w = M.nearWalk(q.x + Math.sin(a) * 17, q.z + Math.cos(a) * 17); this.go(m, w[0], w[1], 2, '수류탄 거리로'); } return; } return stop('아군이 너무 가까워 수류탄을 던지지 못했습니다'); }
  q.n = 0; for (const m of H.filter(m => near(m, q) < 27).slice(0, 2)) { m.nade--; m.goal = m.path = null; m.anim = 'throw'; m.animT = t; m.cd = 1.6; m.face = m.dir = Math.atan2(q.x - m.x, q.z - m.z); const o = this.sct((1.1 - m.aim) * 2.4, 3), T = t + q.n * .7; this.nades.push({ x: m.x, z: m.z, tx: q.x + o[0], tz: q.z + o[1], t0: T + .5, land: T + 1.9, boom: T + 3.1, side: m.side, by: m }); if (!q.n) this.shout(m, '수류탄 던진다!'); this.note(m, '수류탄을 던졌다'); q.n++; } q.ph = 1; q.end = t + 4.2;
};
// ---------- 제압 사격: 그 자리가 보이는 곳까지 가서 쏜다 ----------
S.supAt = function (s, q, l, c) {
  const y = M.h(q.x, q.z) + 1, hits = (x, z, up = 0) => M.los(x, M.h(x, z) + up + 1, z, q.x, y, q.z) >= 0, see = l.filter(m => !m.panic && hits(m.x, m.z, m.up || 0) && hyp(m.x - q.x, m.z - q.z) < m.w.rg * 1.1).length; if (s.hv || see >= Math.max(2, l.length * .4)) return true;
  if (q.mv9) { if (see) return true; s.step = null; s.hold = 1; this.post(s, c.x, c.z, 10); this.fail(s, `${G.josa(q.name || '그곳', '이', '가')} 보이는 사격 자리를 찾지 못했습니다`); return false; } q.mv9 = 1;
  let b = null, bs = -1e9; const E = this.view.enemies.filter(e => !e.gone); for (let i = 0; i < 420; i++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * 95, p = M.nearWalk(c.x + Math.sin(a) * r, c.z + Math.cos(a) * r), d = hyp(p[0] - q.x, p[1] - q.z); if (d < 32 || d > (s.id === 'rc' ? 180 : 120) || !hits(p[0], p[1])) continue; const o = [[4, 0], [-4, 0], [0, 4], [0, -4]].filter(k => hits(p[0] + k[0], p[1] + k[1])).length, v = o * 9 + M.coverAt(p[0], p[1], q.x, q.z) * 18 - hyp(p[0] - c.x, p[1] - c.z) * .5 - (E.some(e => hyp(e.x - p[0], e.y - p[1]) < 45) ? 30 : 0); if (v > bs) { bs = v; b = p; } }
  if (!b) return this.supAt(s, q, l, c); s.steps.unshift(q); s.step = { act: 'move', x: b[0], z: b[1], sub: 1 }; s.path = null; this.rec(s, '자체 판단', '쏠 곳이 보이는 자리로 이동'); return false;
};
// ---------- 짧은 시간에 여럿이 쓰러지면 스스로 엄폐물로 물러난다 ----------
S.fast3 = function (s, l, c, hot) {
  const t = this.t, n = s.men.filter(m => m.state === 'down' || m.state === 'dead').length, F = s.f3 ||= []; for (let i = s.f3n || 0; i < n; i++) F.push(t); s.f3n = n; while (F.length && t - F[0] > 15) F.shift();
  if (F.length < 3 || this.learn || !hot || !l.length || t - (s.f3t ?? -99) < 60 || ['retreat', 'resup'].includes(s.step?.act) || s.ride) return false;
  s.f3t = t; s.f3 = []; const k = this.backTo(s, c), old = [s.step, ...s.steps].filter(q => q && !q.sub); if (old.length) s.old9 = old; s.steps = []; s.step = { act: 'retreat', x: k[0], z: k[1], fast: 1, name: '가까운 엄폐물' }; s.path = null; s.gar = null; s.hold = 0; s.supp = s.cvP = null; for (const m of l) m.hold = 0; this.say(s, [G.hasLine('hit3') ? 'hit3' : 'rout'], 3); this.rec(s, '자체 판단', '짧은 시간에 여러 명이 쓰러져 엄폐물로 물러남'); return true;
};
// ---------- 보급 트럭 ----------
const place9 = (S9, k) => G.where ? G.where(k.x, k.z) : '전장';
S.tkState = function (k) { const u = k.who?.name || k.fol && this.byId[k.fol]?.name, at = place9(this, k); return ({ base: '본진에서 대기 중', load: `본진에서 물자 싣는 중, ${Math.max(1, Math.ceil(18 - (this.t - k.t0)))}초 남음`, go: u ? `${u}에게 가는 중` : `${k.to ? k.to + '로 ' : ''}이동 중`, park: u ? `${u}에게 보급하려고 ${at}에 정차` : `${at}에 정차`, wait: `${at}에서 대기 중`, back: '본진으로 돌아가는 중' })[k.st] || ''; };
const why0 = S.whyNot; S.whyNot = function (g, text) {
  if (g.why !== 'truck') return why0.call(this, g, text); const T = this.trucks.filter(k => k.st !== 'dead' && k.st !== 'burn'); this.stats.orders = Math.max(0, this.stats.orders - 1); if (!T.length) { this.ser('tkdead'); return; }
  this.info(SUP9, T.map((k, i) => `보급 트럭${T.length > 1 ? ' ' + (i + 1) + '호차' : ''}: ${this.tkState(k)}. ${k.st === 'load' ? '실을 물자' : '실은 물자'}: 총알 ${k.am > .05 || k.st === 'load' ? Math.max(1, Math.round((k.st === 'load' ? G.TK.CAP : k.am) * 9)) + '명분' : '없음'}, ${cargo(k.st === 'load' ? k.nl || this.tkLoad : k.sp)}`).join('. '));
};
// 물자 고르기: 본진에 있으면 바로 싣고, 나가 있으면 불러들여 싣는다
S.tkLoadNow = function (q, g, T) {
  const N29 = {}, L = (q.L?.length ? q.L.filter(k => !G.TK.PK29[k] || (N29[k] = (N29[k] || 0) + 1) % 2) /* 부른 수를 칸으로 */ : this.tkLoad).slice(0, G.TK.SLOT), out = T.filter(k => ['go', 'park', 'wait'].includes(k.st)); if (L.length < G.TK.SLOT && q.L) for (const k of this.tkLoad) if (L.length < G.TK.SLOT) L.push(k); this.tkSet(L); for (const k of T) if (k.st !== 'base') k.nl = L.slice(); if (out.length && out.length === T.length) { for (const k of out) { this.tkHalt(k); k.fol = null; k.stay = 0; k.st = 'back'; } this.tq = []; }
  this.ser('tkload'); this.rec(null, '적용', `트럭에 실을 물자: 총알, ${cargo(L)}${T.some(k => k.st === 'base') ? '. 적재 완료' : '. 본진에서 실음'}`, g.R);
};
const back0 = S.truckBack; S.truckBack = function () { const T = this.trucks.filter(k => k.st !== 'dead' && k.st !== 'burn'); if (T.length && T.every(k => k.st === 'base' || k.st === 'load')) return this.ser('tkhome'); if (T.length && T.every(k => ['base', 'load', 'back'].includes(k.st))) return this.ser('tkback'); return back0.call(this); };
const fill0 = S.tkFill; S.tkFill = function (k, L) { if (L) { L = L.slice(0, G.TK.SLOT); for (const x of this.tkLoad) if (L.length < G.TK.SLOT) L.push(x); } return fill0.call(this, k, L); };
const call0 = S.callTruck; S.callTruck = function (s, o = {}) {
  const T = this.trucks.filter(k => k.st !== 'dead' && k.st !== 'burn'); if (!T.length || !this.lack(s)) return call0.call(this, s, o); const W = this.lackT(s), use = k => (['base', 'wait', 'back'].includes(k.st) || k.who === s) && this.tkUse(k, s);
  // 총알이 거의 없는데 물자가 모자란 트럭을 보내지 않는다. 본진에서 필요한 것을 싣고 간다
  if (!T.some(use)) { const b = T.find(k => k.st === 'base'); if (b) this.tkFill(b, W); else { const k = T.find(k => ['wait', 'back'].includes(k.st)); if (k) { if (W.length) k.nl = W.slice(0, G.TK.SLOT); k.st = 'back'; k.fol = null; k.stay = 0; if (!this.tq.some(q => q.s === s)) this.tq.push({ s, o }); this.ser('tkcome'); return this.rec(s, '예약', '트럭이 본진에서 물자를 싣고 옴'); } const w = T.find(k => k.who && k.who !== s); if (w) { if (!this.tq.some(q => q.s === s)) this.tq.push({ s, o }); return this.info(s, `트럭이 ${w.who.name}에게 보급하고 있습니다. 마치면 본진에서 다시 싣고 ${s.name}에게 옵니다.`); } } } return call0.call(this, s, o);
};
})(window);
