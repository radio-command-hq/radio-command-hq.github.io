// 지키기, 항복, 관측, 전 부대 이동: 병사와 분대가 스스로 지키는 규칙
(function (G) {
const S = G.Sim.prototype, M = G.M, { clamp } = M, hyp = Math.hypot, near = (a, b) => hyp(a.x - b.x, a.z - b.z), Y = m => M.h(m.x, m.z) + (m.up || 0), pick = a => a[Math.random() * a.length | 0], rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
// ---------- 지키는 부대 ----------
S.holding = s => !s.step || ['defend', 'ambush', 'cover', 'halt'].includes(s.step.act);
S.sitB = function (s, x, z) { const b = s.gar != null && M.buildings[s.gar]; return !!b && !b.down && b.wins.length > 0 && this.holding(s) && this.edge(b, x, z) < 14 && this.ok(s).some(m => this.inb(m) === s.gar); };
// 방어를 맡은 분대와, 가까이 적이 있어 건물을 지키는 분대는 숨은 적을 찾으러 내보내지 않는다
S.keepDef = function (s) { if (s.def9) return true; if (s.gar == null) return false; const c = this.mid(s); return this.view.enemies.some(e => !e.gone && this.t - e.lt < 20 && hyp(e.x - c.x, e.y - c.z) < 70); };
const OUT = /수류탄 회피|폭약|후폭풍|후퇴|총 잡으러|사격 자리|올라갈|보급/;
S.keepIn = function (m, x, z, why = '') {
  if (/크레모아|지뢰/.test(why)) return false; // 크레모아는 건물 밖에 나가 설치한다
  const s = m.s; if (this.over || !this.holding(s) || s.rout > this.t || OUT.test(why)) return false; const i = this.inb(m), k = M.ci(x, z);
  if (i >= 0 && s.gar === i && !M.buildings[i].down) { if (M.bld[k] === i) return false; return /구하러|끌어/.test(why) ? this.t - s.contactT < 9 && !m.task?.ord : true; }
  // 참호도 같다. 싸우는 동안에는 참호 안에서만 움직인다
  if (M.trenchG[M.ci(m.x, m.z)] && s.id !== 'mt' && !s.hv && this.t - s.contactT < 9 && !M.trenchG[k]) return !/참호|구하러|끌어/.test(why); return false;
};
// 건물 안쪽 자리: 문을 맡은 사람은 문에서 비켜선 안쪽에 선다
S.inner = function (i, d, m) { const b = M.buildings[i]; for (let n = 0; n < 24; n++) { const a = rnd(6.28), r = d ? rnd(2, 4) : rnd(Math.min(b.w, b.d) * .4), x = (d ? d.ix : b.x) + Math.sin(a) * r, z = (d ? d.iz : b.z) + Math.cos(a) * r, k = M.ci(x, z); if (M.bld[k] !== i || !M.walk[k]) continue; if (d && !M.clear(x, z, d.ix, d.iz)) continue; if (m.s.men.some(o => o !== m && o.state === 'ok' && hyp((o.goal || o).x - x, (o.goal || o).z - z) < 1)) continue; return [x, z]; } return null; };
{ const b0 = S.brain; S.brain = function (s) { b0.call(this, s); const t = this.t; if (s.gar == null || t < (s.inT || 0) || !this.holding(s) || s.id === 'mt') return; s.inT = t + 3; const b = M.buildings[s.gar]; if (!b || b.down) return; const o = this.ok(s).filter(m => this.inb(m) !== s.gar && !m.goal && !m.task && !m.panic && !m.cb && !(m.hold > t)); if (!o.length || o.length === this.ok(s).length && this.edge(b, this.mid(s).x, this.mid(s).z) > 14) return; for (const m of o) { const p = this.inner(s.gar, null, m); if (p) this.go(m, p[0], p[1], 2, '건물 안으로'); } }; }
// ---------- 항복 ----------
const fights = m => m.state === 'ok' && !m.panic;
S.mayYield = function (m) {
  const t = this.t; let mate = null, F = 0; for (const o of this.men) { if (o === m) continue; const d = near(o, m); if (o.side && d < 25 && fights(o)) { mate = o; break; } if (!o.side && o.state === 'ok' && d < 26) F++; }
  if (!mate) return F >= 2 || F && m.hurt; if (m.sup > .5 && t > (m.urT || 0) && F) { m.urT = t + rnd(10, 18); if (Math.random() < .5) { this.shout(mate, pick(['정신 차리라! 총 들라!', '뭐 하고 있어, 쏘라!', '물러서지 말라! 같이 싸우자!']), 1); m.nerve = Math.min(.99, m.nerve + .02); m.sup = Math.max(0, m.sup - .15); } else if (!m.goal) { const T = m.s.thr || { x: m.x + 9, z: m.z }, a = Math.atan2(m.x - T.x, m.z - T.z); this.cover(m, m.x + Math.sin(a) * 9, m.z + Math.cos(a) * 9, 8, T, '물러남'); } } return false;
};
// 둘레에 아군이 없고 싸우는 동료가 다가오면 버린 총을 다시 든다
S.reArm = function (m) {
  const t = this.t; if (!m.side || m.late || this.over || t < (m.raT || 0)) return; if (!m.raT) { m.raT = t + 8; return; } m.raT = t + 1.5; let mate = 0; for (const o of this.men) { if (o === m) continue; const d = near(o, m); if (!o.side && o.state === 'ok' && d < 28) return; if (o.side && d < 11 && fights(o)) mate = 1; } if (!mate) return;
  m.state = 'ok'; m.act = '총을 다시 듦'; m.st = 1; m.seen = false; m.spotT = t; m.sup = .2; m.raT = 0; this.shout(m, '다시 싸우겠소!', 1); this.note(m, '동료가 다가오자 총을 다시 들었다');
};
// ---------- 관측: 0 아무도 못 봄, 1 아군이 보고 있음, 2 시에라가 레이저로 비추고 있음 ----------
S.obsAt = function (x, z) {
  if (this.lase && this.t < this.lase.end && this.lase.on && hyp(this.lase.x - x, this.lase.z - z) < 22) return 2; if (this.learn || M.isC) return 1; if (this.drones.some(d => d.st !== 'up' && !d.foe && hyp(d.x - x, d.z - z) < 60)) return 1;
  const y = M.h(x, z) + 1.5; return this.men.some(m => !m.side && m.state === 'ok' && hyp(m.x - x, m.z - z) < (m.s.id === 'rc' ? 240 : 140) && M.los(m.x, Y(m) + 1.5, m.z, x, y, z) >= 0) ? 1 : 0;
};
// ---------- 전 부대에 내린 이동: 물러나는 부대는 그대로 두고, 시에라는 뒤쪽 관측 자리로 간다 ----------
S.allGo = function (P, text) {
  if (this.learn || M.isC) return; for (const g of P.slice()) {
    if (!g.ids || g.ids.length < 3 || g.need || g.why || g.call || !g.steps?.length) continue; const a = g.steps[0]; if (!['move', 'attack', 'clear', 'defend'].includes(a.act)) continue;
    const back = g.ids.filter(i => { const q = this.byId[i]?.step; return q && (q.act === 'retreat' && !q.sub || q.act === 'resup'); }); if (back.length && back.length < g.ids.length) { g.ids = g.ids.filter(i => !back.includes(i)); for (const i of back) this.rec(this.byId[i], '적용', '물러나는 중이라 전 부대 명령에서 뺌'); }
    const p = g.steps.find(q => q.place && !q.place.rel)?.place, rc = this.byId.rc; if (!p || !g.ids.includes('rc') || !rc || !this.ok(rc).length || a.act === 'defend' || /시에라|수색/.test(text)) continue; g.ids = g.ids.filter(i => i !== 'rc'); const c = this.mid(rc), d = hyp(p.x - c.x, p.y - c.z) || 1, k = Math.max(0, 1 - 78 / d), w = this.high(clamp(c.x + (p.x - c.x) * k, 8, (M.MW - 8)), clamp(c.z + (p.y - c.z) * k, 8, (M.MD - 8)), 26, c); P.push({ ...g, ids: ['rc'], spread: null, steps: [{ act: 'move', quiet: 1, place: { x: w[0], y: w[1], r: 8, name: (p.name || '목표') + ' 뒤쪽 관측 자리' } }] });
  }
};
})(window);
