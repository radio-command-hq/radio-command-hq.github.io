// 병사 대사: 겪은 병사가 말하고 옆의 한 명만 대답한다. 분대마다 말한 뒤 잠깐 쉬고, 급한 말이 먼저다
(function (G) {
const S = G.Sim.prototype, M = G.M, TK = G.TALK, hyp = Math.hypot, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const LAST = {}, fresh = (L, k) => { const A = L.length > 1 ? L.filter(x => x !== LAST[k]) : L; return LAST[k] = A[Math.random() * A.length | 0]; };
const GAP = [0, 8, 4.5, 1.4], KGAP = [0, 26, 13, 4];
const nk = m => m.side && !M.isC, cls = m => nk(m) ? 'e' : m.nerve < .42 || m.rank <= 1 ? 'r' : m.rank >= 4 || m.nerve > .78 ? 'v' : 'n';
// 지금 이 병사가 말해도 되는가. 한 분대에서 9초 안에 말하는 사람은 두 명까지다
S.mayTalk = function (m, p, k) {
  const s = m.s, t = this.t, K = s.tk ||= { t: -99, p: 0, k: {}, w: [], n: 0 }; if (m.state === 'dead' || this.learn && p < 3) return false;
  if (t - K.t < GAP[p] && !(p > K.p && t - K.t > 1.1)) return false; if (t - (K.k[k] ?? -99) < KGAP[p]) return false; if (t - m.sayT < (p > 2 ? 2.5 : 4)) return false;
  K.w = K.w.filter(w => t - w.t < 9); return new Set(K.w.filter(w => w.m !== m).map(w => w.m)).size < (p > 2 ? 3 : 2);
};
S.utter = function (m, text, p, k) { const K = m.s.tk; K.t = this.t; K.p = p; K.k[k] = this.t; K.w.push({ m, t: this.t }); K.n++; m.say = text; m.sayT = this.t; (this.sayN ||= {})[k] = (this.sayN[k] || 0) + 1; this.fx.push({ k: 'shout', m, text, p }); };
// 상황 k에 맞는 말을 한다. o.a: 옆 사람이 대답할 확률
S.talk = function (m, k, o = {}) {
  const D = TK[k]; if (!m || !D || !m.s.men) return false; const c = cls(m), L = D[c] || (c === 'e' ? null : D.n || D.v || D.r); if (!L || !this.mayTalk(m, D.p, k)) return false;
  this.utter(m, fresh(L, k + c), D.p, k); const A = c === 'e' ? D.ae : D.a, n = m.s.tk.n; if (!A || Math.random() > (o.a ?? .45)) return true;
  this.later(1.5 + rnd(.7), () => { if (m.s.tk?.n !== n || this.over) return; const b = (o.by || m.s.men).filter(q => q !== m && q.state === 'ok' && !q.panic && hyp(q.x - m.x, q.z - m.z) < (o.by ? 60 : 14)).sort((a, b) => hyp(a.x - m.x, a.z - m.z) - hyp(b.x - m.x, b.z - m.z))[0]; if (b) this.utter(b, fresh(A, k + 'a' + c), D.p, k + 'a'); }); return true;
};
// 예전부터 있던 외침도 같은 차례를 지킨다
const URG = /수류탄|드론|폭약|C4|폭파|포탄|트럭|판처|유탄|항복|투항|총 버|나가겠소|까 넣|너나|착검|찔러|총창|육박|끌고|저 뒤로|내가 갈게|지금 간다/;
S.shout = function (m, t, p = 1) {
  if (Math.random() >= p) return; const hit = m.T?.hit.includes(t), pin = m.T?.pin.includes(t); if (pin && m.panic && Math.random() < .6 && TK.panic) { this.talk(m, 'panic', { a: .7 }); return; }
  const q = URG.test(t) ? 3 : hit || pin ? 1 : 2, k = hit ? 'hit' : pin ? 'pin' : t.slice(0, 3); if (!this.mayTalk(m, q, k)) return; this.utter(m, G.shoutOf(t, nk(m), hit ? 'hit' : pin ? 'pin' : 0), q, k);
};
const wrap = (n, f) => { const o = S[n]; if (!o) throw Error('talk: ' + n); S[n] = function (...a) { return f.call(this, o, ...a); }; };
wrap('mood', function (o, m) { const w = m.md; o.call(this, m); if (m.md === w || this.over) return; const hot = this.t - m.s.contactT < 9; if (m.md === 'tense' && !hot) this.talk(m, 'tense'); else if (m.md === 'cower' || m.md === 'rage' || m.md === 'tired') this.talk(m, m.md); });
wrap('hurt', function (o, e, by, ...a) {
  const w = e.state, y = e.say, yt = e.sayT; o.call(this, e, by, ...a); if (w !== 'ok' || e.state === 'ok' || this.over) return; const s = e.s; if (!s.men) return;
  if (e.state === 'down') { e.say = y; e.sayT = yt; this.talk(e, M.isC ? 'downc' : 'down'); } const L = e.lead;
  this.later(1.7 + rnd(.6), () => { if (this.over) return; const b = this.ok(s).filter(q => !q.panic && hyp(q.x - e.x, q.z - e.z) < 18)[0]; if (b) this.talk(b, L ? 'boss' : 'mate'); });
});
wrap('credit', function (o, by, e, ...a) { o.call(this, by, e, ...a); if (by && by.s?.men?.includes(by) && by.state === 'ok' && by.side !== e.side && Math.random() < .6) this.later(.7, () => by.state === 'ok' && !this.over && this.talk(by, 'kill', { a: .3 })); });
wrap('armorSpot', function (o, a, s, ...r) { const n = a.known; o.call(this, a, s, ...r); if (!n && a.known && !a.dummy && s?.men) { const m = this.ok(s)[0]; if (m) this.talk(m, 'apc'); } });
wrap('effect', function (o, v, ...r) { o.call(this, v, ...r); if (v?.k > 0 && !this.over) { const m = this.men.filter(m => !m.side && m.state === 'ok' && m.s.id !== 'mt' && !m.panic && hyp(m.x - v.x, m.z - v.z) < 130).sort((a, b) => hyp(a.x - v.x, a.z - v.z) - hyp(b.x - v.x, b.z - v.z))[0]; if (m) this.talk(m, 'our'); } });
wrap('brain', function (o, s) {
  const c0 = s.cur, q0 = s.step; o.call(this, s); const l = this.ok(s), t = this.t; if (!l.length || this.over || s.id === 'mt') return; const L = this.leader(s);
  if (s.side) { const x = s.men[0].state !== 'ok'; if (x && !s.lt9) { s.lt9 = 1; this.later(4, () => { const b = this.leader(s); if (b?.state === 'ok') this.talk(b, 'take'); }); } } else if (c0 && s.cur !== c0) this.later(3.6, () => s.cur?.state === 'ok' && this.talk(s.cur, 'take', { a: .8 }));
  const f = l.find(m => t - m.fireT < .8), u = l.filter(m => m.sup > .14).sort((a, b) => b.sup - a.sup)[0]; if (u && t - (s.u9 ?? -99) > 25 && !(f && t - (s.f9 ?? -99) > 25)) this.talk(u, 'under'); if (f && t - (s.f9 ?? -99) > 25) this.talk(f, 'fire'); if (u) s.u9 = t; if (f) s.f9 = t;
  const q = s.step; if (q !== q0 && q?.act === 'attack' && !q.sub && !q.tk9) { q.tk9 = 1; if (L && !s.tc) this.talk(L, 'go'); }
  const lf = Math.max(s.f9 ?? -99, s.u9 ?? -99); if (t - lf < 6) s.d9 = 1; else if (s.d9 && t - lf > 14 && t - s.contactT > 8) { s.d9 = 0; this.talk(l.find(m => !m.goal) || L, 'done'); }
  if (!s.lo9 && s.id !== 'rc' && this.ammo(s) < .3) { s.lo9 = 1; this.talk(L, 'low'); } else if (s.lo9 && this.ammo(s) > .6) s.lo9 = 0; for (const m of l) if (m.dry && !m.dr9) { m.dr9 = 1; this.talk(m, 'dry'); } else if (!m.dry) m.dr9 = 0;
  if (t - (s.mg9 ?? -99) > 60) { const w = l.find(m => [...m.vis.keys()].some(e => e.mg && e.state === 'ok' && e.seen && t - e.fireT < 2)); if (w) { s.mg9 = t; this.talk(w, 'mg'); } }
});
})(window);