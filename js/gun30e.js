// 11.30 쏘아도 뚫지 못하는 적에게는 쏘지 않는다 (snip30e.js 다음에 불러온다)
// 11.29까지 K6는 벙커 총안에, 엄호하는 분대는 벙커와 장갑차에, K808은 장갑차에 피해 없이 계속 쏘았다
(function (G) {
const M = G.M, S = G.Sim.prototype, hyp = Math.hypot; if (!S.hvPick) return;
const G30 = G.GN30E = { near: 6, man: 7, say: 90, sh: 12, all: 45 }; // near 겨눈 곳이 이 거리 안이면 그 벙커나 장갑차를 쏘는 것으로 본다(m), man 그 둘레 이 거리 안에 보이는 적 보병이 있으면 쏜다, say 같은 벙커를 다시 말하기까지(초), all 벙커가 달라도 다시 말하기까지(초), sh K4가 가리킨 곳에 쏟는 유탄 수
Object.assign(G.LN29a, {
  nk30e: '벙커라 중기관총이 안 먹힙니다. 쏘지 않겠습니다. 판처나 C4가 필요합니다.',
  ng30e: '벙커라 유탄이 안 먹힙니다. 쏘지 않겠습니다. 판처나 C4가 필요합니다.',
  nr30e: '벙커라 총이 안 먹힙니다. 쏘지 않겠습니다. 판처나 C4가 필요합니다.',
  na30e: '장갑차라 총이 안 먹힙니다. 쏘지 않겠습니다. 판처나 C4가 필요합니다.',
  gf30e: '사거리가 안 닿습니다. 쏠 수 있는 자리로 옮기겠습니다.',
  gb30e: '여기서는 못 쏩니다. 쏠 수 있는 자리로 옮기겠습니다.',
  gx30e: '쏠 자리가 안 나옵니다. 다른 곳으로 보내 주십시오.',
  ga30e: '아군이 가까이 있어 못 쏘겠습니다.',
  gd30e: '포격 마쳤습니다.'
});
const hard = (W, x, z, bk) => (W.armor || []).find(a => a.state === 'ok' && a.side !== 0 && !a.dummy && (!bk || a.bk) && hyp(a.x - x, a.z - z) < G30.near);
const foot = (W, x, z, r = G30.man) => W.men.some(e => e.side && e.state === 'ok' && e.known && W.t - (e.spotT ?? -99) < 20 && hyp(e.x - x, e.z - z) < r);
const off = W => M.isC || W.learn;
// 벙커는 어느 쪽에서도 뚫지 못한다
S.hvSlit = () => false;
const fo0 = S.hvFoes; S.hvFoes = function (...a) { return fo0.apply(this, a).filter(p => !p.ar || !p.e.bk); };
// 못 쏜다고 말하기: 벙커마다 90초에 한 번
const nb0 = S.noBite; S.noBite = function (s, a, no) {
  if (!a?.bk || !s || s.side || off(this)) return nb0.call(this, s, a, no); const k = s.nb30e ||= new Map(); if (this.t - (k.get(a) ?? -999) < G30.say || this.t - (s.nl30e ?? -999) < G30.all) return; s.nl30e = this.t; k.set(a, this.t); s.nbT = this.t;
  this.say(s, [s.hv === 'k6' ? 'nk30e' : s.hv === 'k4' ? 'ng30e' : 'nr30e'], 2); this.rec(s, '보고', '벙커는 이 무기로 뚫지 못해 사격하지 않음. 판처, C4, 드론 두 대나 킬로가 필요함');
};
const pk0 = S.hvPick; S.hvPick = function (s, g, ey) {
  if (off(this) || s.side) return pk0.call(this, s, g, ey); const A = this.armor, H = G.HW[g.k]; let e; if (g.k === 'ap') this.armor = []; try { e = pk0.call(this, s, g, ey); } finally { this.armor = A; } if (e) return e;
  // 쏠 적이 벙커뿐이면 그렇게 말한다
  if (s.roe === 'free' && !s.sh30e && (g.st === 'set' || g.k === 'ap')) for (const a of A) if (a.state === 'ok' && a.side !== 0 && !a.dummy && a.known && (a.bk || g.k === 'ap' && a.seen) && (s.cvP || s.supp || this.t - (a.fireT ?? -99) < 4) && hyp(a.x - g.x, a.z - g.z) < H.rg) { const [x, y, z] = this.arEye(a), L = M.los(g.x, ey, g.z, x, y, z); if (L >= 0 && L < 1.9) { if (a.bk) this.noBite(s, a, 1); else if (this.t - (s.ap30e ?? -999) > G30.say) { s.ap30e = this.t; this.say(s, ['na30e'], 2); this.rec(s, '보고', '장갑차는 이 무기로 뚫지 못해 사격하지 않음'); } break; } }
  return null;
};
// K4에 "포격"을 시키면: 쏠 수 있는 자리면 그 자리에서 바로 정해진 만큼 쏜다. 안 되면 까닭을 말하고, 가까이에 쏠 자리가 있을 때만 옮긴다
const SHP = p => p && (p.x16 || /^표적|진지|참호|초소|관측조/.test(p.name || ''));
const as0 = S.assign; S.assign = function (s, st, app, ...a) {
  if (s && !s.side && s.hv === 'k4' && !app && !off(this) && Array.isArray(st) && st.some(q => !G.SOFT.has(q.act))) { const q = st[0], p = q.place; s.sh30e = q.sh && SHP(p) && !q.unit && !hard(this, p.x, p.y, 1) ? { x: p.x, z: p.y, name: p.name, n: G30.sh, t: this.t } : null; }
  return as0.call(this, s, st, app, ...a);
};
const shell = (W, s, q, c) => {
  const h = s.sh30e, g = s.hw, H = G.HW.k4, t = W.t, d = hyp(h.x - g.x, h.z - g.z), end = (w, no) => { s.sh30e = null; s.supp = s.cvP = null; s.step = s.path = null; s.hold = 1; s.ax = g.x; s.az = g.z; if (g.od) g.od.said = 1; W.rec(s, no ? '보고' : '완료', w); };
  if (g.tgt) return false; // 보이는 적이 있으면 그 적부터
  if (h.am !== undefined && h.am - g.am >= h.n || h.am !== undefined && g.am <= g.am0 * .25) { W.say(s, ['gd30e'], 2); end(`${h.name}에 유탄 ${h.am - g.am}발 사격을 마침. 남은 탄약 ${g.am}발`); return true; }
  const why = d > H.rg - 3 ? `${h.name}까지 ${Math.round(d)}미터입니다. 사거리가 닿지 않습니다.` : d < H.min + 2 ? '너무 가까워 유탄을 쏠 수 없습니다.' : !W.hvArc(g.x, g.z, h.x, h.z) ? '앞이 가려 여기서는 쏠 수 없습니다.' : '';
  if (why) {
    if (g.st !== 'set') return g.st === 'pack' || g.st === 'dep' || !!s.path; if (h.mv) { W.say(s, ['gx30e'], 2); end(why, 1); return true; }
    h.mv = 1; const p = W.hvFind(s, [{ x: h.x, z: h.z, y: M.h(h.x, h.z) + 1 }], 75); if (!p || hyp(p[0] - c.x, p[1] - c.z) < 5) { W.say(s, ['gx30e'], 2); end(why, 1); return true; } W.say(s, [d > H.rg - 3 ? 'gf30e' : 'gb30e'], 2); W.rec(s, '보고', why); W.hvMove(s, q, p); return true;
  }
  if (g.st === 'carry') { W.hvDown(s, g); return true; } if (g.st !== 'set') return true;
  if (!W.hvClear(s, h.x, h.z, 20)) { if (!h.fr) { h.fr = 1; W.say(s, ['ga30e'], 2); } s.supp = null; if (t - h.t > 60) end('아군이 가까이 있어 쏘지 못함', 1); return true; }
  if (h.am === undefined) { h.am = g.am; W.rec(s, '시작', `${h.name}에 유탄 사격. ${Math.round(d)}m`); } s.supp = s.su30e = { x: h.x, z: h.z, end: t + 2 }; g.aT = h.x + h.z; g.aN = t + 2; g.aO = true; return true;
};
// 대답: "엄호하겠습니다"가 아니라 "사격하겠습니다"
const po0 = G.parseOrder; G.parseOrder = (text, W, last) => { const r = po0(text, W, last); if (W?.byId && Array.isArray(r)) for (const g of r) { const u = g.ids?.length === 1 && W.byId[g.ids[0]], q = g.steps?.[0]; if (u?.hv && q?.act === 'cover') u.ak30e = q.sh && q.place ? W.t : -99; } return r; };
const sy0 = S.say; S.say = function (s, k, ...a) { if (k?.[0] === 'cover' && s?.hv && this.t - (s.ak30e ?? -99) < 8 && G.hasLine('lane')) { s.ak30e = -99; k = ['lane', ...k.slice(1)]; } return sy0.call(this, s, k, ...a); };
// 벙커를 가리킨 명령: 다가가지 않고 지금 자리에서 둘레의 적만 쏜다
const wt0 = S.hvWatch; S.hvWatch = function (s, q, c, l) {
  if (s.sh30e && !off(this) && !q.u && !q.pz && hyp(q.x - s.sh30e.x, q.z - s.sh30e.z) < 8 && shell(this, s, q, c)) return;
  const a = !q.u && !q.pz && !q.fr && !off(this) && hard(this, q.x, q.z, 1); if (!a || this.hvFoes(q.x, q.z, 45).length) return wt0.call(this, s, q, c, l);
  const g = s.hw; if (g.st === 'pack') return; q.t0 ??= this.t; this.noBite(s, a, 1); s.cvP = null; if (g.od) g.od.said = 1; if (g.st === 'carry') this.hvDown(s, g, 1);
};
// 엄호: 벙커와 장갑차가 있는 자리에는 쏟아붓지 않는다. 둘레에 보이는 보병이 있으면 쏜다
const cv0 = S.coverTick; S.coverTick = function (s) {
  if (s.side || off(this) || !s.cvP) return cv0.call(this, s); const V = this.view, E = V.enemies, P = s.cvP; V.enemies = E.filter(e => !e.ar); try { cv0.call(this, s); } finally { V.enemies = E; }
  if (!s.supp && s.cvP && s.roe === 'free' && !s.hv && s.id !== 'mt') { const e = E.find(e => e.ar?.state === 'ok' && e.ar.bk && !e.gone && this.t - e.lt < 20 && hyp(e.x - P.x, e.y - P.z) < 12); if (e) this.noBite(s, e.ar, 1); }
};
const hv0 = S.heavyTick; S.heavyTick = function (dt) {
  if (!off(this) && !this.over && this.armor?.length) for (const s of this.squads) if (!s.side && s.supp && s.supp !== s.su30e && s.id !== 'mt' && s.id !== 'kt') { s.su30e = s.supp; const a = hard(this, s.supp.x, s.supp.z); if (a && !foot(this, s.supp.x, s.supp.z)) s.supp = null; }
  return hv0.call(this, dt);
};
})(window);
